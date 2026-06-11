import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ConstructionApplication } from './construction-application.entity';

@Entity('construction_material')
export class ConstructionMaterial extends BaseEntity {
  @ApiProperty({ description: '申请ID' })
  @Column({ type: 'varchar', length: 64, comment: '申请ID' })
  applicationId: string;

  @ApiProperty({ description: '材料名称' })
  @Column({ type: 'varchar', length: 200, comment: '材料名称' })
  name: string;

  @ApiProperty({ description: '规格型号' })
  @Column({ type: 'varchar', length: 200, comment: '规格型号', nullable: true })
  specification?: string;

  @ApiProperty({ description: '数量' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '数量', default: 0 })
  quantity: number;

  @ApiProperty({ description: '单位' })
  @Column({ type: 'varchar', length: 32, comment: '单位', nullable: true })
  unit?: string;

  @ApiProperty({ description: '材质' })
  @Column({ type: 'varchar', length: 100, comment: '材质', nullable: true })
  material?: string;

  @ApiProperty({ description: '重量(kg)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '重量', nullable: true })
  weight?: number;

  @ApiProperty({ description: '是否易燃' })
  @Column({ type: 'boolean', default: false, comment: '是否易燃' })
  isFlammable: boolean;

  @ApiProperty({ description: '是否危险品' })
  @Column({ type: 'boolean', default: false, comment: '是否危险品' })
  isHazardous: boolean;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '申请' })
  @ManyToOne(() => ConstructionApplication, (application) => application.materials)
  @JoinColumn({ name: 'applicationId' })
  application: ConstructionApplication;
}
