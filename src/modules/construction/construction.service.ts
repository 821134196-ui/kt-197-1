import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ConstructionApplication } from './entities/construction-application.entity';
import { ConstructionDrawing } from './entities/construction-drawing.entity';
import { ConstructionMaterial } from './entities/construction-material.entity';
import { ConstructionDeposit, DepositStatus, DepositType } from './entities/construction-deposit.entity';
import { ConstructionViolation, ViolationStatus, ViolationLevel } from './entities/construction-violation.entity';
import { ConstructionInspection } from './entities/construction-inspection.entity';
import {
  CreateConstructionApplicationDto,
  UpdateConstructionApplicationDto,
  QueryConstructionApplicationDto,
  ReviewDrawingDto,
  ReviewApplicationDto,
  CreateDepositDto,
  DepositPaymentDto,
  DepositRefundDto,
  CreateViolationDto,
  RectifyViolationDto,
  CreateInspectionDto,
  QueryDepositDto,
  QueryViolationDto,
} from './dto/construction.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { ConstructionStatus, InspectionStatus } from '../../common/enums/business.enum';

@Injectable()
export class ConstructionService {
  private readonly logger = new Logger(ConstructionService.name);

  constructor(
    @InjectRepository(ConstructionApplication) private applicationRepository: Repository<ConstructionApplication>,
    @InjectRepository(ConstructionDrawing) private drawingRepository: Repository<ConstructionDrawing>,
    @InjectRepository(ConstructionMaterial) private materialRepository: Repository<ConstructionMaterial>,
    @InjectRepository(ConstructionDeposit) private depositRepository: Repository<ConstructionDeposit>,
    @InjectRepository(ConstructionViolation) private violationRepository: Repository<ConstructionViolation>,
    @InjectRepository(ConstructionInspection) private inspectionRepository: Repository<ConstructionInspection>,
  ) {}

