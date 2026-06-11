import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { CheckInRecord, CheckInStatus, CheckInType } from './entities/check-in-record.entity';
import { BoothInspection, BoothInspectionType } from './entities/booth-inspection.entity';
import { Complaint, ComplaintType } from './entities/complaint.entity';
import { OnsiteService as OnsiteServiceEntity, ServiceType, ServiceStatus } from './entities/onsite-service.entity';
import {
  CreateCheckInRecordDto,
  CreateBoothInspectionDto,
  CreateComplaintDto,
  HandleComplaintDto,
  CompleteComplaintDto,
  RectifyInspectionDto,
  ReviewInspectionDto,
  CreateOnsiteServiceDto,
  UpdateOnsiteServiceDto,
  QueryCheckInDto,
  QueryComplaintDto,
  QueryInspectionDto,
} from './dto/onsite.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { ComplaintStatus, InspectionStatus } from '../../common/enums/business.enum';

@Injectable()
export class OnsiteService {
  private readonly logger = new Logger(OnsiteService.name);

  constructor(
    @InjectRepository(CheckInRecord) private checkInRepository: Repository<CheckInRecord>,
    @InjectRepository(BoothInspection) private inspectionRepository: Repository<BoothInspection>,
    @InjectRepository(Complaint) private complaintRepository: Repository<Complaint>,
    @InjectRepository(OnsiteServiceEntity) private serviceRepository: Repository<OnsiteServiceEntity>,
  ) {}

