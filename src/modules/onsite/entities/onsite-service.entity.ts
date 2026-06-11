import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum ServiceType {
  CONSULTATION = 'consultation',
  LOST_AND_FOUND = 'lost_and_found',
  FIRST_AID = 'first_aid',
  TRANSLATION = 'translation',
  LUGGAGE = 'luggage',
  MAINTENANCE = 'maintenance',
  EQUIPMENT_RENTAL = 'equipment_rental',
  OTHER = 'other',
}

export enum ServiceStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('onsite_service')
export class OnsiteService extends BaseEntity {
  @ApiProperty({ description: '服务编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '服务编号' })
  serviceNo: string;

  @ApiProperty({ description: '服务类型' })
  @Column({ type: 'varchar', length: 32, comment: '服务类型' })
  serviceType: ServiceType;

  @ApiProperty({ description: '服务状态' })
  @Column({ type: 'varchar', length: 32, default: ServiceStatus.PENDING, comment: '服务状态' })
  status: ServiceStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '申请人姓名' })
  @Column({ type: 'varchar', length: 64, comment: '申请人姓名' })
  applicantName: string;

  @ApiProperty({ description: '申请人手机号' })
  @Column({ type: 'varchar', length: 32, comment: '申请人手机号' })
  applicantMobile: string;

  @ApiProperty({ description: '申请人公司' })
  @Column({ type: 'varchar', length: 200, comment: '申请人公司', nullable: true })
  applicantCompany?: string;

  @ApiProperty({ description: '服务地点' })
  @Column({ type: 'varchar', length: 200, comment: '服务地点', nullable: true })
  location?: string;

  @ApiProperty({ description: '服务内容描述' })
  @Column({ type: 'text', comment: '服务内容描述' })
  description: string;

  @ApiProperty({ description: '预约时间' })
  @Column({ type: 'datetime', comment: '预约时间', nullable: true })
  appointmentTime?: Date;

  @ApiProperty({ description: '服务人员' })
  @Column({ type: 'varchar', length: 64, comment: '服务人员', nullable: true })
  staff?: string;

  @ApiProperty({ description: '开始处理时间' })
  @Column({ type: 'datetime', comment: '开始处理时间', nullable: true })
  startedAt?: Date;

  @ApiProperty({ description: '完成时间' })
  @Column({ type: 'datetime', comment: '完成时间', nullable: true })
  completedAt?: Date;

  @ApiProperty({ description: '服务结果' })
  @Column({ type: 'text', comment: '服务结果', nullable: true })
  result?: string;

  @ApiProperty({ description: '服务费用(元)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '服务费用', default: 0 })
  fee: number;

  @ApiProperty({ description: '是否已收费' })
  @Column({ type: 'boolean', default: false, comment: '是否已收费' })
  isPaid: boolean;

  @ApiProperty({ description: '申请人满意度(1-5)' })
  @Column({ type: 'int', comment: '满意度', nullable: true })
  satisfactionScore?: number;

  @ApiProperty({ description: '申请人评价' })
  @Column({ type: 'text', comment: '评价', nullable: true })
  evaluation?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
