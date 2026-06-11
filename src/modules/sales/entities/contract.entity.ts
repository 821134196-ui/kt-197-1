import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('contract')
export class Contract extends BaseEntity {
  @ApiProperty({ description: '合同编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '合同编号' })
  @Index()
  contractNo: string;

  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'varchar', length: 64, comment: '订单ID' })
  orderId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '合同类型' })
  @Column({ type: 'varchar', length: 32, comment: '合同类型', default: 'standard' })
  contractType: string;

  @ApiProperty({ description: '合同金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '合同金额', default: 0 })
  amount: number;

  @ApiProperty({ description: '合同内容' })
  @Column({ type: 'text', comment: '合同内容', nullable: true })
  content?: string;

  @ApiProperty({ description: '合同附件URL', type: [String] })
  @Column({ type: 'simple-json', comment: '合同附件', default: '[]' })
  attachments: string[];

  @ApiProperty({ description: '甲方签字人' })
  @Column({ type: 'varchar', length: 64, comment: '甲方签字人', nullable: true })
  partyASigner?: string;

  @ApiProperty({ description: '甲方签字日期' })
  @Column({ type: 'date', comment: '甲方签字日期', nullable: true })
  partyASignDate?: string;

  @ApiProperty({ description: '乙方签字人' })
  @Column({ type: 'varchar', length: 64, comment: '乙方签字人', nullable: true })
  partyBSigner?: string;

  @ApiProperty({ description: '乙方签字日期' })
  @Column({ type: 'date', comment: '乙方签字日期', nullable: true })
  partyBSignDate?: string;

  @ApiProperty({ description: '合同状态' })
  @Column({ type: 'varchar', length: 32, default: 'draft', comment: '合同状态' })
  status: 'draft' | 'pending' | 'signed' | 'cancelled';

  @ApiProperty({ description: '合同生效日期' })
  @Column({ type: 'date', comment: '合同生效日期', nullable: true })
  effectiveDate?: string;

  @ApiProperty({ description: '合同到期日期' })
  @Column({ type: 'date', comment: '合同到期日期', nullable: true })
  expiryDate?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
