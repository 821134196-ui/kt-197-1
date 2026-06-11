import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BadgeType, BadgeStatus } from '../../../common/enums/business.enum';
import { Badge } from './badge.entity';

export enum BatchStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  PARTIAL = 'partial',
}

@Entity('badge_batch')
export class BadgeBatch extends BaseEntity {
  @ApiProperty({ description: '批次编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '批次编号' })
  batchNo: string;

  @ApiProperty({ description: '批次名称' })
  @Column({ type: 'varchar', length: 200, comment: '批次名称' })
  name: string;

  @ApiProperty({ description: '证件类型' })
  @Column({ type: 'varchar', length: 32, comment: '证件类型' })
  badgeType: BadgeType;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID', nullable: true })
  exhibitorId?: string;

  @ApiProperty({ description: '批次状态' })
  @Column({ type: 'varchar', length: 32, default: BatchStatus.PENDING, comment: '批次状态' })
  status: BatchStatus;

  @ApiProperty({ description: '计划生成数量' })
  @Column({ type: 'int', comment: '计划生成数量' })
  plannedCount: number;

  @ApiProperty({ description: '成功生成数量' })
  @Column({ type: 'int', default: 0, comment: '成功生成数量' })
  successCount: number;

  @ApiProperty({ description: '失败数量' })
  @Column({ type: 'int', default: 0, comment: '失败数量' })
  failCount: number;

  @ApiProperty({ description: '开始时间' })
  @Column({ type: 'datetime', comment: '开始时间', nullable: true })
  startedAt?: Date;

  @ApiProperty({ description: '完成时间' })
  @Column({ type: 'datetime', comment: '完成时间', nullable: true })
  completedAt?: Date;

  @ApiProperty({ description: '错误信息' })
  @Column({ type: 'text', comment: '错误信息', nullable: true })
  errorMessage?: string;

  @ApiProperty({ description: '幂等键' })
  @Column({ type: 'varchar', length: 128, unique: true, comment: '幂等键' })
  idempotencyKey: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '证件列表' })
  @OneToMany(() => Badge, (badge) => badge.batch)
  badges: Badge[];
}
