import { Entity, Column, Index, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Exhibition } from './exhibition.entity';
import { Venue } from './venue.entity';
import { Zone } from './zone.entity';

@Entity('hall')
export class Hall extends BaseEntity {
  @ApiProperty({ description: '展馆名称' })
  @Column({ type: 'varchar', length: 200, comment: '展馆名称' })
  @Index()
  name: string;

  @ApiProperty({ description: '展馆编号' })
  @Column({ type: 'varchar', length: 64, comment: '展馆编号' })
  code: string;

  @ApiProperty({ description: '楼层' })
  @Column({ type: 'varchar', length: 32, comment: '楼层', nullable: true })
  floor?: string;

  @ApiProperty({ description: '面积(平方米)' })
  @Column({ type: 'simple-json', comment: '面积', default: 0 })
  area: number;

  @ApiProperty({ description: '长度(米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '长度', default: 0 })
  length: number;

  @ApiProperty({ description: '宽度(米)' })
  @Column({ type: 'simple-json', comment: '宽度', default: 0 })
  width: number;

  @ApiProperty({ description: '限高(米)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '限高', default: 0 })
  heightLimit: number;

  @ApiProperty({ description: '最大承重(kg/㎡)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '最大承重', default: 0 })
  maxLoad: number;

  @ApiProperty({ description: '入口数量' })
  @Column({ type: 'int', comment: '入口数量', default: 0 })
  entrances: number;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '场馆ID' })
  @Column({ type: 'varchar', length: 64, comment: '场馆ID', nullable: true })
  venueId?: string;

  @ApiProperty({ description: '展会' })
  @ManyToOne(() => Exhibition, (exhibition) => exhibition.halls)
  @JoinColumn({ name: 'exhibitionId' })
  exhibition: Exhibition;

  @ApiProperty({ description: '场馆' })
  @ManyToOne(() => Venue, (venue) => venue.halls)
  @JoinColumn({ name: 'venueId' })
  venue: Venue;

  @ApiProperty({ description: '展区列表' })
  @OneToMany(() => Zone, (zone) => zone.hall)
  zones: Zone[];
}
