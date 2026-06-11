import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum CheckInType {
  EXHIBITOR = 'exhibitor',
  CONSTRUCTION = 'construction',
  VISITOR = 'visitor',
  STAFF = 'staff',
  MEDIA = 'media',
  VIP = 'vip',
}

export enum CheckInStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  MANUAL = 'manual',
}

@Entity('check_in_record')
export class CheckInRecord extends BaseEntity {
  @ApiProperty({ description: '登记编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '登记编号' })
  @Index()
  recordNo: string;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '证件ID' })
  @Column({ type: 'varchar', length: 64, comment: '证件ID', nullable: true })
  badgeId?: string;

  @ApiProperty({ description: '证件编号' })
  @Column({ type: 'varchar', length: 64, comment: '证件编号', nullable: true })
  badgeNo?: string;

  @ApiProperty({ description: '登记类型' })
  @Column({ type: 'varchar', length: 32, comment: '登记类型' })
  checkInType: CheckInType;

  @ApiProperty({ description: '登记状态' })
  @Column({ type: 'varchar', length: 32, default: CheckInStatus.SUCCESS, comment: '登记状态' })
  status: CheckInStatus;

  @ApiProperty({ description: '进馆人员姓名' })
  @Column({ type: 'varchar', length: 64, comment: '进馆人员姓名' })
  personName: string;

  @ApiProperty({ description: '进馆人员手机号' })
  @Column({ type: 'varchar', length: 32, comment: '进馆人员手机号', nullable: true })
  personMobile?: string;

  @ApiProperty({ description: '身份证号' })
  @Column({ type: 'varchar', length: 32, comment: '身份证号', nullable: true })
  idCard?: string;

  @ApiProperty({ description: '公司名称' })
  @Column({ type: 'varchar', length: 200, comment: '公司名称', nullable: true })
  companyName?: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID', nullable: true })
  exhibitorId?: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID', nullable: true })
  boothId?: string;

  @ApiProperty({ description: '进馆地点' })
  @Column({ type: 'varchar', length: 200, comment: '进馆地点', nullable: true })
  location?: string;

  @ApiProperty({ description: '进馆闸机/设备' })
  @Column({ type: 'varchar', length: 200, comment: '进馆设备', nullable: true })
  device?: string;

  @ApiProperty({ description: '进馆时间' })
  @Column({ type: 'datetime', comment: '进馆时间' })
  @Index()
  checkInAt: Date;

  @ApiProperty({ description: '体温(℃)' })
  @Column({ type: 'decimal', precision: 4, scale: 1, comment: '体温', nullable: true })
  temperature?: number;

  @ApiProperty({ description: '随身物品' })
  @Column({ type: 'text', comment: '随身物品', nullable: true })
  belongings?: string;

  @ApiProperty({ description: '携带工具', type: [String] })
  @Column({ type: 'simple-json', comment: '携带工具', default: '[]' })
  tools: string[];

  @ApiProperty({ description: '操作人' })
  @Column({ type: 'varchar', length: 64, comment: '操作人', nullable: true })
  operator?: string;

  @ApiProperty({ description: '核验请求ID' })
  @Column({ type: 'varchar', length: 128, comment: '核验请求ID', nullable: true })
  @Index()
  verifyRequestId?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;
}
