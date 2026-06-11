import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BadgeType } from '../../../common/enums/business.enum';
import { Badge } from './badge.entity';
import { BadgePermissions } from './badge.entity';

@Entity('badge_type_config')
export class BadgeTypeConfig extends BaseEntity {
  @ApiProperty({ description: '证件类型' })
  @Column({ type: 'varchar', length: 32, unique: true, comment: '证件类型' })
  type: BadgeType;

  @ApiProperty({ description: '类型名称' })
  @Column({ type: 'varchar', length: 64, comment: '类型名称' })
  name: string;

  @ApiProperty({ description: '证件颜色' })
  @Column({ type: 'varchar', length: 16, comment: '证件颜色', nullable: true })
  color?: string;

  @ApiProperty({ description: '证件背景色' })
  @Column({ type: 'varchar', length: 16, comment: '背景色', nullable: true })
  backgroundColor?: string;

  @ApiProperty({ description: '是否需要审核' })
  @Column({ type: 'boolean', default: false, comment: '是否需要审核' })
  requireApproval: boolean;

  @ApiProperty({ description: '是否需要照片' })
  @Column({ type: 'boolean', default: true, comment: '是否需要照片' })
  requirePhoto: boolean;

  @ApiProperty({ description: '是否需要身份证' })
  @Column({ type: 'boolean', default: false, comment: '是否需要身份证' })
  requireIdCard: boolean;

  @ApiProperty({ description: '最大申请数量' })
  @Column({ type: 'int', default: 0, comment: '最大申请数量', nullable: true })
  maxCount?: number;

  @ApiProperty({ description: '免费数量' })
  @Column({ type: 'int', default: 0, comment: '免费数量' })
  freeCount: number;

  @ApiProperty({ description: '单价(元)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '单价', default: 0 })
  price: number;

  @ApiProperty({ description: '默认权限', type: 'object' })
  @Column({ type: 'simple-json', comment: '默认权限', nullable: true })
  defaultPermissions?: BadgePermissions;

  @ApiProperty({ description: '证件模板URL' })
  @Column({ type: 'varchar', length: 500, comment: '证件模板', nullable: true })
  templateUrl?: string;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  enabled: boolean;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', default: 0, comment: '排序' })
  sortOrder: number;

  @ApiProperty({ description: '说明' })
  @Column({ type: 'text', comment: '说明', nullable: true })
  description?: string;

  @ApiProperty({ description: '证件列表' })
  @OneToMany(() => Badge, (badge) => badge.type)
  badges: Badge[];
}
