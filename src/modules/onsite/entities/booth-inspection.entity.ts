import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { InspectionStatus } from '../../../common/enums/business.enum';

export enum BoothInspectionType {
  DAILY = 'daily',
  FIRE_SAFETY = 'fire_safety',
  ELECTRICAL = 'electrical',
  COMPLAINT = 'complaint',
  SPECIAL = 'special',
}

@Entity('booth_inspection')
export class BoothInspection extends BaseEntity {
  @ApiProperty({ description: '巡查编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '巡查编号' })
  inspectionNo: string;

  @ApiProperty({ description: '巡查类型' })
  @Column({ type: 'varchar', length: 32, comment: '巡查类型' })
  inspectionType: BoothInspectionType;

  @ApiProperty({ description: '巡查结果' })
  @Column({ type: 'varchar', length: 32, default: InspectionStatus.PENDING, comment: '巡查结果' })
  status: InspectionStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID' })
  boothId: string;

  @ApiProperty({ description: '展位编号' })
  @Column({ type: 'varchar', length: 64, comment: '展位编号' })
  boothCode: string;

  @ApiProperty({ description: '巡查项目', type: 'object' })
  @Column({ type: 'simple-json', comment: '巡查项目', nullable: true })
  checkItems?: Array<{
    category: string;
    name: string;
    result: 'normal' | 'abnormal' | 'na';
    remark?: string;
  }>;

  @ApiProperty({ description: '发现问题' })
  @Column({ type: 'text', comment: '发现问题', nullable: true })
  issues?: string;

  @ApiProperty({ description: '问题等级' })
  @Column({ type: 'varchar', length: 32, comment: '问题等级', nullable: true })
  issueLevel?: 'minor' | 'major' | 'serious';

  @ApiProperty({ description: '整改要求' })
  @Column({ type: 'text', comment: '整改要求', nullable: true })
  rectificationRequirements?: string;

  @ApiProperty({ description: '整改时限' })
  @Column({ type: 'datetime', comment: '整改时限', nullable: true })
  rectificationDeadline?: Date;

  @ApiProperty({ description: '现场照片', type: [String] })
  @Column({ type: 'simple-json', comment: '现场照片', default: '[]' })
  images: string[];

  @ApiProperty({ description: '巡查人' })
  @Column({ type: 'varchar', length: 64, comment: '巡查人' })
  inspector: string;

  @ApiProperty({ description: '巡查时间' })
  @Column({ type: 'datetime', comment: '巡查时间' })
  inspectedAt: Date;

  @ApiProperty({ description: '被巡查人签字' })
  @Column({ type: 'varchar', length: 64, comment: '被巡查人签字', nullable: true })
  signature?: string;

  @ApiProperty({ description: '整改完成时间' })
  @Column({ type: 'datetime', comment: '整改完成时间', nullable: true })
  rectifiedAt?: Date;

  @ApiProperty({ description: '整改说明' })
  @Column({ type: 'text', comment: '整改说明', nullable: true })
  rectificationRemark?: string;

  @ApiProperty({ description: '整改后照片', type: [String] })
  @Column({ type: 'simple-json', comment: '整改后照片', default: '[]' })
  rectificationImages: string[];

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
