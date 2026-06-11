import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Hall } from './hall.entity';

@Entity('venue')
export class Venue extends BaseEntity {
  @ApiProperty({ description: '场馆名称' })
  @Column({ type: 'varchar', length: 200, comment: '场馆名称' })
  @Index()
  name: string;

  @ApiProperty({ description: '场馆编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '场馆编号' })
  code: string;

  @ApiProperty({ description: '场馆地址' })
  @Column({ type: 'varchar', length: 500, comment: '场馆地址' })
  address: string;

  @ApiProperty({ description: '城市' })
  @Column({ type: 'varchar', length: 100, comment: '城市' })
  city: string;

  @ApiProperty({ description: '省份' })
  @Column({ type: 'varchar', length: 100, comment: '省份' })
  province: string;

  @ApiProperty({ description: '总建筑面积(平方米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '总建筑面积', default: 0 })
  totalArea: number;

  @ApiProperty({ description: '室内展览面积(平方米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '室内展览面积', default: 0 })
  indoorArea: number;

  @ApiProperty({ description: '室外展览面积(平方米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '室外展览面积', default: 0 })
  outdoorArea: number;

  @ApiProperty({ description: '联系电话' })
  @Column({ type: 'varchar', length: 32, comment: '联系电话', nullable: true })
  phone?: string;

  @ApiProperty({ description: '场馆介绍' })
  @Column({ type: 'text', comment: '场馆介绍', nullable: true })
  description?: string;

  @ApiProperty({ description: '场馆图片', type: [String] })
  @Column({ type: 'simple-json', comment: '场馆图片', default: '[]' })
  images: string[];

  @ApiProperty({ description: '展馆列表' })
  @OneToMany(() => Hall, (hall) => hall.venue)
  halls: Hall[];
}
