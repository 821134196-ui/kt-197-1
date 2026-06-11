import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Badge, BadgePermissions } from './entities/badge.entity';
import { BadgeTypeConfig } from './entities/badge-type-config.entity';
import { BadgeBatch, BatchStatus } from './entities/badge-batch.entity';
import { BadgeVerifyLog, VerifyResult } from './entities/badge-verify-log.entity';
import {
  CreateBadgeDto,
  BatchCreateBadgeDto,
  UpdateBadgeDto,
  QueryBadgeDto,
  VerifyBadgeDto,
  VerifyBadgeByNoDto,
  UpdateBadgeTypeConfigDto,
  BatchPrintDto,
} from './dto/badge.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { BadgeType, BadgeStatus } from '../../common/enums/business.enum';
import { QrCodeService } from '../../common/services/qrcode.service';
import { createHash } from 'crypto';

@Injectable()
export class BadgeService {
  private readonly logger = new Logger(BadgeService.name);
  private readonly BATCH_MAX_COUNT = parseInt(process.env.BATCH_BADGE_MAX_COUNT || '500', 10);

  constructor(
    @InjectRepository(Badge) private badgeRepository: Repository<Badge>,
    @InjectRepository(BadgeTypeConfig) private typeConfigRepository: Repository<BadgeTypeConfig>,
    @InjectRepository(BadgeBatch) private batchRepository: Repository<BadgeBatch>,
    @InjectRepository(BadgeVerifyLog) private verifyLogRepository: Repository<BadgeVerifyLog>,
    private qrCodeService: QrCodeService,
  ) {
    this.initTypeConfigs();
  }

  private async initTypeConfigs() {
    const count = await this.typeConfigRepository.count();
    if (count === 0) {
      const defaultConfigs: Partial<BadgeTypeConfig>[] = [
        {
          type: BadgeType.EXHIBITOR,
          name: '参展商证',
          color: '#1890ff',
          backgroundColor: '#e6f7ff',
          requireApproval: true,
          requirePhoto: true,
          freeCount: 5,
          price: 0,
          sortOrder: 1,
          defaultPermissions: {
            enterExhibition: true,
            enterSetup: true,
            enterTeardown: true,
          } as BadgePermissions,
        },
        {
          type: BadgeType.VISITOR,
          name: '观众证',
          color: '#52c41a',
          backgroundColor: '#f6ffed',
          requireApproval: false,
          requirePhoto: false,
          freeCount: 0,
          price: 0,
          sortOrder: 2,
          defaultPermissions: { enterExhibition: true },
        },
        {
          type: BadgeType.STAFF,
          name: '工作证',
          color: '#722ed1',
          backgroundColor: '#f9f0ff',
          requireApproval: true,
          requirePhoto: true,
          freeCount: 0,
          price: 0,
          sortOrder: 3,
          defaultPermissions: {
            enterExhibition: true,
            enterSetup: true,
            enterTeardown: true,
            accessBackstage: true,
          },
        },
        {
          type: BadgeType.CONSTRUCTION,
          name: '布撤展证',
          color: '#fa8c16',
          backgroundColor: '#fff7e6',
          requireApproval: true,
          requirePhoto: true,
          freeCount: 0,
          price: 50,
          sortOrder: 4,
          defaultPermissions: {
            enterSetup: true,
            enterTeardown: true,
          },
        },
        {
          type: BadgeType.MEDIA,
          name: '媒体证',
          color: '#eb2f96',
          backgroundColor: '#fff0f6',
          requireApproval: true,
          requirePhoto: true,
          freeCount: 0,
          price: 0,
          sortOrder: 5,
          defaultPermissions: {
            enterExhibition: true,
            accessMedia: true,
          },
        },
        {
          type: BadgeType.VIP,
          name: 'VIP证',
          color: '#faad14',
          backgroundColor: '#fffbe6',
          requireApproval: true,
          requirePhoto: true,
          freeCount: 0,
          price: 0,
          sortOrder: 6,
          defaultPermissions: {
            enterExhibition: true,
            accessVip: true,
            accessBackstage: true,
          },
        },
      ];

      for (const config of defaultConfigs) {
        await this.typeConfigRepository.save(this.typeConfigRepository.create(config));
      }
      console.log('🎫 默认证件类型配置已创建');
    }
  }

