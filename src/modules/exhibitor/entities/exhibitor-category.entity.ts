import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('exhibitor_category')
export class ExhibitorCategory extends BaseEntity {
  @ApiProperty({ description: '分类编码' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '分类编码' })
  code: string;

  @ApiProperty({ description: '分类名称' })
  @Column({ type: 'varchar', length: 200, comment: '分类名称' })
  name: string;

  @ApiProperty({ description: '分类英文名称' })
  @Column({ type: 'varchar', length: 200, comment: '英文名称', nullable: true })
  englishName?: string;

  @ApiProperty({ description: '父级分类ID' })
  @Column({ type: 'varchar', length: 64, comment: '父级分类ID', nullable: true })
  parentId?: string;

  @ApiProperty({ description: '分类层级' })
  @Column({ type: 'int', default: 1, comment: '分类层级' })
  level: number;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', default: 0, comment: '排序' })
  sortOrder: number;

  @ApiProperty({ description: '是否启用' })
  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  enabled: boolean;

  @ApiProperty({ description: '分类描述' })
  @Column({ type: 'text', comment: '分类描述', nullable: true })
  description?: string;

  @ApiProperty({ description: '分类图标' })
  @Column({ type: 'varchar', length: 500, comment: '分类图标', nullable: true })
  icon?: string;
}
