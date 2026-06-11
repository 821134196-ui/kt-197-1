import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BoothType } from '../../../common/enums/business.enum';
import { Order } from './order.entity';

@Entity('order_item')
export class OrderItem extends BaseEntity {
  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'varchar', length: 64, comment: '订单ID' })
  orderId: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID' })
  boothId: string;

  @ApiProperty({ description: '展位编号' })
  @Column({ type: 'varchar', length: 64, comment: '展位编号' })
  boothCode: string;

  @ApiProperty({ description: '展位类型' })
  @Column({ type: 'varchar', length: 32, comment: '展位类型' })
  boothType: BoothType;

  @ApiProperty({ description: '面积(平方米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '面积', default: 0 })
  area: number;

  @ApiProperty({ description: '单价(元/㎡)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '单价', default: 0 })
  unitPrice: number;

  @ApiProperty({ description: '标准总价(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '标准总价', default: 0 })
  standardAmount: number;

  @ApiProperty({ description: '折扣率(0-1)' })
  @Column({ type: 'decimal', precision: 5, scale: 2, comment: '折扣率', default: 1 })
  discountRate: number;

  @ApiProperty({ description: '折扣金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '折扣金额', default: 0 })
  discountAmount: number;

  @ApiProperty({ description: '实际金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '实际金额', default: 0 })
  actualAmount: number;

  @ApiProperty({ description: '优惠说明' })
  @Column({ type: 'varchar', length: 500, comment: '优惠说明', nullable: true })
  discountNote?: string;

  @ApiProperty({ description: '展位配置', type: 'object' })
  @Column({ type: 'simple-json', comment: '展位配置', nullable: true })
  configuration?: any;

  @ApiProperty({ description: '订单' })
  @ManyToOne(() => Order, (order) => order.items)
  @JoinColumn({ name: 'orderId' })
  order: Order;
}