  private generateApplicationNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `CA${date}${random}`;
  }

  private generateDepositNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `DEP${date}${random}`;
  }

  private generateViolationNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `VIO${date}${random}`;
  }

  private generateInspectionNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `INS${date}${random}`;
  }

  async createApplication(createDto: CreateConstructionApplicationDto, userId: string): Promise<ConstructionApplication> {
    const existing = await this.applicationRepository.findOne({
      where: { boothId: createDto.boothId, exhibitionId: createDto.exhibitionId } as any,
    });

    if (existing && existing.status !== ConstructionStatus.CANCELLED) {
      throw new ConflictException('该展位已提交搭建申请');
    }

    const application = this.applicationRepository.create({
      ...createDto,
      applicationNo: this.generateApplicationNo(),
      status: ConstructionStatus.DRAFT,
      createdBy: userId,
    }) as ConstructionApplication;

    const savedApplication = await this.applicationRepository.save(application);

    if (createDto.drawings && createDto.drawings.length > 0) {
      const drawings = createDto.drawings.map((d) =>
        this.drawingRepository.create({
          ...d,
          applicationId: savedApplication.id,
          reviewStatus: InspectionStatus.PENDING,
          createdBy: userId,
        }),
      );
      await this.drawingRepository.save(drawings);
      savedApplication.drawings = drawings;
    }

    if (createDto.materials && createDto.materials.length > 0) {
      const materials = createDto.materials.map((m) =>
        this.materialRepository.create({
          ...m,
          applicationId: savedApplication.id,
          createdBy: userId,
        }),
      );
      await this.materialRepository.save(materials);
      savedApplication.materials = materials;
    }

    return savedApplication;
  }

  async submitApplication(id: string, userId: string): Promise<ConstructionApplication> {
    const application = await this.findOneApplication(id);

    if (application.status !== ConstructionStatus.DRAFT) {
      throw new BadRequestException('只有草稿状态可以提交');
    }

    if (!application.drawings || application.drawings.length === 0) {
      throw new BadRequestException('请至少上传一张图纸');
    }

    application.status = ConstructionStatus.SUBMITTED;
    application.updatedBy = userId;

    return this.applicationRepository.save(application);
  }

  async findAllApplications(query: QueryConstructionApplicationDto): Promise<PaginatedResponseDto<ConstructionApplication>> {
    const where: FindOptionsWhere<ConstructionApplication> = {};

    if (query.exhibitionId) {
      where.exhibitionId = query.exhibitionId;
    }
    if (query.exhibitorId) {
      where.exhibitorId = query.exhibitorId;
    }
    if (query.boothId) {
      where.boothId = query.boothId;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.applicationNo) {
      where.applicationNo = Like(`%${query.applicationNo}%`);
    }
    if (query.constructorName) {
      where.constructorName = Like(`%${query.constructorName}%`);
    }

    const [list, total] = await this.applicationRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      relations: ['drawings', 'materials'],
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async findOneApplication(id: string): Promise<ConstructionApplication> {
    const application = await this.applicationRepository.findOne({
      where: { id } as any,
      relations: ['drawings', 'materials'],
    });
    if (!application) {
      throw new NotFoundException('搭建申请不存在');
    }
    return application;
  }

  async updateApplication(id: string, updateDto: UpdateConstructionApplicationDto, userId: string): Promise<ConstructionApplication> {
    const application = await this.findOneApplication(id);

    if (application.status === ConstructionStatus.APPROVED ||
        application.status === ConstructionStatus.CONSTRUCTION ||
        application.status === ConstructionStatus.COMPLETED) {
      throw new BadRequestException('当前状态不能修改申请');
    }

    Object.assign(application, updateDto, { updatedBy: userId });

    if (updateDto.drawings) {
      await this.drawingRepository.delete({ applicationId: id });
      const drawings = updateDto.drawings.map((d) =>
        this.drawingRepository.create({
          ...d,
          applicationId: id,
          reviewStatus: InspectionStatus.PENDING,
          createdBy: userId,
        }),
      );
      await this.drawingRepository.save(drawings);
      application.drawings = drawings;
    }

    if (updateDto.materials) {
      await this.materialRepository.delete({ applicationId: id });
      const materials = updateDto.materials.map((m) =>
        this.materialRepository.create({
          ...m,
          applicationId: id,
          createdBy: userId,
        }),
      );
      await this.materialRepository.save(materials);
      application.materials = materials;
    }

    return this.applicationRepository.save(application);
  }

  async reviewApplication(id: string, reviewDto: ReviewApplicationDto, userId: string): Promise<ConstructionApplication> {
    const application = await this.findOneApplication(id);

    if (application.status !== ConstructionStatus.SUBMITTED && application.status !== ConstructionStatus.REVIEWING) {
      throw new BadRequestException('当前状态不能审核');
    }

    application.status = reviewDto.status;
    application.reviewedBy = userId;
    application.reviewedAt = new Date();
    application.reviewRemark = reviewDto.reviewRemark;
    application.updatedBy = userId;

    if (reviewDto.status === ConstructionStatus.APPROVED) {
      const existingDeposit = await this.depositRepository.findOne({
        where: { applicationId: id, type: DepositType.CONSTRUCTION } as any,
      });

      if (!existingDeposit) {
        const depositAmount = Math.max(application.structure?.isSpecialDecoration ? 5000 : 2000, 0);
        await this.createDeposit({
          type: DepositType.CONSTRUCTION,
          exhibitionId: application.exhibitionId,
          exhibitorId: application.exhibitorId,
          boothId: application.boothId,
          applicationId: id,
          amount: depositAmount,
        }, userId);
      }
    }

    return this.applicationRepository.save(application);
  }

  async reviewDrawing(drawingId: string, reviewDto: ReviewDrawingDto, userId: string): Promise<ConstructionDrawing> {
    const drawing = await this.drawingRepository.findOne({ where: { id: drawingId } as any });
    if (!drawing) {
      throw new NotFoundException('图纸不存在');
    }

    drawing.reviewStatus = reviewDto.reviewStatus;
    drawing.reviewedBy = userId;
    drawing.reviewedAt = new Date();
    drawing.reviewRemark = reviewDto.reviewRemark;
    drawing.updatedBy = userId;

    return this.drawingRepository.save(drawing);
  }

  async createDeposit(createDto: CreateDepositDto, userId: string): Promise<ConstructionDeposit> {
    const deposit = this.depositRepository.create({
      ...createDto,
      depositNo: this.generateDepositNo(),
      status: DepositStatus.UNPAID,
      paidAmount: 0,
      deductedAmount: 0,
      refundAmount: 0,
      refundedAmount: 0,
      createdBy: userId,
    }) as ConstructionDeposit;

    return this.depositRepository.save(deposit);
  }

  async payDeposit(depositId: string, paymentDto: DepositPaymentDto, userId: string): Promise<ConstructionDeposit> {
    const deposit = await this.depositRepository.findOne({ where: { id: depositId } as any });
    if (!deposit) {
      throw new NotFoundException('押金记录不存在');
    }

    if (deposit.status !== DepositStatus.UNPAID) {
      throw new BadRequestException('当前状态不能付款');
    }

    deposit.paidAmount = paymentDto.paidAmount;
    deposit.paymentDate = paymentDto.paymentDate;
    deposit.paymentVoucher = paymentDto.paymentVoucher;
    deposit.status = DepositStatus.PAID;
    deposit.updatedBy = userId;
    deposit.remark = paymentDto.remark || deposit.remark;

    if (Math.abs(deposit.paidAmount - deposit.amount) < 0.01) {
      deposit.refundAmount = deposit.amount;
    } else {
      deposit.refundAmount = deposit.paidAmount;
    }

    return this.depositRepository.save(deposit);
  }

  async refundDeposit(depositId: string, refundDto: DepositRefundDto, userId: string): Promise<ConstructionDeposit> {
    const deposit = await this.depositRepository.findOne({ where: { id: depositId } as any });
    if (!deposit) {
      throw new NotFoundException('押金记录不存在');
    }

    if (deposit.status !== DepositStatus.PAID) {
      throw new BadRequestException('当前状态不能退款');
    }

    if (refundDto.refundAmount > deposit.refundAmount) {
      throw new BadRequestException('退款金额不能超过应退金额');
    }

    deposit.refundedAmount += refundDto.refundAmount;
    deposit.refundDate = refundDto.refundDate;
    deposit.refundVoucher = refundDto.refundVoucher;
    deposit.updatedBy = userId;
    deposit.remark = refundDto.remark || deposit.remark;

    if (Math.abs(deposit.refundedAmount - deposit.refundAmount) < 0.01) {
      deposit.status = DepositStatus.REFUNDED;
    } else {
      deposit.status = DepositStatus.REFUND_PENDING;
    }

    return this.depositRepository.save(deposit);
  }

  async deductDeposit(depositId: string, amount: number, remark: string, userId: string): Promise<ConstructionDeposit> {
    const deposit = await this.depositRepository.findOne({ where: { id: depositId } as any });
    if (!deposit) {
      throw new NotFoundException('押金记录不存在');
    }

    if (deposit.status !== DepositStatus.PAID) {
      throw new BadRequestException('当前状态不能扣款');
    }

    if (amount > deposit.refundAmount) {
      throw new BadRequestException('扣款金额不能超过可退金额');
    }

    deposit.deductedAmount += amount;
    deposit.refundAmount -= amount;
    deposit.status = DepositStatus.DEDUCTED;
    deposit.updatedBy = userId;
    deposit.remark = remark || deposit.remark;

    return this.depositRepository.save(deposit);
  }

  async findAllDeposits(query: QueryDepositDto): Promise<PaginatedResponseDto<ConstructionDeposit>> {
    const where: any = {};

    if (query.exhibitionId) {
      where.exhibitionId = query.exhibitionId;
    }
    if (query.exhibitorId) {
      where.exhibitorId = query.exhibitorId;
    }
    if (query.type) {
      where.type = query.type;
    }
    if (query.status) {
      where.status = query.status;
    }

    const [list, total] = await this.depositRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async createViolation(createDto: CreateViolationDto, userId: string): Promise<ConstructionViolation> {
    const violation = this.violationRepository.create({
      ...createDto,
      violationNo: this.generateViolationNo(),
      status: ViolationStatus.PENDING,
      isDeducted: false,
      inspector: userId,
      inspectedAt: new Date(),
      createdBy: userId,
    }) as ConstructionViolation;

    const savedViolation = await this.violationRepository.save(violation);

    if (createDto.fineAmount && createDto.fineAmount > 0) {
      const deposits = await this.depositRepository.find({
        where: {
          exhibitionId: createDto.exhibitionId,
          exhibitorId: createDto.exhibitorId,
          status: DepositStatus.PAID,
        } as any,
      });

      if (deposits.length > 0) {
        const deposit = deposits[0];
        if (deposit.refundAmount >= createDto.fineAmount) {
          savedViolation.isDeducted = true;
          savedViolation.deductionDepositId = deposit.id;
          await this.deductDeposit(deposit.id, createDto.fineAmount, `违规扣款: ${createDto.violationType}`, userId);
        }
      }
    }

    return this.violationRepository.save(savedViolation);
  }

  async rectifyViolation(violationId: string, rectifyDto: RectifyViolationDto, userId: string): Promise<ConstructionViolation> {
    const violation = await this.violationRepository.findOne({ where: { id: violationId } as any });
    if (!violation) {
      throw new NotFoundException('违规记录不存在');
    }

    if (violation.status !== ViolationStatus.PENDING) {
      throw new BadRequestException('当前状态不能整改');
    }

    violation.status = ViolationStatus.RECTIFIED;
    violation.rectifiedAt = new Date();
    violation.rectifyRemark = rectifyDto.rectifyRemark;
    violation.rectifyImages = rectifyDto.rectifyImages || [];
    violation.updatedBy = userId;

    return this.violationRepository.save(violation);
  }

  async acceptViolation(violationId: string, userId: string): Promise<ConstructionViolation> {
    const violation = await this.violationRepository.findOne({ where: { id: violationId } as any });
    if (!violation) {
      throw new NotFoundException('违规记录不存在');
    }

    if (violation.status !== ViolationStatus.RECTIFIED) {
      throw new BadRequestException('只有整改完成后才能验收');
    }

    violation.status = ViolationStatus.ACCEPTED;
    violation.reviewer = userId;
    violation.reviewedAt = new Date();
    violation.updatedBy = userId;

    return this.violationRepository.save(violation);
  }

  async findAllViolations(query: QueryViolationDto): Promise<PaginatedResponseDto<ConstructionViolation>> {
    const where: any = {};

    if (query.exhibitionId) {
      where.exhibitionId = query.exhibitionId;
    }
    if (query.exhibitorId) {
      where.exhibitorId = query.exhibitorId;
    }
    if (query.level) {
      where.level = query.level;
    }
    if (query.status) {
      where.status = query.status;
    }

    const [list, total] = await this.violationRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async createInspection(createDto: CreateInspectionDto, userId: string): Promise<ConstructionInspection> {
    const inspection = this.inspectionRepository.create({
      ...createDto,
      inspectionNo: this.generateInspectionNo(),
      inspector: userId,
      inspectedAt: new Date(),
      status: createDto.status || InspectionStatus.PENDING,
      createdBy: userId,
    }) as ConstructionInspection;

    const savedInspection = await this.inspectionRepository.save(inspection);

    if (createDto.status === InspectionStatus.FAIL && createDto.issues) {
      await this.createViolation({
        level: ViolationLevel.MINOR,
        exhibitionId: createDto.exhibitionId,
        exhibitorId: createDto.exhibitorId,
        boothId: createDto.boothId,
        violationType: '检查发现问题',
        description: createDto.issues,
        evidenceImages: createDto.images,
        fineAmount: 0,
      }, userId);
    }

    return savedInspection;
  }

  async getInspections(exhibitionId: string, exhibitorId?: string): Promise<ConstructionInspection[]> {
    const where: any = { exhibitionId };
    if (exhibitorId) {
      where.exhibitorId = exhibitorId;
    }
    return this.inspectionRepository.find({
      where,
      order: { inspectedAt: 'DESC' } as any,
    });
  }

  async getApplicationStatistics(exhibitionId: string): Promise<any> {
    const applications = await this.applicationRepository.find({ where: { exhibitionId } as any });

    const total = applications.length;
    const byStatus: Record<string, number> = {};
    let withSpecialDecoration = 0;

    for (const app of applications) {
      byStatus[app.status] = (byStatus[app.status] || 0) + 1;
      if (app.structure?.isSpecialDecoration) {
        withSpecialDecoration++;
      }
    }

    const deposits = await this.depositRepository.find({ where: { exhibitionId } as any });
    const totalDeposit = deposits.reduce((sum, d) => sum + d.amount, 0);
    const totalDeducted = deposits.reduce((sum, d) => sum + d.deductedAmount, 0);

    const violations = await this.violationRepository.find({ where: { exhibitionId } as any });
    const totalViolations = violations.length;
    const totalFines = violations.reduce((sum, v) => sum + v.fineAmount, 0);

    return {
      totalApplications: total,
      byStatus,
      withSpecialDecoration,
      specialDecorationRate: total > 0 ? (withSpecialDecoration / total) * 100 : 0,
      totalDeposit,
      totalDeducted,
      totalViolations,
      totalFines,
    };
  }
}
