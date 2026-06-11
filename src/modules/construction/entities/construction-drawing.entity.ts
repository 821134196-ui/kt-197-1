import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ConstructionApplication } from './construction-application.entity';
import { InspectionStatus } from '../../../common/enums/business.enum';

export enum DrawingType {
  FLOOR_PLAN = 'floor_plan',
  ELEVATION = 'elevation',
  SECTION = 'section',
  ELECTRICAL = 'electrical',
  STRUCTURE = 'structure',
  MODEL_3D = '3d_model',
  OTHER = 'other',
}

@Entity('construction_drawing')
export class ConstructionDrawing extends BaseEntity {
  @ApiProperty({ description: '申请ID' })
  @Column({ type: 'varchar', length: 64, comment: '申请ID' })
  applicationId: string;

  @ApiProperty({ description: '图纸类型' })
  @Column({ type: 'varchar', length: 32, comment: '图纸类型' })
  drawingType: string;

  @ApiProperty({ description: '图纸名称' })
  @Column({ type: 'varchar', length: 200, comment: '图纸名称' })
  name: string;

  @ApiProperty({ description: '版本号' })
  @Column({ type: 'varchar', length: 32, comment: '版本号', nullable: true })
  version?: string;

  @ApiProperty({ description: '文件URL' })
  @Column({ type: 'varchar', length: 500, comment: '文件URL' })
  fileUrl: string;

  @ApiProperty({ description: '文件大小(KB)' })
  @Column({ type: 'int', comment: '文件大小', nullable: true })
  fileSize?: number;

  @ApiProperty({ description: '文件类型' })
  @Column({ type: 'varchar', length: 32, comment: '文件类型', nullable: true })
  fileType?: string;

  @ApiProperty({ description: '审核状态' })
  @Column({ type: 'varchar', length: 32, default: InspectionStatus.PENDING, comment: '审核状态' })
  reviewStatus: InspectionStatus;

  @ApiProperty({ description: '审核人' })
  @Column({ type: 'varchar', length: 64, comment: '审核人', nullable: true })
  reviewedBy?: string;

  @ApiProperty({ description: '审核时间' })
  @Column({ type: 'datetime', comment: '审核时间', nullable: true })
  reviewedAt?: Date;

  @ApiProperty({ description: '审核意见' })
  @Column({ type: 'text', comment: '审核意见', nullable: true })
  reviewRemark?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '申请' })
  @ManyToOne(() => ConstructionApplication, (application) => application.drawings)
  @JoinColumn({ name: 'applicationId' })
  application: ConstructionApplication;
}
