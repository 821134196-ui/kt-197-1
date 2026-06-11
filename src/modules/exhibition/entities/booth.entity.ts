import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BoothStatus, BoothType } from '../../../common/enums/business.enum';
import { Zone } from './zone.entity';

export interface BoothPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  shape?: 'rectangle' | 'polygon' | 'circle';
  points?: { x: number; y: number }[];
}

export interface BoothTopology {
  adjacentBoothIds: string[];
  oppositeBoothIds: string[];
  nearestExit?: string;
  nearestFacility?: { type: string; id: string; distance: number }[];
  aisleWidth?: number;
}

@Entity('booth')
export class Booth extends BaseEntity {
  @ApiProperty({ description: '展位编号' })
  @Column({ type: 'varchar', length: 64, comment: '展位编号' })
  @Index()
  code: string;

  @ApiProperty({ description: '展位名称' })
  @Column({ type: 'varchar', length: 200, comment: '展位名称', nullable: true })
  name?: string;

  @ApiProperty({ description: '展位类型' })
  @Column({ type: 'varchar', length: 32, default: BoothType.STANDARD, comment: '展位类型' })
  type: BoothType;

  @ApiProperty({ description: '展位状态' })
  @Column({ type: 'varchar', length: 32, default: BoothStatus.AVAILABLE, comment: '展位状态' })
  status: BoothStatus;

  @ApiProperty({ description: '面积(平方米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '面积', default: 0 })
  area: number;

  @ApiProperty({ description: '长度(米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '长度', default: 0 })
  length: number;

  @ApiProperty({ description: '宽度(米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '宽度', default: 0 })
  width: number;

  @ApiProperty({ description: '标准单价(元)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '标准单价', default: 0 })
  standardPrice: number;

  @ApiProperty({ description: '实际售价(元)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '实际售价', default: 0 })
  actualPrice: number;

  @ApiProperty({ description: '折扣率(0-1)' })
  @Column({ type: 'decimal', precision: 5, scale: 2, comment: '折扣率', default: 1 })
  discountRate: number;

  @ApiProperty({ description: '展位位置信息', type: 'object' })
  @Column({ type: 'simple-json', comment: '展位位置信息' })
  position: BoothPosition;

  @ApiProperty({ description: '展位拓扑关系', type: 'object' })
  @Column({ type: 'simple-json', comment: '展位拓扑关系', nullable: true })
  topology?: BoothTopology;

  @ApiProperty({ description: '开口方向' })
  @Column({ type: 'varchar', length: 32, comment: '开口方向', nullable: true })
  openingDirection?: string;

  @ApiProperty({ description: '开口数' })
  @Column({ type: 'int', comment: '开口数', default: 1 })
  openings: number;

  @ApiProperty({ description: '是否角位' })
  @Column({ type: 'boolean', default: false, comment: '是否角位' })
  isCorner: boolean;

  @ApiProperty({ description: '是否岛位' })
  @Column({ type: 'boolean', default: false, comment: '是否岛位' })
  isIsland: boolean;

  @ApiProperty({ description: '展位配置', type: 'object' })
  @Column({ type: 'simple-json', comment: '展位配置', nullable: true })
  configuration?: {
    hasPower?: boolean;
    hasWater?: boolean;
    hasGas?: boolean;
    hasNetwork?: boolean;
    powerCapacity?: number;
    includedFurniture?: string[];
  };

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '当前锁定用户' })
  @Column({ type: 'varchar', length: 64, comment: '锁定用户', nullable: true })
  lockedBy?: string;

  @ApiProperty({ description: '锁定过期时间' })
  @Column({ type: 'datetime', comment: '锁定过期时间', nullable: true })
  lockedUntil?: Date;

  @ApiProperty({ description: '关联订单ID' })
  @Column({ type: 'varchar', length: 64, comment: '关联订单ID', nullable: true })
  orderId?: string;

  @ApiProperty({ description: '关联展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '关联展商ID', nullable: true })
  exhibitorId?: string;

  @ApiProperty({ description: '展区ID' })
  @Column({ type: 'varchar', length: 64, comment: '展区ID' })
  zoneId: string;

  @ApiProperty({ description: '展位图ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位图ID', nullable: true })
  boothMapId?: string;

  @ApiProperty({ description: '展区' })
  @ManyToOne(() => Zone, (zone) => zone.booths)
  @JoinColumn({ name: 'zoneId' })
  zone: Zone;

  @ApiProperty({ description: '展位图版本' })
  @Column({ type: 'int', default: 1, comment: '展位图版本' })
  version: number;
}
