import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsArray, IsEmail, IsPhoneNumber, IsUrl, IsNumber, IsBoolean, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ExhibitorStatus } from '../../../common/enums/business.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { ContactType } from '../entities/contact.entity';

export class CreateContactDto {
  @ApiProperty({ description: '联系人类型', enum: ContactType, default: ContactType.PRIMARY })
  @IsOptional()
  @IsEnum(ContactType)
  type?: ContactType;

  @ApiProperty({ description: '姓名' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '性别', required: false })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({ description: '职位', required: false })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiProperty({ description: '部门', required: false })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({ description: '手机号' })
  @IsNotEmpty()
  @IsString()
  mobile: string;

  @ApiProperty({ description: '座机', required: false })
  @IsOptional()
  @IsString()
  telephone?: string;

  @ApiProperty({ description: '邮箱', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: '微信', required: false })
  @IsOptional()
  @IsString()
  wechat?: string;

  @ApiProperty({ description: '是否主要联系人', required: false })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @ApiProperty({ description: '证件号码', required: false })
  @IsOptional()
  @IsString()
  idCard?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateExhibitorDto {
  @ApiProperty({ description: '展商编号' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '公司名称' })
  @IsNotEmpty()
  @IsString()
  companyName: string;

  @ApiProperty({ description: '英文名称', required: false })
  @IsOptional()
  @IsString()
  englishName?: string;

  @ApiProperty({ description: '公司简称', required: false })
  @IsOptional()
  @IsString()
  shortName?: string;

  @ApiProperty({ description: '统一社会信用代码', required: false })
  @IsOptional()
  @IsString()
  creditCode?: string;

  @ApiProperty({ description: '企业类型', required: false })
  @IsOptional()
  @IsString()
  enterpriseType?: string;

  @ApiProperty({ description: '所属行业', required: false })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiProperty({ description: '参展品类', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiProperty({ description: '主营产品', required: false })
  @IsOptional()
  @IsString()
  mainProducts?: string;

  @ApiProperty({ description: '品牌名称', required: false })
  @IsOptional()
  @IsString()
  brandName?: string;

  @ApiProperty({ description: '所在国家', required: false })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ description: '所在省份', required: false })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiProperty({ description: '所在城市', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ description: '详细地址', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: '公司电话', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: '公司邮箱', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: '公司官网', required: false })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ description: '公司简介', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '成立年份', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  foundedYear?: number;

  @ApiProperty({ description: '员工人数', required: false })
  @IsOptional()
  @IsString()
  employeeCount?: string;

  @ApiProperty({ description: '来源渠道', required: false })
  @IsOptional()
  @IsString()
  sourceChannel?: string;

  @ApiProperty({ description: '客户级别', required: false })
  @IsOptional()
  @IsString()
  customerLevel?: string;

  @ApiProperty({ description: '企业Logo', required: false })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ description: '营业执照URL', required: false })
  @IsOptional()
  @IsString()
  businessLicense?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: '联系人列表', type: [CreateContactDto], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => CreateContactDto)
  contacts?: CreateContactDto[];
}

export class UpdateExhibitorDto extends CreateExhibitorDto {
  @ApiProperty({ description: '展商状态', enum: ExhibitorStatus, required: false })
  @IsOptional()
  @IsEnum(ExhibitorStatus)
  status?: ExhibitorStatus;
}

export class QueryExhibitorDto extends PaginationDto {
  @ApiProperty({ description: '公司名称', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({ description: '展商状态', required: false })
  @IsOptional()
  @IsEnum(ExhibitorStatus)
  status?: ExhibitorStatus;

  @ApiProperty({ description: '所在省份', required: false })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiProperty({ description: '所在城市', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ description: '参展品类', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ description: '客户级别', required: false })
  @IsOptional()
  @IsString()
  customerLevel?: string;

  @ApiProperty({ description: '来源渠道', required: false })
  @IsOptional()
  @IsString()
  sourceChannel?: string;

  @ApiProperty({ description: '是否老客户', required: false })
  @IsOptional()
  @IsBoolean()
  isOldCustomer?: boolean;
}

export class AuditExhibitorDto {
  @ApiProperty({ description: '审核结果', enum: ExhibitorStatus })
  @IsNotEmpty()
  @IsEnum(ExhibitorStatus)
  status: ExhibitorStatus.APPROVED | ExhibitorStatus.REJECTED;

  @ApiProperty({ description: '审核意见', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class AssignBoothDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展位ID列表' })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  boothIds: string[];
}

export class CreateCategoryDto {
  @ApiProperty({ description: '分类编码' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '分类名称' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '英文名称', required: false })
  @IsOptional()
  @IsString()
  englishName?: string;

  @ApiProperty({ description: '父级分类ID', required: false })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiProperty({ description: '排序', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number;

  @ApiProperty({ description: '分类描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
