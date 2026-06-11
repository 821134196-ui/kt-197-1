import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Exhibitor } from './exhibitor.entity';

@Entity('exhibitor_history')
export class ExhibitorHistory extends BaseEntity {
  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展会名称' })
  @Column({ type: 'varchar', length: 200, comment: '展会名称' })
  exhibitionName: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID', nullable: true })
  boothId?: string;

  @ApiProperty({ description: '展位编号' })
  @Column({ type: 'varchar', length: 64, comment: '展位编号', nullable: true })
  boothCode?: string;

  @ApiProperty({ description: '参展面积(㎡)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '参展面积', default: 0 })
  area: number;

  @ApiProperty({ description: '合同金额(元)' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '合同金额', default: 0 })
  contractAmount: number;

  @ApiProperty({ description: '参展年份' })
  @Column({ type: 'int', comment: '参展年份' })
  year: number;

  @ApiProperty({ description: '参展品类', type: [String] })
  @Column({ type: 'simple-json', comment: '参展品类', default: '[]' })
  categories: string[];

  @ApiProperty({ description: '特装搭建商' })
  @Column({ type: 'varchar', length: 200, comment: '特装搭建商', nullable: true })
  builder?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '展商' })
  @ManyToOne(() => Exhibitor, (exhibitor) => exhibitor.history)
  @JoinColumn({ name: 'exhibitorId' })
  exhibitor: Exhibitor;
}