  private generateRecordNo(prefix: string): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}${date}${random}`;
  }

  async createCheckInRecord(createDto: CreateCheckInRecordDto, userId: string): Promise<CheckInRecord> {
    if (createDto.verifyRequestId) {
      const existing = await this.checkInRepository.findOne({
        where: { verifyRequestId: createDto.verifyRequestId },
      });
      if (existing) {
        this.logger.log(`进馆登记幂等命中: ${createDto.verifyRequestId}`);
        return existing;
      }
    }

    const record = this.checkInRepository.create({
      ...createDto,
      recordNo: this.generateRecordNo('CI'),
      status: CheckInStatus.SUCCESS,
      checkInAt: new Date(),
      operator: userId,
      createdBy: userId,
    });

    return this.checkInRepository.save(record);
  }

  async findCheckInRecords(query: QueryCheckInDto): Promise<PaginatedResponseDto<CheckInRecord>> {
    const where: FindOptionsWhere<CheckInRecord> = { exhibitionId: query.exhibitionId };

    if (query.checkInType) {
      where.checkInType = query.checkInType;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.personName) {
      where.personName = Like(`%${query.personName}%`);
    }
    if (query.personMobile) {
      where.personMobile = Like(`%${query.personMobile}%`);
    }

    const [list, total] = await this.checkInRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { checkInAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async getCheckInStatistics(exhibitionId: string): Promise<any> {
    const today = new Date().toISOString().slice(0, 10);
    const allRecords = await this.checkInRepository.find({ where: { exhibitionId } });

    const byType: Record<string, number> = {};
    let todayCount = 0;

    for (const record of allRecords) {
      byType[record.checkInType] = (byType[record.checkInType] || 0) + 1;
      if (record.checkInAt.toISOString().slice(0, 10) === today) {
        todayCount++;
      }
    }

    const uniquePersons = new Set(allRecords.map((r) => r.personMobile || r.personName)).size;

    const hourly: Record<number, number> = {};
    for (let i = 0; i < 24; i++) {
      hourly[i] = 0;
    }

    for (const record of allRecords) {
      if (record.checkInAt.toISOString().slice(0, 10) === today) {
        const hour = record.checkInAt.getHours();
        hourly[hour] = (hourly[hour] || 0) + 1;
      }
    }

    return {
      total: allRecords.length,
      todayCount,
      uniquePersons,
      byType,
      hourly,
    };
  }

  async createInspection(createDto: CreateBoothInspectionDto, userId: string): Promise<BoothInspection> {
    const inspection = this.inspectionRepository.create({
      ...createDto,
      issueLevel: createDto.issueLevel as 'minor' | 'major' | 'serious' | undefined,
      inspectionNo: this.generateRecordNo('BI'),
      inspector: userId,
      inspectedAt: new Date(),
      status: createDto.status || InspectionStatus.PENDING,
      createdBy: userId,
    }) as unknown as BoothInspection;

    return this.inspectionRepository.save(inspection);
  }

  async findInspections(query: QueryInspectionDto): Promise<PaginatedResponseDto<BoothInspection>> {
    const where: any = { exhibitionId: query.exhibitionId };

    if (query.boothId) {
      where.boothId = query.boothId;
    }
    if (query.exhibitorId) {
      where.exhibitorId = query.exhibitorId;
    }
    if (query.inspectionType) {
      where.inspectionType = query.inspectionType;
    }
    if (query.status) {
      where.status = query.status;
    }

    const [list, total] = await this.inspectionRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { inspectedAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async getInspection(id: string): Promise<BoothInspection> {
    const inspection = await this.inspectionRepository.findOne({ where: { id } as any });
    if (!inspection) {
      throw new NotFoundException('巡查记录不存在');
    }
    return inspection;
  }

  async rectifyInspection(id: string, rectifyDto: RectifyInspectionDto, userId: string): Promise<BoothInspection> {
    const inspection = await this.getInspection(id);

    if (inspection.status !== InspectionStatus.FAIL) {
      throw new BadRequestException('只有不合格的巡查记录才能整改');
    }

    inspection.rectifiedAt = new Date();
    inspection.rectificationRemark = rectifyDto.rectificationRemark;
    inspection.rectificationImages = rectifyDto.rectificationImages || [];
    inspection.status = InspectionStatus.WARNING;
    inspection.updatedBy = userId;

    return this.inspectionRepository.save(inspection);
  }

  async reviewInspection(id: string, reviewDto: ReviewInspectionDto, userId: string): Promise<BoothInspection> {
    const inspection = await this.getInspection(id);

    if (inspection.status !== InspectionStatus.WARNING) {
      throw new BadRequestException('只有待复核的巡查记录才能复核');
    }

    inspection.status = reviewDto.status;
    inspection.reviewer = userId;
    inspection.reviewedAt = new Date();
    inspection.reviewRemark = reviewDto.reviewRemark;
    inspection.updatedBy = userId;

    return this.inspectionRepository.save(inspection);
  }

  async createComplaint(createDto: CreateComplaintDto, userId?: string): Promise<Complaint> {
    const complaint = this.complaintRepository.create({
      ...createDto,
      complaintNo: this.generateRecordNo('CP'),
      status: ComplaintStatus.PENDING,
      complaintAt: new Date(),
      urgency: (createDto.urgency || 'normal') as 'low' | 'normal' | 'high' | 'urgent',
      createdBy: userId || 'system',
    }) as Complaint;

    return this.complaintRepository.save(complaint);
  }

  async findComplaints(query: QueryComplaintDto): Promise<PaginatedResponseDto<Complaint>> {
    const where: any = { exhibitionId: query.exhibitionId };

    if (query.complaintType) {
      where.complaintType = query.complaintType;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.urgency) {
      where.urgency = query.urgency;
    }
    if (query.handler) {
      where.handler = query.handler;
    }

    const [list, total] = await this.complaintRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { complaintAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async getComplaint(id: string): Promise<Complaint> {
    const complaint = await this.complaintRepository.findOne({ where: { id } as any });
    if (!complaint) {
      throw new NotFoundException('投诉记录不存在');
    }
    return complaint;
  }

  async handleComplaint(id: string, handleDto: HandleComplaintDto, userId: string): Promise<Complaint> {
    const complaint = await this.getComplaint(id);

    if (complaint.status === ComplaintStatus.RESOLVED || complaint.status === ComplaintStatus.CLOSED) {
      throw new BadRequestException('投诉已处理完成，不能再次处理');
    }

    if (handleDto.handler && !complaint.handler) {
      complaint.assignedAt = new Date();
    }

    Object.assign(complaint, handleDto, { updatedBy: userId });

    if (!complaint.status || complaint.status === ComplaintStatus.PENDING) {
      complaint.status = ComplaintStatus.PROCESSING;
    }

    return this.complaintRepository.save(complaint);
  }

  async completeComplaint(id: string, completeDto: CompleteComplaintDto, userId: string): Promise<Complaint> {
    const complaint = await this.getComplaint(id);

    complaint.status = ComplaintStatus.RESOLVED;
    complaint.result = completeDto.result;
    complaint.resolvedAt = new Date();
    complaint.isSatisfied = completeDto.isSatisfied;
    complaint.satisfactionScore = completeDto.satisfactionScore;
    complaint.feedback = completeDto.feedback;
    complaint.updatedBy = userId;

    return this.complaintRepository.save(complaint);
  }

  async createService(createDto: CreateOnsiteServiceDto, userId: string): Promise<OnsiteServiceEntity> {
    const service = this.serviceRepository.create({
      ...createDto,
      serviceNo: this.generateRecordNo('SV'),
      status: ServiceStatus.PENDING,
      fee: createDto.fee || 0,
      isPaid: false,
      createdBy: userId,
    }) as OnsiteServiceEntity;

    return this.serviceRepository.save(service);
  }

  async updateService(id: string, updateDto: UpdateOnsiteServiceDto, userId: string): Promise<OnsiteServiceEntity> {
    const service = await this.serviceRepository.findOne({ where: { id } as any });
    if (!service) {
      throw new NotFoundException('服务记录不存在');
    }

    if (service.status === ServiceStatus.COMPLETED || service.status === ServiceStatus.CANCELLED) {
      throw new BadRequestException('服务已完成或取消，不能修改');
    }

    if (updateDto.status === ServiceStatus.PROCESSING && !service.startedAt) {
      service.startedAt = new Date();
    }
    if (updateDto.status === ServiceStatus.COMPLETED && !service.completedAt) {
      service.completedAt = new Date();
    }

    Object.assign(service, updateDto, { updatedBy: userId });

    return this.serviceRepository.save(service);
  }

  async getServices(exhibitionId: string, status?: string): Promise<OnsiteServiceEntity[]> {
    const where: any = { exhibitionId };
    if (status) {
      where.status = status;
    }
    return this.serviceRepository.find({
      where,
      order: { createdAt: 'DESC' } as any,
    });
  }

  async getOnsiteStatistics(exhibitionId: string): Promise<any> {
    const complaints = await this.complaintRepository.find({ where: { exhibitionId } });
    const services = await this.serviceRepository.find({ where: { exhibitionId } });
    const inspections = await this.inspectionRepository.find({ where: { exhibitionId } });

    const complaintStats = {
      total: complaints.length,
      pending: complaints.filter((c) => c.status === ComplaintStatus.PENDING).length,
      processing: complaints.filter((c) => c.status === ComplaintStatus.PROCESSING).length,
      resolved: complaints.filter((c) => c.status === ComplaintStatus.RESOLVED).length,
      byType: {} as Record<string, number>,
      avgSatisfaction: 0,
    };

    for (const c of complaints) {
      complaintStats.byType[c.complaintType] = (complaintStats.byType[c.complaintType] || 0) + 1;
    }

    const scored = complaints.filter((c) => c.satisfactionScore);
    if (scored.length > 0) {
      complaintStats.avgSatisfaction = scored.reduce((sum, c) => sum + (c.satisfactionScore || 0), 0) / scored.length;
    }

    const inspectionStats = {
      total: inspections.length,
      pass: inspections.filter((i) => i.status === InspectionStatus.PASS).length,
      fail: inspections.filter((i) => i.status === InspectionStatus.FAIL).length,
      warning: inspections.filter((i) => i.status === InspectionStatus.WARNING).length,
      byType: {} as Record<string, number>,
    };

    for (const i of inspections) {
      inspectionStats.byType[i.inspectionType] = (inspectionStats.byType[i.inspectionType] || 0) + 1;
    }

    const serviceStats = {
      total: services.length,
      pending: services.filter((s) => s.status === ServiceStatus.PENDING).length,
      processing: services.filter((s) => s.status === ServiceStatus.PROCESSING).length,
      completed: services.filter((s) => s.status === ServiceStatus.COMPLETED).length,
      byType: {} as Record<string, number>,
      totalFee: services.reduce((sum, s) => sum + s.fee, 0),
      avgSatisfaction: 0,
    };

    for (const s of services) {
      serviceStats.byType[s.serviceType] = (serviceStats.byType[s.serviceType] || 0) + 1;
    }

    const servicesScored = services.filter((s) => s.satisfactionScore);
    if (servicesScored.length > 0) {
      serviceStats.avgSatisfaction = servicesScored.reduce((sum, s) => sum + (s.satisfactionScore || 0), 0) / servicesScored.length;
    }

    return {
      complaints: complaintStats,
      inspections: inspectionStats,
      services: serviceStats,
    };
  }
}
