import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BadgeStatus } from '../../../common/enums/business.enum';

export enum VerifyResult {
  SUCCESS = 'success',
  FAILED = 'failed',
  EXPIRED = 'expired',
  INVALID = 'invalid',
  USED = 'used',
  CANCELLED = 'cancelled',
  ALREADY_VERIFIED = 'already_verified',
  OUT_OF_ZONE = 'out_of_zone',
  OUT_OF_TIME = 'out_of_time',
}

@Entity('badge_verify_log')
export class BadgeVerifyLog extends BaseEntity {
  @ApiProperty({ description: '证件ID' })
  @Column({ type: 'varchar', length: 64, comment: '证件ID' })
  badgeId: string;

  @ApiProperty({ description: '证件编号' })
  @Column({ type: 'varchar', length: 64, comment: '证件编号' })
  @Index()
  badgeNo: string;

  @ApiProperty({ description: '核验结果' })
  @Column({ type: 'varchar', length: 32, comment: '核验结果' })
  result: VerifyResult;

  @ApiProperty({ description: '核验地点' })
  @Column({ type: 'varchar', length: 200, comment: '核验地点', nullable: true })
  location?: string;

  @ApiProperty({ description: '核验设备' })
  @Column({ type: 'varchar', length: 200, comment: '核验设备', nullable: true })
  device?: string;

  @ApiProperty({ description: '核验人' })
  @Column({ type: 'varchar', length: 64, comment: '核验人', nullable: true })
  operator?: string;

  @ApiProperty({ description: '核验时间' })
  @Column({ type: 'datetime', comment: '核验时间' })
  @Index()
  verifiedAt: Date;

  @ApiProperty({ description: '核验请求ID(幂等)' })
  @Column({ type: 'varchar', length: 128, comment: '核验请求ID', nullable: true })
  @Index()
  requestId?: string;

  @ApiProperty({ description: '证件状态快照' })
  @Column({ type: 'varchar', length: 32, comment: '证件状态快照', nullable: true })
  badgeStatusSnapshot?: BadgeStatus;

  @ApiProperty({ description: '失败原因' })
  @Column({ type: 'varchar', length: 500, comment: '失败原因', nullable: true })
  failReason?: string;

  @ApiProperty({ description: '核验时的IP地址' })
  @Column({ type: 'varchar', length: 64, comment: 'IP地址', nullable: true })
  ipAddress?: string;

  @ApiProperty({ description: '核验时的GPS坐标' })
  @Column({ type: 'varchar', length: 64, comment: 'GPS坐标', nullable: true })
  gpsLocation?: string;
}
