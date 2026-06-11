import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Booth } from './entities/booth.entity';
import { BoothMap } from './entities/booth-map.entity';
import { Zone } from './entities/zone.entity';
import {
  CreateBoothDto,
  UpdateBoothDto,
  QueryBoothDto,
  BatchCreateBoothDto,
  BoothLockDto,
  BatchUpdateBoothStatusDto,
} from './dto/booth.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { BoothStatus } from '../../common/enums/business.enum';
import { BoothLockService } from '../../common/services/booth-lock.service';
import { BoothTopology } from './entities/booth.entity';

@Injectable()
export class BoothService {
  constructor(
    @InjectRepository(Booth) private boothRepository: Repository<Booth>,
    @InjectRepository(BoothMap) private boothMapRepository: Repository<BoothMap>,
    @InjectRepository(Zone) private zoneRepository: Repository<Zone>,
    private boothLockService: BoothLockService,
  ) {}

  async create(createDto: CreateBoothDto, userId: string): Promise<Booth> {
    const zone = await this.zoneRepository.findOne({ where: { id: createDto.zoneId } as any });
    if (!zone) {
      throw new NotFoundException('展区不存在');
    }

    const existing = await this.boothRepository.findOne({
      where: { code: createDto.code, zoneId: createDto.zoneId } as any,
    });
    if (existing) {
      throw new BadRequestException('展位编号在该展区已存在');
    }

    const topology = await this.calculateTopology(createDto);

    const booth = this.boothRepository.create({
      ...createDto,
      standardPrice: createDto.standardPrice || zone.standardPrice,
      actualPrice: (createDto.standardPrice || zone.standardPrice) * (createDto.discountRate || 1),
      topology,
      createdBy: userId,
    }) as Booth;

    zone.boothCount += 1;
    await this.zoneRepository.save(zone);

    return this.boothRepository.save(booth);
  }

  async batchCreate(batchDto: BatchCreateBoothDto, userId: string): Promise<Booth[]> {
    const zone = await this.zoneRepository.findOne({ where: { id: batchDto.zoneId } as any });
    if (!zone) {
      throw new NotFoundException('展区不存在');
    }

    const booths: Booth[] = [];
    const perRow = batchDto.perRow || 10;
    const gap = batchDto.gap || 5;
    const cellWidth = batchDto.cellWidth || 60;
    const cellHeight = batchDto.cellHeight || 40;
    const startX = batchDto.startX || 50;
    const startY = batchDto.startY || 50;

    for (let i = 0; i < batchDto.count; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const code = `${batchDto.prefix}${String(batchDto.startNumber + i).padStart(3, '0')}`;

      const existing = await this.boothRepository.findOne({ where: { code, zoneId: batchDto.zoneId } as any });
      if (existing) {
        continue;
      }

      const position = {
        x: startX + col * (cellWidth + gap),
        y: startY + row * (cellHeight + gap),
        width: cellWidth,
        height: cellHeight,
      };

      const topology = await this.calculateTopology({ position, code });

      const booth = this.boothRepository.create({
        code,
        type: batchDto.type,
        area: batchDto.area,
        length: batchDto.area / 3,
        width: 3,
        standardPrice: batchDto.standardPrice || zone.standardPrice,
        actualPrice: (batchDto.standardPrice || zone.standardPrice),
        discountRate: 1,
        position,
        topology,
        zoneId: batchDto.zoneId,
        boothMapId: batchDto.zoneId,
        createdBy: userId,
      }) as Booth;

      booths.push(booth);
    }

    const saved = await this.boothRepository.save(booths);
    zone.boothCount += saved.length;
    await this.zoneRepository.save(zone);

    return saved;
  }

