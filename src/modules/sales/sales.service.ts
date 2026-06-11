import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Discount, DiscountType, DiscountScope } from './entities/discount.entity';
import { CreateDiscountDto, ApplyDiscountDto } from './dto/order.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { Booth } from '../exhibition/entities/booth.entity';
import { In } from 'typeorm';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Discount) private discountRepository: Repository<Discount>,
    @InjectRepository(Booth) private boothRepository: Repository<Booth>,
  ) {}

  async createDiscount(createDto: CreateDiscountDto, userId: string): Promise<Discount> {
    const existing = await this.discountRepository.findOne({ where: { code: createDto.code } as any });
    if (existing) {
      throw new BadRequestException('优惠编码已存在');
    }

    const discount = this.discountRepository.create({
      ...createDto,
      type: createDto.type as DiscountType,
      scope: createDto.scope as DiscountScope,
      usedCount: 0,
      enabled: true,
      createdBy: userId,
    }) as Discount;

    return this.discountRepository.save(discount);
  }

  async getDiscounts(query: PaginationDto & { exhibitionId?: string; enabled?: boolean }): Promise<PaginatedResponseDto<Discount>> {
    const where: any = {};
    if (query.exhibitionId) {
      where.exhibitionId = query.exhibitionId;
    }
    if (query.enabled !== undefined) {
      where.enabled = query.enabled;
    }

    const [list, total] = await this.discountRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async getDiscount(id: string): Promise<Discount> {
    const discount = await this.discountRepository.findOne({ where: { id } as any });
    if (!discount) {
      throw new NotFoundException('优惠不存在');
    }
    return discount;
  }

  async updateDiscount(id: string, updateDto: Partial<CreateDiscountDto>, userId: string): Promise<Discount> {
    const discount = await this.getDiscount(id);
    Object.assign(discount, updateDto, { updatedBy: userId });
    return this.discountRepository.save(discount);
  }

  async toggleDiscount(id: string, userId: string): Promise<Discount> {
    const discount = await this.getDiscount(id);
    discount.enabled = !discount.enabled;
    discount.updatedBy = userId;
    return this.discountRepository.save(discount);
  }

  async deleteDiscount(id: string): Promise<void> {
    const discount = await this.getDiscount(id);
    await this.discountRepository.softDelete(id);
  }

  async calculatePrice(applyDto: ApplyDiscountDto): Promise<{
    standardTotal: number;
    discountTotal: number;
    actualTotal: number;
    discountDetail: Array<{ boothId: string; discount: number }>;
  }> {
    const booths = await this.boothRepository.find({
      where: { id: In(applyDto.boothIds) },
      relations: ['zone'],
    });

    if (booths.length !== applyDto.boothIds.length) {
      throw new NotFoundException('部分展位不存在');
    }

    const discount = await this.discountRepository.findOne({
      where: { code: applyDto.discountCode, enabled: true } as any,
    });

    if (!discount) {
      throw new BadRequestException('优惠码无效');
    }

    let standardTotal = 0;
    let discountTotal = 0;
    const discountDetail: Array<{ boothId: string; discount: number }> = [];

    for (const booth of booths) {
      const unitPrice = booth.type === 'standard' ? booth.zone.standardPrice : booth.zone.rawSpacePrice;
      const standardAmount = booth.area * unitPrice;
      standardTotal += standardAmount;

      let boothDiscount = 0;
      switch (discount.type) {
        case 'percentage':
          boothDiscount = standardAmount * (1 - discount.value / 100);
          break;
        case 'fixed':
          boothDiscount = discount.value / booths.length;
          break;
        case 'floor':
          const floorUnit = Math.floor(standardAmount / discount.value);
          boothDiscount = floorUnit * 100;
          break;
      }

      if (discount.maxDiscount && boothDiscount > discount.maxDiscount / booths.length) {
        boothDiscount = discount.maxDiscount / booths.length;
      }

      discountTotal += boothDiscount;
      discountDetail.push({ boothId: booth.id, discount: boothDiscount });
    }

    return {
      standardTotal,
      discountTotal,
      actualTotal: standardTotal - discountTotal,
      discountDetail,
    };
  }

  async getSalesStatistics(exhibitionId: string): Promise<any> {
    const booths = await this.boothRepository.find({
      where: { zone: { hall: { exhibitionId } } as any },
      relations: ['zone', 'zone.hall'],
    });

    const totalBooths = booths.length;
    const totalArea = booths.reduce((sum, b) => sum + b.area, 0);
    const soldBooths = booths.filter((b) => b.status === 'sold');
    const soldArea = soldBooths.reduce((sum, b) => sum + b.area, 0);
    const totalRevenue = soldBooths.reduce((sum, b) => sum + b.actualPrice, 0);

    return {
      totalBooths,
      totalArea,
      soldBooths: soldBooths.length,
      soldArea,
      totalRevenue,
      boothSalesRate: totalBooths > 0 ? (soldBooths.length / totalBooths) * 100 : 0,
      areaSalesRate: totalArea > 0 ? (soldArea / totalArea) * 100 : 0,
      avgPricePerSqm: soldArea > 0 ? totalRevenue / soldArea : 0,
    };
  }
}
