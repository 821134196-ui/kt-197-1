import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { BadgeType, BadgeStatus } from '../../../common/enums/business.enum';
import { BadgeBatch } from './badge-batch.entity';

export interface BadgePermissions {
  enterExhibition?: boolean;
  enterSetup?: boolean;
  enterTeardown?: boolean;
  accessVip?: boolean;
  accessMedia?: boolean;
  accessBackstage?: boolean;
  useEquipment?: boolean;
  allowedZones?: string[];
  validPeriod?: {
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
  };
  maxVerifyCount?: number;
}

@Entity('badge')
export class Badge extends BaseEntity {
  @ApiProperty({ description: '证件编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '证件编号' })
  @Index()
  badgeNo: string;

  @ApiProperty({ description: '证件类型' })
  @Column({ type: 'varchar', length: 32, comment: '证件类型' })
  type: BadgeType;

  @ApiProperty({ description: '证件状态' })
  @Column({ type: 'varchar', length: 32, default: BadgeStatus.DRAFT, comment: '证件状态' })
  status: BadgeStatus;

  @ApiProperty({ description: '展会ID' })
  @Column({ type: 'varchar', length: 64, comment: '展会ID' })
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID', nullable: true })
  exhibitorId?: string;

  @ApiProperty({ description: '展位ID' })
  @Column({ type: 'varchar', length: 64, comment: '展位ID', nullable: true })
  boothId?: string;

  @ApiProperty({ description: '批次ID' })
  @Column({ type: 'varchar', length: 64, comment: '批次ID', nullable: true })
  batchId?: string;

  @ApiProperty({ description: '持证人姓名' })
  @Column({ type: 'varchar', length: 64, comment: '持证人姓名' })
  holderName: string;

  @ApiProperty({ description: '持证人手机号' })
  @Column({ type: 'varchar', length: 32, comment: '持证人手机号', nullable: true })
  holderMobile?: string;

  @ApiProperty({ description: '持证人身份证号' })
  @Column({ type: 'varchar', length: 32, comment: '持证人身份证号', nullable: true })
  holderIdCard?: string;

  @ApiProperty({ description: '持证人照片URL' })
  @Column({ type: 'varchar', length: 500, comment: '持证人照片', nullable: true })
  holderPhoto?: string;

  @ApiProperty({ description: '公司名称' })
  @Column({ type: 'varchar', length: 200, comment: '公司名称', nullable: true })
  companyName?: string;

  @ApiProperty({ description: '职位' })
  @Column({ type: 'varchar', length: 64, comment: '职位', nullable: true })
  position?: string;

  @ApiProperty({ description: '参展品类' })
  @Column({ type: 'varchar', length: 200, comment: '参展品类', nullable: true })
  category?: string;

  @ApiProperty({ description: '权限配置', type: 'object' })
  @Column({ type: 'simple-json', comment: '权限配置', nullable: true })
  permissions?: BadgePermissions;

  @ApiProperty({ description: '二维码Token' })
  @Column({ type: 'varchar', length: 500, comment: '二维码Token', nullable: true })
  qrToken?: string;

  @ApiProperty({ description: '二维码图片URL' })
  @Column({ type: 'varchar', length: 1000, comment: '二维码图片', nullable: true })
  qrCodeUrl?: string;

  @ApiProperty({ description: '生效日期' })
  @Column({ type: 'date', comment: '生效日期', nullable: true })
  validFrom?: string;

  @ApiProperty({ description: '失效日期' })
  @Column({ type: 'date', comment: '失效日期', nullable: true })
  validTo?: string;

  @ApiProperty({ description: '核验次数' })
  @Column({ type: 'int', default: 0, comment: '核验次数' })
  verifyCount: number;

  @ApiProperty({ description: '最后核验时间' })
  @Column({ type: 'datetime', comment: '最后核验时间', nullable: true })
  lastVerifyAt?: Date;

  @ApiProperty({ description: '最后核验地点' })
  @Column({ type: 'varchar', length: 200, comment: '最后核验地点', nullable: true })
  lastVerifyLocation?: string;

  @ApiProperty({ description: '打印次数' })
  @Column({ type: 'int', default: 0, comment: '打印次数' })
  printCount: number;

  @ApiProperty({ description: '最后打印时间' })
  @Column({ type: 'datetime', comment: '最后打印时间', nullable: true })
  lastPrintAt?: Date;

  @ApiProperty({ description: '签发人' })
  @Column({ type: 'varchar', length: 64, comment: '签发人', nullable: true })
  issuedBy?: string;

  @ApiProperty({ description: '签发时间' })
  @Column({ type: 'datetime', comment: '签发时间', nullable: true })
  issuedAt?: Date;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '批次' })
  @ManyToOne(() => BadgeBatch, (batch) => batch.badges)
  @JoinColumn({ name: 'batchId' })
  batch: BadgeBatch;
}
