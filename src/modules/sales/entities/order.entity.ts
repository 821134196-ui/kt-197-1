import { Entity, Column, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../../../common/enums/business.enum';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';

@Entity('sales_order')
export class Order extends BaseEntity {
  @ApiProperty({ description: '订单编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '订单编号' })
  @Index()
  orderNo: string;

  @ApiProperty({ description: '订单状态' })
  @Column({ type: 'varchar', length: 32, default: OrderStatus.DRAFT, comment: '订单状态' })
  status: OrderStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '展商名称' })
  @Column({ type: 'varchar', length: 200, comment: '展商名称' })
  exhibitorName: string;

  @ApiProperty({ description: '销售代表ID' })
  @Column({ type: 'varchar', length: 64, comment: '销售代表ID', nullable: true })
  salesRepId?: string;

  @ApiProperty({ description: '销售代表' })
  @Column({ type: 'varchar', length: 64, comment: '销售代表', nullable: true })
  salesRepName?: string;

  @ApiProperty({ description: '订单总额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '订单总额', default: 0 })
  totalAmount: number;

  @ApiProperty({ description: '折扣金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '折扣金额', default: 0 })
  discountAmount: number;

  @ApiProperty({ description: '应收金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '应收金额', default: 0 })
  receivableAmount: number;

  @ApiProperty({ description: '已收金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '已收金额', default: 0 })
  receivedAmount: number;

  @ApiProperty({ description: '签约日期' })
  @Column({ type: 'date', comment: '签约日期', nullable: true })
  contractDate?: string;

  @ApiProperty({ description: '约定付款日期' })
  @Column({ type: 'date', comment: '约定付款日期', nullable: true })
  dueDate?: string;

  @ApiProperty({ description: '订单来源' })
  @Column({ type: 'varchar', length: 64, comment: '订单来源', nullable: true })
  source?: string;

  @ApiProperty({ description: '订单备注' })
  @Column({ type: 'text', comment: '订单备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '内部备注' })
  @Column({ type: 'text', comment: '内部备注', nullable: true })
  internalRemark?: string;

  @ApiProperty({ description: '合同ID' })
  @Column({ type: 'varchar', length: 64, comment: '合同ID', nullable: true })
  contractId?: string;

  @ApiProperty({ description: '占位过期时间' })
  @Column({ type: 'datetime', comment: '占位过期时间', nullable: true })
  holdExpiresAt?: Date;

  @ApiProperty({ description: '订单明细' })
  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @ApiProperty({ description: '付款记录' })
  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];
}
