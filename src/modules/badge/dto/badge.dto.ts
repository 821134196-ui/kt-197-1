import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsArray, IsDateString, IsObject, IsNumber, Min, ValidateNested, IsPhoneNumber, IsEmail } from 'class-validator';
import { Type } from 'class-transformer';
import { BadgeType, BadgeStatus } from '../../../common/enums/business.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { BadgePermissions } from '../entities/badge.entity';

export class CreateBadgeDto {
  @ApiProperty({ description: '证件类型', enum: BadgeType })
  @IsNotEmpty()
  @IsEnum(BadgeType)
  type: BadgeType;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '展位ID', required: false })
  @IsOptional()
  @IsString()
  boothId?: string;

  @ApiProperty({ description: '持证人姓名' })
  @IsNotEmpty()
  @IsString()
  holderName: string;

  @ApiProperty({ description: '持证人手机号', required: false })
  @IsOptional()
  @IsString()
  holderMobile?: string;

  @ApiProperty({ description: '持证人身份证号', required: false })
  @IsOptional()
  @IsString()
  holderIdCard?: string;

  @ApiProperty({ description: '持证人照片URL', required: false })
  @IsOptional()
  @IsString()
  holderPhoto?: string;

  @ApiProperty({ description: '公司名称', required: false })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({ description: '职位', required: false })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiProperty({ description: '参展品类', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ description: '权限配置', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  permissions?: BadgePermissions;

  @ApiProperty({ description: '生效日期', required: false })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty({ description: '失效日期', required: false })
  @IsOptional()
  @IsDateString()
  validTo?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class BatchCreateBadgeItemDto {
  @ApiProperty({ description: '持证人姓名' })
  @IsNotEmpty()
  @IsString()
  holderName: string;

  @ApiProperty({ description: '持证人手机号', required: false })
  @IsOptional()
  @IsString()
  holderMobile?: string;

  @ApiProperty({ description: '持证人身份证号', required: false })
  @IsOptional()
  @IsString()
  holderIdCard?: string;

  @ApiProperty({ description: '持证人照片URL', required: false })
  @IsOptional()
  @IsString()
  holderPhoto?: string;

  @ApiProperty({ description: '公司名称', required: false })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({ description: '职位', required: false })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiProperty({ description: '参展品类', required: false })
  @IsOptional()
  @IsString()
  category?: string;
}

export class BatchCreateBadgeDto {
  @ApiProperty({ description: '批次名称' })
  @IsNotEmpty()
  @IsString()
  batchName: string;

  @ApiProperty({ description: '证件类型', enum: BadgeType })
  @IsNotEmpty()
  @IsEnum(BadgeType)
  badgeType: BadgeType;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '展位ID', required: false })
  @IsOptional()
  @IsString()
  boothId?: string;

  @ApiProperty({ description: '权限配置', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  permissions?: BadgePermissions;

  @ApiProperty({ description: '生效日期', required: false })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty({ description: '失效日期', required: false })
  @IsOptional()
  @IsDateString()
  validTo?: string;

  @ApiProperty({ description: '人员列表', type: [BatchCreateBadgeItemDto] })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BatchCreateBadgeItemDto)
  persons: BatchCreateBadgeItemDto[];

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateBadgeDto {
  @ApiProperty({ description: '证件状态', enum: BadgeStatus, required: false })
  @IsOptional()
  @IsEnum(BadgeStatus)
  status?: BadgeStatus;

  @ApiProperty({ description: '持证人姓名', required: false })
  @IsOptional()
  @IsString()
  holderName?: string;

  @ApiProperty({ description: '持证人手机号', required: false })
  @IsOptional()
  @IsString()
  holderMobile?: string;

  @ApiProperty({ description: '持证人身份证号', required: false })
  @IsOptional()
  @IsString()
  holderIdCard?: string;

  @ApiProperty({ description: '持证人照片URL', required: false })
  @IsOptional()
  @IsString()
  holderPhoto?: string;

  @ApiProperty({ description: '权限配置', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  permissions?: BadgePermissions;

  @ApiProperty({ description: '生效日期', required: false })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty({ description: '失效日期', required: false })
  @IsOptional()
  @IsDateString()
  validTo?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryBadgeDto extends PaginationDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '证件类型', required: false })
  @IsOptional()
  @IsEnum(BadgeType)
  type?: BadgeType;

  @ApiProperty({ description: '证件状态', required: false })
  @IsOptional()
  @IsEnum(BadgeStatus)
  status?: BadgeStatus;

  @ApiProperty({ description: '持证人姓名', required: false })
  @IsOptional()
  @IsString()
  holderName?: string;

  @ApiProperty({ description: '持证人手机号', required: false })
  @IsOptional()
  @IsString()
  holderMobile?: string;

  @ApiProperty({ description: '证件编号', required: false })
  @IsOptional()
  @IsString()
  badgeNo?: string;

  @ApiProperty({ description: '批次ID', required: false })
  @IsOptional()
  @IsString()
  batchId?: string;
}

export class VerifyBadgeDto {
  @ApiProperty({ description: '二维码Token' })
  @IsNotEmpty()
  @IsString()
  token: string;

  @ApiProperty({ description: '核验地点', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '核验设备', required: false })
  @IsOptional()
  @IsString()
  device?: string;

  @ApiProperty({ description: '核验区域ID', required: false })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiProperty({ description: '核验请求ID(用于幂等)', required: false })
  @IsOptional()
  @IsString()
  requestId?: string;
}

export class VerifyBadgeByNoDto {
  @ApiProperty({ description: '证件编号' })
  @IsNotEmpty()
  @IsString()
  badgeNo: string;

  @ApiProperty({ description: '核验地点', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '核验设备', required: false })
  @IsOptional()
  @IsString()
  device?: string;

  @ApiProperty({ description: '核验区域ID', required: false })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiProperty({ description: '核验请求ID(用于幂等)', required: false })
  @IsOptional()
  @IsString()
  requestId?: string;
}

export class UpdateBadgeTypeConfigDto {
  @ApiProperty({ description: '类型名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '证件颜色', required: false })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({ description: '是否需要审核', required: false })
  @IsOptional()
  requireApproval?: boolean;

  @ApiProperty({ description: '是否需要照片', required: false })
  @IsOptional()
  requirePhoto?: boolean;

  @ApiProperty({ description: '是否需要身份证', required: false })
  @IsOptional()
  requireIdCard?: boolean;

  @ApiProperty({ description: '最大申请数量', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxCount?: number;

  @ApiProperty({ description: '免费数量', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  freeCount?: number;

  @ApiProperty({ description: '单价(元)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  price?: number;

  @ApiProperty({ description: '默认权限', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  defaultPermissions?: BadgePermissions;

  @ApiProperty({ description: '是否启用', required: false })
  @IsOptional()
  enabled?: boolean;

  @ApiProperty({ description: '排序', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number;

  @ApiProperty({ description: '说明', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class BatchPrintDto {
  @ApiProperty({ description: '证件ID列表' })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  badgeIds: string[];
}

export class BadgeStatisticsDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;
}
