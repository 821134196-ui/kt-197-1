import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ExhibitionStatus } from '../../../common/enums/business.enum';
import { Hall } from './hall.entity';

@Entity('exhibition')
export class Exhibition extends BaseEntity {
  @ApiProperty({ description: '展会名称' })
  @Column({ type: 'varchar', length: 200, comment: '展会名称' })
  @Index()
  name: string;

  @ApiProperty({ description: '展会编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '展会编号' })
  @Index()
  code: string;

  @ApiProperty({ description: '展会主题' })
  @Column({ type: 'varchar', length: 500, comment: '展会主题', nullable: true })
  theme?: string;

  @ApiProperty({ description: '展会简介' })
  @Column({ type: 'text', comment: '展会简介', nullable: true })
  description?: string;

  @ApiProperty({ description: '开始日期' })
  @Column({ type: 'date', comment: '开始日期' })
  startDate: string;

  @ApiProperty({ description: '结束日期' })
  @Column({ type: 'date', comment: '结束日期' })
  endDate: string;

  @ApiProperty({ description: '布展开始日期' })
  @Column({ type: 'datetime', comment: '布展开始日期', nullable: true })
  setupStartDate?: Date;

  @ApiProperty({ description: '布展结束日期' })
  @Column({ type: 'datetime', comment: '布展结束日期', nullable: true })
  setupEndDate?: Date;

  @ApiProperty({ description: '撤展开始日期' })
  @Column({ type: 'datetime', comment: '撤展开始日期', nullable: true })
  teardownStartDate?: Date;

  @ApiProperty({ description: '撤展结束日期' })
  @Column({ type: 'datetime', comment: '撤展结束日期', nullable: true })
  teardownEndDate?: Date;

  @ApiProperty({ description: '展会状态' })
  @Column({ type: 'varchar', length: 32, default: ExhibitionStatus.DRAFT, comment: '展会状态' })
  status: ExhibitionStatus;

  @ApiProperty({ description: '主办单位' })
  @Column({ type: 'varchar', length: 200, comment: '主办单位', nullable: true })
  organizer?: string;

  @ApiProperty({ description: '承办单位' })
  @Column({ type: 'varchar', length: 200, comment: '承办单位', nullable: true })
  undertaker?: string;

  @ApiProperty({ description: '预计参展商数量' })
  @Column({ type: 'int', comment: '预计参展商数量', default: 0 })
  expectedExhibitors: number;

  @ApiProperty({ description: '预计观众数量' })
  @Column({ type: 'int', comment: '预计观众数量', default: 0 })
  expectedVisitors: number;

  @ApiProperty({ description: '展会分类' })
  @Column({ type: 'varchar', length: 100, comment: '展会分类', nullable: true })
  category?: string;

  @ApiProperty({ description: '展会标签', type: [String] })
  @Column({ type: 'simple-json', comment: '展会标签', default: '[]' })
  tags: string[];

  @ApiProperty({ description: '封面图片' })
  @Column({ type: 'varchar', length: 500, comment: '封面图片', nullable: true })
  coverImage?: string;

  @ApiProperty({ description: '展馆列表' })
  @OneToMany(() => Hall, (hall) => hall.exhibition)
  halls: Hall[];
}
