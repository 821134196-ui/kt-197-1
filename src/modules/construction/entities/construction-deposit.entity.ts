import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum DepositType {
  CONSTRUCTION = 'construction',
  ELECTRICITY = 'electricity',
  WATER = 'water',
  SECURITY = 'security',
  OTHER = 'other',
}

export enum DepositStatus {
  UNPAID = 'unpaid',
  PAID = 'paid',
  REFUND_PENDING = 'refund_pending',
  REFUNDED = 'refunded',
  DEDUCTED = 'deducted',
}

@Entity('construction_deposit')
export class ConstructionDeposit extends BaseEntity {
  @ApiProperty({ description: '押金编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '押金编号' })
  @Index()
  depositNo: string;

  @ApiProperty({ description: '押金类型' })
  @Column({ type: 'varchar', length: 32, comment: '押金类型' })
  type: DepositType;

  @ApiProperty({ description: '押金状态' })
  @Column({ type: 'varchar', length: 32, default: DepositStatus.UNPAID, comment: '押金状态' })
  status: DepositStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID' })
  boothId: string;

  @ApiProperty({ description: '搭建申请ID' })
  @Column({ type: 'varchar', length: 64, comment: '搭建申请ID', nullable: true })
  applicationId?: string;

  @ApiProperty({ description: '应交金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '应交金额', default: 0 })
  amount: number;

  @ApiProperty({ description: '实交金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '实交金额', default: 0 })
  paidAmount: number;

  @ApiProperty({ description: '扣款金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '扣款金额', default: 0 })
  deductedAmount: number;

  @ApiProperty({ description: '应退金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '应退金额', default: 0 })
  refundAmount: number;

  @ApiProperty({ description: '已退金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '已退金额', default: 0 })
  refundedAmount: number;

  @ApiProperty({ description: '付款日期' })
  @Column({ type: 'date', comment: '付款日期', nullable: true })
  paymentDate?: string;

  @ApiProperty({ description: '付款凭证' })
  @Column({ type: 'varchar', length: 500, comment: '付款凭证', nullable: true })
  paymentVoucher?: string;

  @ApiProperty({ description: '退款日期' })
  @Column({ type: 'date', comment: '退款日期', nullable: true })
  refundDate?: string;

  @ApiProperty({ description: '退款凭证' })
  @Column({ type: 'varchar', length: 500, comment: '退款凭证', nullable: true })
  refundVoucher?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