  private generateBadgeNo(type: BadgeType): string {
    const prefix = type.slice(0, 3).toUpperCase();
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}${date}${random}`;
  }

  private generateBatchNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `BATCH${date}${random}`;
  }

  private generateIdempotencyKey(dto: BatchCreateBadgeDto): string {
    const content = JSON.stringify({
      batchName: dto.batchName,
      exhibitionId: dto.exhibitionId,
      exhibitorId: dto.exhibitorId,
      badgeType: dto.badgeType,
      persons: dto.persons.map((p) => p.holderName + p.holderMobile),
    });
    return createHash('md5').update(content).digest('hex');
  }

  async create(createDto: CreateBadgeDto, userId: string): Promise<Badge> {
    const typeConfig = await this.typeConfigRepository.findOne({
      where: { type: createDto.type, enabled: true } as any,
    });

    if (!typeConfig) {
      throw new BadRequestException('证件类型无效或已禁用');
    }

    const badgeNo = this.generateBadgeNo(createDto.type);

    const qrResult = await this.qrCodeService.generateBadgeQrCode(badgeNo, createDto.exhibitionId);

    const badge = this.badgeRepository.create({
      ...createDto,
      badgeNo,
      status: typeConfig.requireApproval ? BadgeStatus.DRAFT : BadgeStatus.ACTIVE,
      permissions: createDto.permissions || typeConfig.defaultPermissions,
      qrToken: JSON.stringify(qrResult.payload),
      qrCodeUrl: qrResult.dataUrl,
      issuedBy: userId,
      issuedAt: new Date(),
      createdBy: userId,
    }) as Badge;

    if (!typeConfig.requireApproval) {
      badge.status = BadgeStatus.ACTIVE;
    }

    return this.badgeRepository.save(badge);
  }

  async batchCreate(batchDto: BatchCreateBadgeDto, userId: string): Promise<{
    batch: BadgeBatch;
    successCount: number;
    failCount: number;
    errors: string[];
  }> {
    if (batchDto.persons.length > this.BATCH_MAX_COUNT) {
      throw new BadRequestException(`单次批量生成不能超过 ${this.BATCH_MAX_COUNT} 个证件`);
    }

    const idempotencyKey = this.generateIdempotencyKey(batchDto);

    const existingBatch = await this.batchRepository.findOne({
      where: { idempotencyKey } as any,
      relations: ['badges'],
    });

    if (existingBatch) {
      this.logger.log(`幂等命中，返回已存在的批次: ${existingBatch.batchNo}`);
      return {
        batch: existingBatch,
        successCount: existingBatch.successCount,
        failCount: existingBatch.failCount,
        errors: [],
      };
    }

    const typeConfig = await this.typeConfigRepository.findOne({
      where: { type: batchDto.badgeType, enabled: true } as any,
    });

    if (!typeConfig) {
      throw new BadRequestException('证件类型无效或已禁用');
    }

    const batch = this.batchRepository.create({
      batchNo: this.generateBatchNo(),
      name: batchDto.batchName,
      badgeType: batchDto.badgeType,
      exhibitionId: batchDto.exhibitionId,
      exhibitorId: batchDto.exhibitorId,
      status: BatchStatus.PROCESSING,
      plannedCount: batchDto.persons.length,
      idempotencyKey,
      startedAt: new Date(),
      createdBy: userId,
      remark: batchDto.remark,
    }) as BadgeBatch;

    const savedBatch = await this.batchRepository.save(batch);

    const badges: Badge[] = [];
    const errors: string[] = [];

    for (let i = 0; i < batchDto.persons.length; i++) {
      const person = batchDto.persons[i];
      try {
        const badgeNo = this.generateBadgeNo(batchDto.badgeType);
        const qrResult = await this.qrCodeService.generateBadgeQrCode(badgeNo, batchDto.exhibitionId);

        const badge = this.badgeRepository.create({
          type: batchDto.badgeType,
          exhibitionId: batchDto.exhibitionId,
          exhibitorId: batchDto.exhibitorId,
          boothId: batchDto.boothId,
          batchId: savedBatch.id,
          badgeNo,
          holderName: person.holderName,
          holderMobile: person.holderMobile,
          holderIdCard: person.holderIdCard,
          holderPhoto: person.holderPhoto,
          companyName: person.companyName,
          position: person.position,
          category: person.category,
          permissions: batchDto.permissions || typeConfig.defaultPermissions,
          status: typeConfig.requireApproval ? BadgeStatus.DRAFT : BadgeStatus.ACTIVE,
          qrToken: JSON.stringify(qrResult.payload),
          qrCodeUrl: qrResult.dataUrl,
          validFrom: batchDto.validFrom,
          validTo: batchDto.validTo,
          issuedBy: userId,
          issuedAt: new Date(),
          createdBy: userId,
        }) as Badge;

        badges.push(badge);
      } catch (e) {
        errors.push(`第${i + 1}条 ${person.holderName}: ${e.message}`);
      }
    }

    const savedBadges = await this.badgeRepository.save(badges);

    savedBatch.status = errors.length === 0 ? BatchStatus.COMPLETED :
      savedBadges.length === 0 ? BatchStatus.FAILED : BatchStatus.PARTIAL;
    savedBatch.successCount = savedBadges.length;
    savedBatch.failCount = errors.length;
    savedBatch.completedAt = new Date();
    savedBatch.errorMessage = errors.join('; ');
    savedBatch.updatedBy = userId;

    await this.batchRepository.save(savedBatch);

    return {
      batch: savedBatch,
      successCount: savedBadges.length,
      failCount: errors.length,
      errors,
    };
  }

  async findAll(query: QueryBadgeDto): Promise<PaginatedResponseDto<Badge>> {
    const where: FindOptionsWhere<Badge> = { exhibitionId: query.exhibitionId };

    if (query.exhibitorId) {
      where.exhibitorId = query.exhibitorId;
    }
    if (query.type) {
      where.type = query.type;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.holderName) {
      where.holderName = Like(`%${query.holderName}%`);
    }
    if (query.holderMobile) {
      where.holderMobile = Like(`%${query.holderMobile}%`);
    }
    if (query.badgeNo) {
      where.badgeNo = Like(`%${query.badgeNo}%`);
    }
    if (query.batchId) {
      where.batchId = query.batchId;
    }

    const [list, total] = await this.badgeRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async findOne(id: string): Promise<Badge> {
    const badge = await this.badgeRepository.findOne({ where: { id } as any });
    if (!badge) {
      throw new NotFoundException('证件不存在');
    }
    return badge;
  }

  async update(id: string, updateDto: UpdateBadgeDto, userId: string): Promise<Badge> {
    const badge = await this.findOne(id);

    if (badge.status === BadgeStatus.CANCELLED || badge.status === BadgeStatus.LOST) {
      throw new BadRequestException('证件已注销或挂失，不能修改');
    }

    Object.assign(badge, updateDto, { updatedBy: userId });

    if (updateDto.status === BadgeStatus.ACTIVE && !badge.qrCodeUrl) {
      const qrResult = await this.qrCodeService.generateBadgeQrCode(badge.badgeNo, badge.exhibitionId);
      badge.qrToken = JSON.stringify(qrResult.payload);
      badge.qrCodeUrl = qrResult.dataUrl;
    }

    return this.badgeRepository.save(badge);
  }

  async remove(id: string): Promise<void> {
    const badge = await this.findOne(id);
    if (badge.status === BadgeStatus.USED || badge.status === BadgeStatus.ACTIVE) {
      throw new BadRequestException('已激活或已使用的证件不能删除');
    }
    await this.badgeRepository.softDelete(id);
  }

  async verify(verifyDto: VerifyBadgeDto, operatorId?: string): Promise<{
    success: boolean;
    result: VerifyResult;
    badge?: Badge;
    message?: string;
  }> {
    if (verifyDto.requestId) {
      const existingLog = await this.verifyLogRepository.findOne({
        where: { requestId: verifyDto.requestId } as any,
      });

      if (existingLog) {
        this.logger.log(`核验幂等命中: ${verifyDto.requestId}`);
        return {
          success: existingLog.result === VerifyResult.SUCCESS,
          result: existingLog.result,
          message: existingLog.failReason || '核验成功',
        };
      }
    }

    const payload = await this.qrCodeService.verifyQrCode(verifyDto.token);
    if (!payload || payload.type !== 'badge') {
      await this.logVerify(null, VerifyResult.INVALID, verifyDto, operatorId, '无效的二维码');
      return { success: false, result: VerifyResult.INVALID, message: '无效的二维码' };
    }

    const badge = await this.badgeRepository.findOne({ where: { badgeNo: payload.id } as any });
    if (!badge) {
      await this.logVerify(null, VerifyResult.INVALID, verifyDto, operatorId, '证件不存在');
      return { success: false, result: VerifyResult.INVALID, message: '证件不存在' };
    }

    const result = this.validateBadge(badge, verifyDto.zoneId);

    await this.logVerify(badge, result, verifyDto, operatorId);

    if (result !== VerifyResult.SUCCESS) {
      return { success: false, result, message: this.getResultMessage(result) };
    }

    badge.verifyCount += 1;
    badge.lastVerifyAt = new Date();
    badge.lastVerifyLocation = verifyDto.location;
    badge.status = BadgeStatus.USED;
    await this.badgeRepository.save(badge);

    return { success: true, result: VerifyResult.SUCCESS, badge, message: '核验通过' };
  }

  async verifyByNo(verifyDto: VerifyBadgeByNoDto, operatorId?: string): Promise<{
    success: boolean;
    result: VerifyResult;
    badge?: Badge;
    message?: string;
  }> {
    if (verifyDto.requestId) {
      const existingLog = await this.verifyLogRepository.findOne({
        where: { requestId: verifyDto.requestId } as any,
      });

      if (existingLog) {
        this.logger.log(`核验幂等命中: ${verifyDto.requestId}`);
        return {
          success: existingLog.result === VerifyResult.SUCCESS,
          result: existingLog.result,
          message: existingLog.failReason || '核验成功',
        };
      }
    }

    const badge = await this.badgeRepository.findOne({ where: { badgeNo: verifyDto.badgeNo } } as any);
    if (!badge) {
      await this.logVerify(null, VerifyResult.INVALID, verifyDto, operatorId, '证件不存在');
      return { success: false, result: VerifyResult.INVALID, message: '证件不存在' };
    }

    const result = this.validateBadge(badge, verifyDto.zoneId);

    await this.logVerify(badge, result, verifyDto, operatorId);

    if (result !== VerifyResult.SUCCESS) {
      return { success: false, result, message: this.getResultMessage(result) };
    }

    badge.verifyCount += 1;
    badge.lastVerifyAt = new Date();
    badge.lastVerifyLocation = verifyDto.location;
    badge.status = BadgeStatus.USED;
    await this.badgeRepository.save(badge);

    return { success: true, result: VerifyResult.SUCCESS, badge, message: '核验通过' };
  }

  private validateBadge(badge: Badge, zoneId?: string): VerifyResult {
    const now = new Date();

    if (badge.status === BadgeStatus.CANCELLED) {
      return VerifyResult.CANCELLED;
    }
    if (badge.status === BadgeStatus.LOST) {
      return VerifyResult.INVALID;
    }
    if (badge.status === BadgeStatus.EXPIRED) {
      return VerifyResult.EXPIRED;
    }
    if (badge.status !== BadgeStatus.ACTIVE && badge.status !== BadgeStatus.USED) {
      return VerifyResult.INVALID;
    }

    if (badge.validFrom && now < new Date(badge.validFrom)) {
      return VerifyResult.OUT_OF_TIME;
    }
    if (badge.validTo && now > new Date(badge.validTo + ' 23:59:59')) {
      return VerifyResult.EXPIRED;
    }

    if (badge.permissions?.maxVerifyCount && badge.verifyCount >= badge.permissions.maxVerifyCount) {
      return VerifyResult.ALREADY_VERIFIED;
    }

    if (zoneId && badge.permissions?.allowedZones?.length > 0) {
      if (!badge.permissions.allowedZones.includes(zoneId)) {
        return VerifyResult.OUT_OF_ZONE;
      }
    }

    return VerifyResult.SUCCESS;
  }

  private async logVerify(
    badge: Badge | null,
    result: VerifyResult,
    verifyDto: any,
    operatorId?: string,
    failReason?: string,
  ): Promise<void> {
    const log = this.verifyLogRepository.create({
      badgeId: badge?.id || '',
      badgeNo: badge?.badgeNo || verifyDto.badgeNo || '',
      result,
      location: verifyDto.location,
      device: verifyDto.device,
      operator: operatorId,
      verifiedAt: new Date(),
      requestId: verifyDto.requestId,
      badgeStatusSnapshot: badge?.status,
      failReason,
    });

    await this.verifyLogRepository.save(log);
  }

  private getResultMessage(result: VerifyResult): string {
    const messages: Record<VerifyResult, string> = {
      [VerifyResult.SUCCESS]: '核验通过',
      [VerifyResult.FAILED]: '核验失败',
      [VerifyResult.EXPIRED]: '证件已过期',
      [VerifyResult.INVALID]: '无效的证件',
      [VerifyResult.USED]: '证件已使用',
      [VerifyResult.CANCELLED]: '证件已注销',
      [VerifyResult.ALREADY_VERIFIED]: '证件已达最大核验次数',
      [VerifyResult.OUT_OF_ZONE]: '无此区域访问权限',
      [VerifyResult.OUT_OF_TIME]: '不在有效时间范围内',
    };
    return messages[result] || '核验失败';
  }

  async getTypeConfigs(): Promise<BadgeTypeConfig[]> {
    return this.typeConfigRepository.find({
      where: { enabled: true },
      order: { sortOrder: 'ASC' },
    });
  }

  async updateTypeConfig(type: BadgeType, updateDto: UpdateBadgeTypeConfigDto, userId: string): Promise<BadgeTypeConfig> {
    const config = await this.typeConfigRepository.findOne({ where: { type } });
    if (!config) {
      throw new NotFoundException('证件类型不存在');
    }

    Object.assign(config, updateDto, { updatedBy: userId });
    return this.typeConfigRepository.save(config);
  }

  async getBatches(exhibitionId?: string): Promise<BadgeBatch[]> {
    const where: any = {};
    if (exhibitionId) {
      where.exhibitionId = exhibitionId;
    }
    return this.batchRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async getBatchBadges(batchId: string): Promise<Badge[]> {
    return this.badgeRepository.find({
      where: { batchId },
      order: { createdAt: 'ASC' },
    });
  }

  async batchPrint(printDto: BatchPrintDto, userId: string): Promise<Badge[]> {
    const badges = await this.badgeRepository.find({
      where: { id: In(printDto.badgeIds) },
    });

    const now = new Date();
    for (const badge of badges) {
      if (badge.status === BadgeStatus.DRAFT) {
        badge.status = BadgeStatus.ACTIVE;
      }
      badge.printCount += 1;
      badge.lastPrintAt = now;
      badge.updatedBy = userId;
    }

    return this.badgeRepository.save(badges);
  }

  async getVerifyLogs(badgeId: string): Promise<BadgeVerifyLog[]> {
    return this.verifyLogRepository.find({
      where: { badgeId },
      order: { verifiedAt: 'DESC' },
    });
  }

  async getStatistics(exhibitionId: string): Promise<any> {
    const badges = await this.badgeRepository.find({ where: { exhibitionId } });

    const total = badges.length;
    const byType: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    let verified = 0;

    for (const badge of badges) {
      byType[badge.type] = (byType[badge.type] || 0) + 1;
      byStatus[badge.status] = (byStatus[badge.status] || 0) + 1;
      if (badge.verifyCount > 0) {
        verified++;
      }
    }

    const today = new Date().toISOString().slice(0, 10);
    const todayLogs = await this.verifyLogRepository
      .createQueryBuilder('log')
      .where('DATE(log.verifiedAt) = :today', { today })
      .andWhere('log.badgeId IN (SELECT id FROM badge WHERE exhibitionId = :exhibitionId)', { exhibitionId })
      .getCount();

    return {
      total,
      byType,
      byStatus,
      verified,
      verifyRate: total > 0 ? (verified / total) * 100 : 0,
      todayVerifyCount: todayLogs,
    };
  }
}
