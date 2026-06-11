import { Entity, Column, Index, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Hall } from './hall.entity';
import { Booth } from './booth.entity';

@Entity('zone')
export class Zone extends BaseEntity {
  @ApiProperty({ description: '展区名称' })
  @Column({ type: 'varchar', length: 200, comment: '展区名称' })
  @Index()
  name: string;

  @ApiProperty({ description: '展区编号' })
  @Column({ type: 'varchar', length: 64, comment: '展区编号' })
  code: string;

  @ApiProperty({ description: '展区主题' })
  @Column({ type: 'varchar', length: 500, comment: '展区主题', nullable: true })
  theme?: string;

  @ApiProperty({ description: '参展品类', type: [String] })
  @Column({ type: 'simple-json', comment: '参展品类', default: '[]' })
  categories: string[];

  @ApiProperty({ description: '面积(平方米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '面积', default: 0 })
  area: number;

  @ApiProperty({ description: '标准展位单价(元/㎡)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '标准展位单价', default: 0 })
  standardPrice: number;

  @ApiProperty({ description: '光地单价(元/㎡)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '光地单价', default: 0 })
  rawSpacePrice: number;

  @ApiProperty({ description: '特装单价(元/㎡)' })
  @Column({ type: 'decimal', precision: 12, scale: 2, comment: '特装单价', default: 0 })
  specialPrice: number;

  @ApiProperty({ description: '展位数量' })
  @Column({ type: 'int', comment: '展位数量', default: 0 })
  boothCount: number;

  @ApiProperty({ description: '排序' })
  @Column({ type: 'int', comment: '排序', default: 0 })
  sortOrder: number;

  @ApiProperty({ description: '展馆ID' })
  @Column({ type: 'varchar', length: 64, comment: '展馆ID' })
  hallId: string;

  @ApiProperty({ description: '展馆' })
  @ManyToOne(() => Hall, (hall) => hall.zones)
  @JoinColumn({ name: 'hallId' })
  hall: Hall;

  @ApiProperty({ description: '展位列表' })
  @OneToMany(() => Booth, (booth) => booth.zone)
  booths: Booth[];
}
