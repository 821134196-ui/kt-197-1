import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BoothType } from '../../../common/enums/business.enum';

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
  FLOOR = 'floor',
}

export enum DiscountScope {
  ALL = 'all',
  EXHIBITION = 'exhibition',
  ZONE = 'zone',
  BOOTH_TYPE = 'booth_type',
  EXHIBITOR = 'exhibitor',
}

@Entity('discount')
export class Discount extends BaseEntity {
  @ApiProperty({ description: '优惠名称' })
  @Column({ type: 'varchar', length: 200, comment: '优惠名称' })
  name: string;

  @ApiProperty({ description: '优惠编码' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '优惠编码' })
  @Index()
  code: string;

  @ApiProperty({ description: '优惠类型' })
  @Column({ type: 'varchar', length: 32, comment: '优惠类型' })
  type: DiscountType;

  @ApiProperty({ description: '优惠值' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '优惠值' })
  value: number;

  @ApiProperty({ description: '适用范围' })
  @Column({ type: 'varchar', length: 32, comment: '适用范围' })
  scope: DiscountScope;

  @ApiProperty({ description: '适用展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '适用展会ID', nullable: true })
  exhibitionId?: string;

  @ApiProperty({ description: '适用展区ID' })
  @Column({ type: 'varchar', length: 64, comment: '适用展区ID', nullable: true })
  zoneId?: string;

  @ApiProperty({ description: '适用展位类型' })
  @Column({ type: 'varchar', length: 32, comment: '适用展位类型', nullable: true })
  boothType?: BoothType;

  @ApiProperty({ description: '适用展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '适用展商ID', nullable: true })
  exhibitorId?: string;

  @ApiProperty({ description: '最小面积(㎡)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '最小面积', default: 0 })
  minArea: number;

  @ApiProperty({ description: '最大优惠金额' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '最大优惠金额', nullable: true })
  maxDiscount?: number;

  @ApiProperty({ description: '生效日期' })
  @Column({ type: 'date', comment: '生效日期', nullable: true })
  validFrom?: string;

  @ApiProperty({ description: '失效日期' })
  @Column({ type: 'date', comment: '失效日期', nullable: true })
  validTo?: string;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  enabled: boolean;

  @ApiProperty({ description: '使用次数限制' })
  @Column({ type: 'int', comment: '使用次数限制', default: 0 })
  usageLimit: number;

  @ApiProperty({ description: '已使用次数' })
  @Column({ type: 'int', comment: '已使用次数', default: 0 })
  usedCount: number;

  @ApiProperty({ description: '优惠说明' })
  @Column({ type: 'varchar', length: 500, comment: '优惠说明', nullable: true })
  description?: string;
}
