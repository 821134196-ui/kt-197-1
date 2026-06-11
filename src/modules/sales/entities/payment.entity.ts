import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Order } from './order.entity';

export enum PaymentMethod {
  BANK_TRANSFER = 'bank_transfer',
  CREDIT_CARD = 'credit_card',
  ALIPAY = 'alipay',
  WECHAT = 'wechat',
  CASH = 'cash',
  OTHER = 'other',
}

export enum PaymentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIAL = 'partial',
}

@Entity('payment')
export class Payment extends BaseEntity {
  @ApiProperty({ description: '付款单号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '付款单号' })
  @Index()
  paymentNo: string;

  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'varchar', length: 64, comment: '订单ID' })
  orderId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '付款金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '付款金额', default: 0 })
  amount: number;

  @ApiProperty({ description: '付款方式' })
  @Column({ type: 'varchar', length: 32, comment: '付款方式' })
  method: PaymentMethod;

  @ApiProperty({ description: '付款状态' })
  @Column({ type: 'varchar', length: 32, default: PaymentStatus.PENDING, comment: '付款状态' })
  status: PaymentStatus;

  @ApiProperty({ description: '付款日期' })
  @Column({ type: 'date', comment: '付款日期', nullable: true })
  paymentDate?: string;

  @ApiProperty({ description: '交易流水号' })
  @Column({ type: 'varchar', length: 128, comment: '交易流水号', nullable: true })
  transactionId?: string;

  @ApiProperty({ description: '付款方账户' })
  @Column({ type: 'varchar', length: 128, comment: '付款方账户', nullable: true })
  payerAccount?: string;

  @ApiProperty({ description: '收款方账户' })
  @Column({ type: 'varchar', length: 128, comment: '收款方账户', nullable: true })
  payeeAccount?: string;

  @ApiProperty({ description: '付款凭证URL', type: [String] })
  @Column({ type: 'simple-json', comment: '付款凭证', default: '[]' })
  vouchers: string[];

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '确认人' })
  @Column({ type: 'varchar', length: 64, comment: '确认人', nullable: true })
  confirmedBy?: string;

  @ApiProperty({ description: '确认时间' })
  @Column({ type: 'datetime', comment: '确认时间', nullable: true })
  confirmedAt?: Date;

  @ApiProperty({ description: '订单' })
  @ManyToOne(() => Order, (order) => order.payments)
  @JoinColumn({ name: 'orderId' })
  order: Order;
}
