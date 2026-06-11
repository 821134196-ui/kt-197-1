import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum ViolationLevel {
  MINOR = 'minor',
  MAJOR = 'major',
  SERIOUS = 'serious',
}

export enum ViolationStatus {
  PENDING = 'pending',
  RECTIFIED = 'rectified',
  ACCEPTED = 'accepted',
  APPEALED = 'appealed',
}

@Entity('construction_violation')
export class ConstructionViolation extends BaseEntity {
  @ApiProperty({ description: '违规编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '违规编号' })
  violationNo: string;

  @ApiProperty({ description: '违规等级' })
  @Column({ type: 'varchar', length: 32, comment: '违规等级' })
  level: ViolationLevel;

  @ApiProperty({ description: '违规状态' })
  @Column({ type: 'varchar', length: 32, default: ViolationStatus.PENDING, comment: '违规状态' })
  status: ViolationStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID' })
  boothId: string;

  @ApiProperty({ description: '违规类型' })
  @Column({ type: 'varchar', length: 100, comment: '违规类型' })
  violationType: string;

  @ApiProperty({ description: '违规描述' })
  @Column({ type: 'text', comment: '违规描述' })
  description: string;

  @ApiProperty({ description: '违规证据图片', type: [String] })
  @Column({ type: 'simple-json', comment: '违规证据图片', default: '[]' })
  evidenceImages: string[];

  @ApiProperty({ description: '罚款金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '罚款金额', default: 0 })
  fineAmount: number;

  @ApiProperty({ description: '是否已扣款' })
  @Column({ type: 'boolean', default: false, comment: '是否已扣款' })
  isDeducted: boolean;

  @ApiProperty({ description: '扣款押金ID' })
  @Column({ type: 'varchar', length: 64, comment: '扣款押金ID', nullable: true })
  deductionDepositId?: string;

  @ApiProperty({ description: '要求整改时限' })
  @Column({ type: 'datetime', comment: '要求整改时限', nullable: true })
  rectifyDeadline?: Date;

  @ApiProperty({ description: '实际整改时间' })
  @Column({ type: 'datetime', comment: '实际整改时间', nullable: true })
  rectifiedAt?: Date;

  @ApiProperty({ description: '整改说明' })
  @Column({ type: 'text', comment: '整改说明', nullable: true })
  rectifyRemark?: string;

  @ApiProperty({ description: '整改后图片', type: [String] })
  @Column({ type: 'simple-json', comment: '整改后图片', default: '[]' })
  rectifyImages: string[];

  @ApiProperty({ description: '检查人' })
  @Column({ type: 'varchar', length: 64, comment: '检查人' })
  inspector: string;

  @ApiProperty({ description: '检查时间' })
  @Column({ type: 'datetime', comment: '检查时间' })
  inspectedAt: Date;

  @ApiProperty({ description: '申诉说明' })
  @Column({ type: 'text', comment: '申诉说明', nullable: true })
  appealRemark?: string;

  @ApiProperty({ description: '复核人' })
  @Column({ type: 'varchar', length: 64, comment: '复核人', nullable: true })
  reviewer?: string;

  @ApiProperty({ description: '复核时间' })
  @Column({ type: 'datetime', comment: '复核时间', nullable: true })
  reviewedAt?: Date;

  @ApiProperty({ description: '复核意见' })
  @Column({ type: 'text', comment: '复核意见', nullable: true })
  reviewRemark?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
