import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { Exhibitor } from './exhibitor.entity';

export enum ContactType {
  PRIMARY = 'primary',
  SALES = 'sales',
  TECHNICAL = 'technical',
  FINANCE = 'finance',
  LEGAL = 'legal',
  OTHER = 'other',
}

@Entity('exhibitor_contact')
export class Contact extends BaseEntity {
  @ApiProperty({ description: '展商ID' })
  @Column({ type: 'varchar', length: 64, comment: '展商ID' })
  exhibitorId: string;

  @ApiProperty({ description: '联系人类型' })
  @Column({ type: 'varchar', length: 32, default: ContactType.PRIMARY, comment: '联系人类型' })
  type: ContactType;

  @ApiProperty({ description: '姓名' })
  @Column({ type: 'varchar', length: 64, comment: '姓名' })
  name: string;

  @ApiProperty({ description: '性别' })
  @Column({ type: 'varchar', length: 8, comment: '性别', nullable: true })
  gender?: string;

  @ApiProperty({ description: '职位' })
  @Column({ type: 'varchar', length: 64, comment: '职位', nullable: true })
  position?: string;

  @ApiProperty({ description: '部门' })
  @Column({ type: 'varchar', length: 64, comment: '部门', nullable: true })
  department?: string;

  @ApiProperty({ description: '手机号' })
  @Column({ type: 'varchar', length: 32, comment: '手机号' })
  mobile: string;

  @ApiProperty({ description: '座机' })
  @Column({ type: 'varchar', length: 32, comment: '座机', nullable: true })
  telephone?: string;

  @ApiProperty({ description: '邮箱' })
  @Column({ type: 'varchar', length: 128, comment: '邮箱', nullable: true })
  email?: string;

  @ApiProperty({ description: '微信' })
  @Column({ type: 'varchar', length: 64, comment: '微信', nullable: true })
  wechat?: string;

  @ApiProperty({ description: 'QQ' })
  @Column({ type: 'varchar', length: 32, comment: 'QQ', nullable: true })
  qq?: string;

  @ApiProperty({ description: '是否主要联系人' })
  @Column({ type: 'boolean', default: false, comment: '是否主要联系人' })
  isPrimary: boolean;

  @ApiProperty({ description: '是否接收通知' })
  @Column({ type: 'boolean', default: true, comment: '是否接收通知' })
  receiveNotification: boolean;

  @ApiProperty({ description: '证件号码' })
  @Column({ type: 'varchar', length: 32, comment: '证件号码', nullable: true })
  idCard?: string;

  @ApiProperty({ description: '证件照URL' })
  @Column({ type: 'varchar', length: 500, comment: '证件照', nullable: true })
  idPhoto?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '展商' })
  @ManyToOne(() => Exhibitor, (exhibitor) => exhibitor.contacts)
  @JoinColumn({ name: 'exhibitorId' })
  exhibitor: Exhibitor;
}
