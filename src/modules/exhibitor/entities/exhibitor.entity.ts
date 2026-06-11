import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';
import { ExhibitorStatus } from '../../../common/enums/business.enum';
import { Contact } from './contact.entity';
import { ExhibitorHistory } from './exhibitor-history.entity';

@Entity('exhibitor')
export class Exhibitor extends BaseEntity {
  @ApiProperty({ description: '展商编号' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '展商编号' })
  @Index()
  code: string;

  @ApiProperty({ description: '公司名称' })
  @Column({ type: 'varchar', length: 200, comment: '公司名称' })
  @Index()
  companyName: string;

  @ApiProperty({ description: '英文名称' })
  @Column({ type: 'varchar', length: 200, comment: '英文名称', nullable: true })
  englishName?: string;

  @ApiProperty({ description: '公司简称' })
  @Column({ type: 'varchar', length: 100, comment: '公司简称', nullable: true })
  shortName?: string;

  @ApiProperty({ description: '展商状态' })
  @Column({ type: 'varchar', length: 32, default: ExhibitorStatus.PENDING, comment: '展商状态' })
  status: ExhibitorStatus;

  @ApiProperty({ description: '统一社会信用代码' })
  @Column({ type: 'varchar', length: 32, comment: '统一社会信用代码', nullable: true })
  creditCode?: string;

  @ApiProperty({ description: '企业类型' })
  @Column({ type: 'varchar', length: 64, comment: '企业类型', nullable: true })
  enterpriseType?: string;

  @ApiProperty({ description: '所属行业' })
  @Column({ type: 'varchar', length: 100, comment: '所属行业', nullable: true })
  industry?: string;

  @ApiProperty({ description: '参展品类', type: [String] })
  @Column({ type: 'simple-json', comment: '参展品类', default: '[]' })
  categories: string[];

  @ApiProperty({ description: '主营产品' })
  @Column({ type: 'varchar', length: 500, comment: '主营产品', nullable: true })
  mainProducts?: string;

  @ApiProperty({ description: '品牌名称' })
  @Column({ type: 'varchar', length: 200, comment: '品牌名称', nullable: true })
  brandName?: string;

  @ApiProperty({ description: '所在国家' })
  @Column({ type: 'varchar', length: 64, comment: '所在国家', nullable: true })
  country?: string;

  @ApiProperty({ description: '所在省份' })
  @Column({ type: 'varchar', length: 64, comment: '所在省份', nullable: true })
  province?: string;

  @ApiProperty({ description: '所在城市' })
  @Column({ type: 'varchar', length: 64, comment: '所在城市', nullable: true })
  city?: string;

  @ApiProperty({ description: '详细地址' })
  @Column({ type: 'varchar', length: 500, comment: '详细地址', nullable: true })
  address?: string;

  @ApiProperty({ description: '邮政编码' })
  @Column({ type: 'varchar', length: 16, comment: '邮政编码', nullable: true })
  zipCode?: string;

  @ApiProperty({ description: '公司电话' })
  @Column({ type: 'varchar', length: 32, comment: '公司电话', nullable: true })
  phone?: string;

  @ApiProperty({ description: '公司传真' })
  @Column({ type: 'varchar', length: 32, comment: '公司传真', nullable: true })
  fax?: string;

  @ApiProperty({ description: '公司邮箱' })
  @Column({ type: 'varchar', length: 128, comment: '公司邮箱', nullable: true })
  email?: string;

  @ApiProperty({ description: '公司官网' })
  @Column({ type: 'varchar', length: 200, comment: '公司官网', nullable: true })
  website?: string;

  @ApiProperty({ description: '公司简介' })
  @Column({ type: 'text', comment: '公司简介', nullable: true })
  description?: string;

  @ApiProperty({ description: '成立年份' })
  @Column({ type: 'int', comment: '成立年份', nullable: true })
  foundedYear?: number;

  @ApiProperty({ description: '员工人数' })
  @Column({ type: 'varchar', length: 32, comment: '员工人数', nullable: true })
  employeeCount?: string;

  @ApiProperty({ description: '注册资本' })
  @Column({ type: 'varchar', length: 64, comment: '注册资本', nullable: true })
  registeredCapital?: string;

  @ApiProperty({ description: '年营业额' })
  @Column({ type: 'varchar', length: 64, comment: '年营业额', nullable: true })
  annualRevenue?: string;

  @ApiProperty({ description: '是否上市' })
  @Column({ type: 'boolean', default: false, comment: '是否上市' })
  isPublic: boolean;

  @ApiProperty({ description: '股票代码' })
  @Column({ type: 'varchar', length: 32, comment: '股票代码', nullable: true })
  stockCode?: string;

  @ApiProperty({ description: '企业Logo' })
  @Column({ type: 'varchar', length: 500, comment: '企业Logo', nullable: true })
  logo?: string;

  @ApiProperty({ description: '营业执照URL' })
  @Column({ type: 'varchar', length: 500, comment: '营业执照', nullable: true })
  businessLicense?: string;

  @ApiProperty({ description: '来源渠道' })
  @Column({ type: 'varchar', length: 64, comment: '来源渠道', nullable: true })
  sourceChannel?: string;

  @ApiProperty({ description: '客户级别' })
  @Column({ type: 'varchar', length: 32, comment: '客户级别', nullable: true })
  customerLevel?: string;

  @ApiProperty({ description: '是否老客户' })
  @Column({ type: 'boolean', default: false, comment: '是否老客户' })
  isOldCustomer: boolean;

  @ApiProperty({ description: '累计参展次数' })
  @Column({ type: 'int', comment: '累计参展次数', default: 0 })
  exhibitionCount: number;

  @ApiProperty({ description: '累计消费金额' })
  @Column({ type: 'decimal', precision: 14, scale: 2, comment: '累计消费金额', default: 0 })
  totalSpent: number;

  @ApiProperty({ description: '审核人' })
  @Column({ type: 'varchar', length: 64, comment: '审核人', nullable: true })
  auditedBy?: string;

  @ApiProperty({ description: '审核时间' })
  @Column({ type: 'datetime', comment: '审核时间', nullable: true })
  auditedAt?: Date;

  @ApiProperty({ description: '审核意见' })
  @Column({ type: 'text', comment: '审核意见', nullable: true })
  auditRemark?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', comment: '备注', nullable: true })
  remark?: string;

  @ApiProperty({ description: '联系人列表' })
  @OneToMany(() => Contact, (contact) => contact.exhibitor)
  contacts: Contact[];

  @ApiProperty({ description: '参展历史' })
  @OneToMany(() => ExhibitorHistory, (history) => history.exhibitor)
  history: ExhibitorHistory[];
}
