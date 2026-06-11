import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Hall } from './hall.entity';

export interface MapElement {
  id: string;
  type: 'booth' | 'aisle' | 'exit' | 'facility' | 'wall' | 'pillar' | 'text';
  layer: number;
  visible: boolean;
  locked: boolean;
  properties: Record<string, any>;
}

export interface MapLayer {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  elements: MapElement[];
}

export interface BoothMapData {
  version: number;
  scale: number;
  offset: { x: number; y: number };
  backgroundImage?: string;
  grid: {
    enabled: boolean;
    size: number;
    snap: boolean;
    color: string;
  };
  layers: MapLayer[];
  facilities: Array<{
    id: string;
    type: 'entrance' | 'exit' | 'toilet' | 'food' | 'info' | 'medical' | 'smoking';
    position: { x: number; y: number };
    name?: string;
  }>;
}

@Entity('booth_map')
export class BoothMap extends BaseEntity {
  @ApiProperty({ description: '展位图名称' })
  @Column({ type: 'varchar', length: 200, comment: '展位图名称' })
  name: string;

  @ApiProperty({ description: '版本号' })
  @Column({ type: 'varchar', length: 32, comment: '版本号' })
  @Index()
  version: string;

  @ApiProperty({ description: '是否发布' })
  @Column({ type: 'boolean', default: false, comment: '是否发布' })
  isPublished: boolean;

  @ApiProperty({ description: '发布时间' })
  @Column({ type: 'datetime', comment: '发布时间', nullable: true })
  publishedAt?: Date;

  @ApiProperty({ description: '宽度(像素)' })
  @Column({ type: 'int', comment: '宽度', default: 1000 })
  width: number;

  @ApiProperty({ description: '高度(像素)' })
  @Column({ type: 'int', comment: '高度', default: 800 })
  height: number;

  @ApiProperty({ description: '比例尺(1米=?像素)' })
  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '比例尺', default: 10 })
  scale: number;

  @ApiProperty({ description: '地图数据', type: 'object' })
  @Column({ type: 'simple-json', comment: '地图数据' })
  mapData: BoothMapData;

  @ApiProperty({ description: '展馆ID' })
  @Column({ type: 'varchar', length: 64, comment: '展馆ID' })
  hallId: string;

  @ApiProperty({ description: '展馆' })
  @ManyToOne(() => Hall)
  @JoinColumn({ name: 'hallId' })
  hall: Hall;
}
