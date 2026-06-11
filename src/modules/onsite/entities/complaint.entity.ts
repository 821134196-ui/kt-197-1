import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ComplaintStatus } from '../../../common/enums/business.enum';

export enum ComplaintType {
  NOISE = 'noise',
  ODOR = 'odor',
  CONFLICT = 'conflict',
  SERVICE = 'service',
  FACILITY = 'facility',
  OTHER = 'other',
}

export enum ComplaintSource {
  ON_SITE = 'on_site',
  PHONE = 'phone',
  ONLINE = 'online',
  WECHAT = 'wechat',
  OTHER = 'other',
}

@Entity('complaint')
export class Complaint extends BaseEntity {
  @ApiProperty({ description: '投诉编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '投诉编号' })
  @Index()
  complaintNo: string;

  @ApiProperty({ description: '投诉类型' })
  @Column({ type: 'varchar', length: 32, comment: '投诉类型' })
  complaintType: ComplaintType;

  @ApiProperty({ description: '投诉来源' })
  @Column({ type: 'varchar', length: 32, default: ComplaintSource.ON_SITE, comment: '投诉来源' })
  source: ComplaintSource;

  @ApiProperty({ description: '投诉状态' })
  @Column({ type: 'varchar', length: 32, default: ComplaintStatus.PENDING, comment: '投诉状态' })
  status: ComplaintStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '投诉人姓名' })
  @Column({ type: 'varchar', length: 64, comment: '投诉人姓名' })
  complainantName: string;

  @ApiProperty({ description: '投诉人手机号' })
  @Column({ type: 'varchar', length: 32, comment: '投诉人手机号' })
  complainantMobile: string;

  @ApiProperty({ description: '投诉人公司' })
  @Column({ type: 'varchar', length: 200, comment: '投诉人公司', nullable: true })
  complainantCompany?: string;

  @ApiProperty({ description: '投诉人身份' })
  @Column({ type: 'varchar', length: 32, comment: '投诉人身份', nullable: true })
  complainantIdentity?: string;

  @ApiProperty({ description: '被投诉展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '被投诉展位ID', nullable: true })
  boothId?: string;

  @ApiProperty({ description: '被投诉展位编号' })
  @Column({ type: 'varchar', length: 64, comment: '被投诉展位编号', nullable: true })
  boothCode?: string;

  @ApiProperty({ description: '被投诉展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '被投诉展商ID', nullable: true })
  exhibitorId?: string;

  @ApiProperty({ description: '被投诉方' })
  @Column({ type: 'varchar', length: 200, comment: '被投诉方', nullable: true })
  respondent?: string;

  @ApiProperty({ description: '投诉地点' })
  @Column({ type: 'varchar', length: 200, comment: '投诉地点', nullable: true })
  location?: string;

  @ApiProperty({ description: '投诉内容' })
  @Column({ type: 'text', comment: '投诉内容' })
  content: string;

  @ApiProperty({ description: '投诉图片', type: [String] })
  @Column({ type: 'simple-json', comment: '投诉图片', default: '[]' })
  images: string[];

  @ApiProperty({ description: '投诉时间' })
  @Column({ type: 'datetime', comment: '投诉时间' })
  @Index()
  complaintAt: Date;

  @ApiProperty({ description: '紧急程度' })
  @Column({ type: 'varchar', length: 32, default: 'normal', comment: '紧急程度' })
  urgency: 'low' | 'normal' | 'high' | 'urgent';

  @ApiProperty({ description: '处理人' })
  @Column({ type: 'varchar', length: 64, comment: '处理人', nullable: true })
  handler?: string;

  @ApiProperty({ description: '分配时间' })
  @Column({ type: 'datetime', comment: '分配时间', nullable: true })
  assignedAt?: Date;

  @ApiProperty({ description: '处理过程' })
  @Column({ type: 'text', comment: '处理过程', nullable: true })
  process?: string;

  @ApiProperty({ description: '处理结果' })
  @Column({ type: 'text', comment: '处理结果', nullable: true })
  result?: string;

  @ApiProperty({ description: '处理完成时间' })
  @Column({ type: 'datetime', comment: '处理完成时间', nullable: true })
  resolvedAt?: Date;

  @ApiProperty({ description: '投诉人是否满意' })
  @Column({ type: 'boolean', comment: '是否满意', nullable: true })
  isSatisfied?: boolean;

  @ApiProperty({ description: '满意度评分(1-5)' })
  @Column({ type: 'int', comment: '满意度评分', nullable: true })
  satisfactionScore?: number;

  @ApiProperty({ description: '反馈意见' })
  @Column({ type: 'text', comment: '反馈意见', nullable: true })
  feedback?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
