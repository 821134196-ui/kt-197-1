import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ConstructionStatus } from '../../../common/enums/business.enum';
import { ConstructionDrawing } from './construction-drawing.entity';
import { ConstructionMaterial } from './construction-material.entity';

export interface ConstructionRequirement {
  power?: {
    required: boolean;
    capacity?: number;
    voltage?: number;
    socketCount?: number;
    specialRequirements?: string;
  };
  water?: {
    required: boolean;
    type?: 'water' | 'hot_water' | 'sewage';
    specialRequirements?: string;
  };
  gas?: {
    required: boolean;
    type?: string;
    capacity?: number;
  };
  network?: {
    required: boolean;
    type?: 'wired' | 'wireless' | 'both';
    bandwidth?: number;
    ipCount?: number;
  };
  telephone?: {
    required: boolean;
    lineCount?: number;
  };
  airConditioning?: {
    required: boolean;
    temperature?: number;
  };
  special?: string[];
  other?: string;
}

export interface ConstructionStructure {
  isSpecialDecoration: boolean;
  height: number;
  isOpenShelf: boolean;
  hasStaircase: boolean;
  hasElevator: boolean;
  structureType?: string;
  totalWeight?: number;
  materials?: string[];
}

@Entity('construction_application')
export class ConstructionApplication extends BaseEntity {
  @ApiProperty({ description: '申请编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '申请编号' })
  @Index()
  applicationNo: string;

  @ApiProperty({ description: '申请状态' })
  @Column({ type: 'varchar', length: 32, default: ConstructionStatus.DRAFT, comment: '申请状态' })
  status: ConstructionStatus;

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

  @ApiProperty({ description: '搭建商名称' })
  @Column({ type: 'varchar', length: 200, comment: '搭建商名称' })
  constructorName: string;

  @ApiProperty({ description: '搭建商资质' })
  @Column({ type: 'varchar', length: 200, comment: '搭建商资质', nullable: true })
  constructorQualification?: string;

  @ApiProperty({ description: '项目负责人' })
  @Column({ type: 'varchar', length: 64, comment: '项目负责人' })
  projectManager: string;

  @ApiProperty({ description: '项目负责人电话' })
  @Column({ type: 'varchar', length: 32, comment: '项目负责人电话' })
  projectManagerPhone: string;

  @ApiProperty({ description: '安全负责人' })
  @Column({ type: 'varchar', length: 64, comment: '安全负责人', nullable: true })
  safetyOfficer?: string;

  @ApiProperty({ description: '安全负责人电话' })
  @Column({ type: 'varchar', length: 32, comment: '安全负责人电话', nullable: true })
  safetyOfficerPhone?: string;

  @ApiProperty({ description: '电工负责人' })
  @Column({ type: 'varchar', length: 64, comment: '电工负责人', nullable: true })
  electrician?: string;

  @ApiProperty({ description: '电工证号' })
  @Column({ type: 'varchar', length: 64, comment: '电工证号', nullable: true })
  electricianLicense?: string;

  @ApiProperty({ description: '预计搭建人数' })
  @Column({ type: 'varchar', length: 64, comment: '预计搭建人数', nullable: true })
  workerCount?: number;

  @ApiProperty({ description: '搭建开始日期' })
  @Column({ type: 'datetime', comment: '搭建开始日期', nullable: true })
  setupStartDate?: Date;

  @ApiProperty({ description: '搭建结束日期' })
  @Column({ type: 'datetime', comment: '搭建结束日期', nullable: true })
  setupEndDate?: Date;

  @ApiProperty({ description: '撤展开始日期' })
  @Column({ type: 'datetime', comment: '撤展开始日期', nullable: true })
  teardownStartDate?: Date;

  @ApiProperty({ description: '撤展结束日期' })
  @Column({ type: 'datetime', comment: '撤展结束日期', nullable: true })
  teardownEndDate?: Date;

  @ApiProperty({ description: '加班需求', type: 'object' })
  @Column({ type: 'simple-json', comment: '需求信息', nullable: true })
  requirements?: ConstructionRequirement;

  @ApiProperty({ description: '结构信息', type: 'object' })
  @Column({ type: 'simple-json', comment: '结构信息', nullable: true })
  structure?: ConstructionStructure;

  @ApiProperty({ description: '搭建方案描述' })
  @Column({ type: 'text', comment: '搭建方案描述', nullable: true })
  schemeDescription?: string;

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

  @ApiProperty({ description: '图纸列表' })
  @OneToMany(() => ConstructionDrawing, (drawing) => drawing.application)
  drawings: ConstructionDrawing[];

  @ApiProperty({ description: '材料清单' })
  @OneToMany(() => ConstructionMaterial, (material) => material.application)
  materials: ConstructionMaterial[];
}