  async findAll(query: QueryBoothDto): Promise<PaginatedResponseDto<Booth>> {
    const where: any = { zoneId: query.zoneId };

    if (query.status) {
      where.status = query.status;
    }
    if (query.type) {
      where.type = query.type;
    }
    if (query.minArea !== undefined) {
      where.area = () => `area >= ${query.minArea}`;
    }
    if (query.maxArea !== undefined) {
      where.area = () => `area <= ${query.maxArea}`;
    }

    const [list, total] = await this.boothRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { code: 'ASC' },
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async findOne(id: string): Promise<Booth> {
    const booth = await this.boothRepository.findOne({
      where: { id } as any,
      relations: ['zone', 'zone.hall', 'zone.hall.exhibition'],
    });
    if (!booth) {
      throw new NotFoundException('展位不存在');
    }
    return booth;
  }

  async update(id: string, updateDto: UpdateBoothDto, userId: string): Promise<Booth> {
    const booth = await this.findOne(id);

    if (updateDto.code && updateDto.code !== booth.code) {
      const existing = await this.boothRepository.findOne({
        where: { code: updateDto.code, zoneId: booth.zoneId } as any,
      });
      if (existing) {
        throw new BadRequestException('展位编号在该展区已存在');
      }
    }

    if (updateDto.position) {
      updateDto.topology = await this.calculateTopology(updateDto);
    }

    if (updateDto.standardPrice || updateDto.discountRate) {
      const standardPrice = updateDto.standardPrice || booth.standardPrice;
      const discountRate = updateDto.discountRate || booth.discountRate;
      booth.actualPrice = standardPrice * discountRate;
    }

    Object.assign(booth, updateDto, { updatedBy: userId });
    return this.boothRepository.save(booth);
  }

  async remove(id: string): Promise<void> {
    const booth = await this.findOne(id);

    if (booth.status !== BoothStatus.AVAILABLE) {
      throw new BadRequestException('只能删除可售状态的展位');
    }

    const zone = await this.zoneRepository.findOne({ where: { id: booth.zoneId } as any });
    if (zone && zone.boothCount > 0) {
      zone.boothCount -= 1;
      await this.zoneRepository.save(zone);
    }

    await this.boothRepository.softDelete(id);
  }

  async updateStatus(id: string, status: BoothStatus, userId: string): Promise<Booth> {
    const booth = await this.findOne(id);
    booth.status = status;
    booth.updatedBy = userId;
    return this.boothRepository.save(booth);
  }

  async batchUpdateStatus(dto: BatchUpdateBoothStatusDto, userId: string): Promise<number> {
    const booths = await this.boothRepository.find({ where: { id: In(dto.boothIds) } as any });

    for (const booth of booths) {
      booth.status = dto.status;
      booth.updatedBy = userId;
      if (dto.remark) {
        booth.remark = dto.remark;
      }
    }

    await this.boothRepository.save(booths);
    return booths.length;
  }

  async lockBooths(lockDto: BoothLockDto, userId: string): Promise<{ success: boolean; locked: string[]; failed: string[] }> {
    const locked: string[] = [];
    const failed: string[] = [];

    for (const boothId of lockDto.boothIds) {
      try {
        await this.boothLockService.tryLock(boothId, userId);
        const booth = await this.findOne(boothId);
        if (booth.status !== BoothStatus.AVAILABLE) {
          failed.push(`${boothId}: 展位状态不可锁定`);
          continue;
        }

        booth.status = BoothStatus.LOCKED;
        booth.lockedBy = userId;
        booth.lockedUntil = new Date(Date.now() + (lockDto.duration || 300000));
        await this.boothRepository.save(booth);
        locked.push(boothId);
      } catch (e) {
        failed.push(`${boothId}: ${e.message}`);
      }
    }

    return { success: failed.length === 0, locked, failed };
  }

  async unlockBooths(boothIds: string[], userId: string): Promise<number> {
    const count = await this.boothLockService.batchUnlock(boothIds, userId);

    await this.boothRepository
      .createQueryBuilder()
      .update(Booth)
      .set({
        status: BoothStatus.AVAILABLE,
        lockedBy: null,
        lockedUntil: null,
      })
      .where('id IN (:...ids) AND lockedBy = :userId', { ids: boothIds, userId })
      .execute();

    return count;
  }

  async getLockStatus(boothId: string): Promise<any> {
    const booth = await this.findOne(boothId);
    const lockInfo = await this.boothLockService.getLockStatus(boothId);

    return {
      boothId,
      status: booth.status,
      lockedBy: booth.lockedBy,
      lockedUntil: booth.lockedUntil,
      lockInfo,
    };
  }

  async getBoothMap(hallId: string): Promise<BoothMap> {
    const map = await this.boothMapRepository.findOne({
      where: { hallId, isPublished: true } as any,
      order: { version: 'DESC' } as any,
    });
    if (!map) {
      throw new NotFoundException('展位图不存在');
    }
    return map;
  }

  async getBoothsByHall(hallId: string): Promise<Booth[]> {
    const zones = await this.zoneRepository.find({ where: { hallId } as any });
    const zoneIds = zones.map((z) => z.id);

    return this.boothRepository.find({
      where: { zoneId: In(zoneIds) } as any,
      order: { code: 'ASC' } as any,
    });
  }

  async getBoothsWithTopology(zoneId: string): Promise<Booth[]> {
    const booths = await this.boothRepository.find({
      where: { zoneId } as any,
      order: { code: 'ASC' } as any,
    });

    for (const booth of booths) {
      if (!booth.topology) {
        booth.topology = await this.calculateTopology(booth);
        await this.boothRepository.save(booth);
      }
    }

    return booths;
  }

  private async calculateTopology(boothData: { position: any; code?: string; zoneId?: string }): Promise<BoothTopology> {
    const topology: BoothTopology = {
      adjacentBoothIds: [],
      oppositeBoothIds: [],
      nearestFacility: [],
    };

    if (!boothData.zoneId || !boothData.position) {
      return topology;
    }

    const nearbyBooths = await this.boothRepository.find({
      where: { zoneId: boothData.zoneId } as any,
    });

    const { x, y, width, height } = boothData.position;
    const threshold = 15;

    for (const other of nearbyBooths) {
      if (other.code === boothData.code && other.zoneId === boothData.zoneId) {
        continue;
      }

      const op = other.position;
      if (!op) continue;

      const isAdjacent =
        (Math.abs(x + width - op.x) < threshold && Math.abs(y - op.y) < threshold) ||
        (Math.abs(x - (op.x + op.width)) < threshold && Math.abs(y - op.y) < threshold) ||
        (Math.abs(y + height - op.y) < threshold && Math.abs(x - op.x) < threshold) ||
        (Math.abs(y - (op.y + op.height)) < threshold && Math.abs(x - op.x) < threshold);

      if (isAdjacent) {
        topology.adjacentBoothIds.push(other.id);
      }

      const isOpposite =
        (Math.abs(x + width + 40 - op.x) < threshold && Math.abs(y - op.y) < threshold) ||
        (Math.abs(x - 40 - (op.x + op.width)) < threshold && Math.abs(y - op.y) < threshold);

      if (isOpposite) {
        topology.oppositeBoothIds.push(other.id);
      }
    }

    return topology;
  }

  async createBoothMap(hallId: string, mapData: any, userId: string): Promise<BoothMap> {
    const boothMap = this.boothMapRepository.create({
      ...mapData,
      hallId,
      createdBy: userId,
    }) as unknown as BoothMap;
    return this.boothMapRepository.save(boothMap);
  }

  async publishBoothMap(mapId: string, userId: string): Promise<BoothMap> {
    const map = await this.boothMapRepository.findOne({ where: { id: mapId } as any });
    if (!map) {
      throw new NotFoundException('展位图不存在');
    }

    map.isPublished = true;
    map.publishedAt = new Date();
    map.updatedBy = userId;
    return this.boothMapRepository.save(map);
  }
}
