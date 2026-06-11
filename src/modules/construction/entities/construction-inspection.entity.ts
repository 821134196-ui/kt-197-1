import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { InspectionStatus } from '../../../common/enums/business.enum';

export enum InspectionType {
  PRE_CONSTRUCTION = 'pre_construction',
  MID_CONSTRUCTION = 'mid_construction',
  PRE_OPENING = 'pre_opening',
  DAILY = 'daily',
  FIRE_SAFETY = 'fire_safety',
  ELECTRICAL = 'electrical',
  STRUCTURE = 'structure',
}

@Entity('construction_inspection')
export class ConstructionInspection extends BaseEntity {
  @ApiProperty({ description: '检查编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '检查编号' })
  inspectionNo: string;

  @ApiProperty({ description: '检查类型' })
  @Column({ type: 'varchar', length: 32, comment: '检查类型' })
  inspectionType: string;

  @ApiProperty({ description: '检查结果' })
  @Column({ type: 'varchar', length: 32, default: InspectionStatus.PENDING, comment: '检查结果' })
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

  @ApiProperty({ description: '搭建申请ID' })
  @Column({ type: 'varchar', length: 64, comment: '搭建申请ID', nullable: true })
  applicationId?: string;

  @ApiProperty({ description: '检查项目', type: 'object' })
  @Column({ type: 'simple-json', comment: '检查项目', nullable: true })
  checkItems?: Array<{
    name: string;
    result: 'pass' | 'fail' | 'na';
    remark?: string;
  }>;

  @ApiProperty({ description: '存在问题' })
  @Column({ type: 'text', comment: '存在问题', nullable: true })
  issues?: string;

  @ApiProperty({ description: '整改要求' })
  @Column({ type: 'text', comment: '整改要求', nullable: true })
  rectificationRequirements?: string;

  @ApiProperty({ description: '检查图片', type: [String] })
  @Column({ type: 'simple-json', comment: '检查图片', default: '[]' })
  images: string[];

  @ApiProperty({ description: '检查人' })
  @Column({ type: 'varchar', length: 64, comment: '检查人' })
  inspector: string;

  @ApiProperty({ description: '检查时间' })
  @Column({ type: 'datetime', comment: '检查时间' })
  inspectedAt: Date;

  @ApiProperty({ description: '被检查人签字' })
  @Column({ type: 'varchar', length: 64, comment: '被检查人签字', nullable: true })
  signature?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
