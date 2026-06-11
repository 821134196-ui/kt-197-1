import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsArray, IsDateString, IsObject, IsNumber, Min, ValidateNested, IsBoolean, IsPhoneNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ConstructionStatus, InspectionStatus } from '../../../common/enums/business.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { ConstructionRequirement, ConstructionStructure } from '../entities/construction-application.entity';
import { DepositType, DepositStatus } from '../entities/construction-deposit.entity';
import { ViolationLevel, ViolationStatus } from '../entities/construction-violation.entity';

export class CreateDrawingDto {
  @ApiProperty({ description: '图纸类型' })
  @IsNotEmpty()
  @IsString()
  drawingType: string;

  @ApiProperty({ description: '图纸名称' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '版本号', required: false })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiProperty({ description: '文件URL' })
  @IsNotEmpty()
  @IsString()
  fileUrl: string;

  @ApiProperty({ description: '文件大小(KB)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  fileSize?: number;

  @ApiProperty({ description: '文件类型', required: false })
  @IsOptional()
  @IsString()
  fileType?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateMaterialDto {
  @ApiProperty({ description: '材料名称' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '规格型号', required: false })
  @IsOptional()
  @IsString()
  specification?: string;

  @ApiProperty({ description: '数量' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({ description: '单位', required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({ description: '材质', required: false })
  @IsOptional()
  @IsString()
  material?: string;

  @ApiProperty({ description: '重量(kg)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  weight?: number;

  @ApiProperty({ description: '是否易燃', required: false })
  @IsOptional()
  @IsBoolean()
  isFlammable?: boolean;

  @ApiProperty({ description: '是否危险品', required: false })
  @IsOptional()
  @IsBoolean()
  isHazardous?: boolean;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateConstructionApplicationDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @IsNotEmpty()
  @IsString()
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @IsNotEmpty()
  @IsString()
  boothId: string;

  @ApiProperty({ description: '展位编号' })
  @IsNotEmpty()
  @IsString()
  boothCode: string;

  @ApiProperty({ description: '搭建商名称' })
  @IsNotEmpty()
  @IsString()
  constructorName: string;

  @ApiProperty({ description: '搭建商资质', required: false })
  @IsOptional()
  @IsString()
  constructorQualification?: string;

  @ApiProperty({ description: '项目负责人' })
  @IsNotEmpty()
  @IsString()
  projectManager: string;

  @ApiProperty({ description: '项目负责人电话' })
  @IsNotEmpty()
  @IsString()
  projectManagerPhone: string;

  @ApiProperty({ description: '安全负责人', required: false })
  @IsOptional()
  @IsString()
  safetyOfficer?: string;

  @ApiProperty({ description: '安全负责人电话', required: false })
  @IsOptional()
  @IsString()
  safetyOfficerPhone?: string;

  @ApiProperty({ description: '电工负责人', required: false })
  @IsOptional()
  @IsString()
  electrician?: string;

  @ApiProperty({ description: '电工证号', required: false })
  @IsOptional()
  @IsString()
  electricianLicense?: string;

  @ApiProperty({ description: '预计搭建人数', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  workerCount?: number;

  @ApiProperty({ description: '搭建开始日期', required: false })
  @IsOptional()
  @IsDateString()
  setupStartDate?: string;

  @ApiProperty({ description: '搭建结束日期', required: false })
  @IsOptional()
  @IsDateString()
  setupEndDate?: string;

  @ApiProperty({ description: '撤展开始日期', required: false })
  @IsOptional()
  @IsDateString()
  teardownStartDate?: string;

  @ApiProperty({ description: '撤展结束日期', required: false })
  @IsOptional()
  @IsDateString()
  teardownEndDate?: string;

  @ApiProperty({ description: '需求信息', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  requirements?: ConstructionRequirement;

  @ApiProperty({ description: '结构信息', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  structure?: ConstructionStructure;

  @ApiProperty({ description: '搭建方案描述', required: false })
  @IsOptional()
  @IsString()
  schemeDescription?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: '图纸列表', type: [CreateDrawingDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDrawingDto)
  drawings?: CreateDrawingDto[];

  @ApiProperty({ description: '材料清单', type: [CreateMaterialDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMaterialDto)
  materials?: CreateMaterialDto[];
}

export class UpdateConstructionApplicationDto extends CreateConstructionApplicationDto {
  @ApiProperty({ description: '申请状态', enum: ConstructionStatus, required: false })
  @IsOptional()
  @IsEnum(ConstructionStatus)
  status?: ConstructionStatus;
}

export class QueryConstructionApplicationDto extends PaginationDto {
  @ApiProperty({ description: '展会ID', required: false })
  @IsOptional()
  @IsString()
  exhibitionId?: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '展位ID', required: false })
  @IsOptional()
  @IsString()
  boothId?: string;

  @ApiProperty({ description: '申请状态', required: false })
  @IsOptional()
  @IsEnum(ConstructionStatus)
  status?: ConstructionStatus;

  @ApiProperty({ description: '申请编号', required: false })
  @IsOptional()
  @IsString()
  applicationNo?: string;

  @ApiProperty({ description: '搭建商名称', required: false })
  @IsOptional()
  @IsString()
  constructorName?: string;
}

export class ReviewDrawingDto {
  @ApiProperty({ description: '审核状态', enum: InspectionStatus })
  @IsNotEmpty()
  @IsEnum(InspectionStatus)
  reviewStatus: InspectionStatus;

  @ApiProperty({ description: '审核意见', required: false })
  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class ReviewApplicationDto {
  @ApiProperty({ description: '审核状态', enum: ConstructionStatus })
  @IsNotEmpty()
  @IsEnum(ConstructionStatus)
  status: ConstructionStatus;

  @ApiProperty({ description: '审核意见', required: false })
  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class CreateDepositDto {
  @ApiProperty({ description: '押金类型', enum: DepositType })
  @IsNotEmpty()
  @IsEnum(DepositType)
  type: DepositType;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @IsNotEmpty()
  @IsString()
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @IsNotEmpty()
  @IsString()
  boothId: string;

  @ApiProperty({ description: '搭建申请ID', required: false })
  @IsOptional()
  @IsString()
  applicationId?: string;

  @ApiProperty({ description: '应交金额(元)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class DepositPaymentDto {
  @ApiProperty({ description: '实交金额(元)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  paidAmount: number;

  @ApiProperty({ description: '付款日期', required: false })
  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @ApiProperty({ description: '付款凭证', required: false })
  @IsOptional()
  @IsString()
  paymentVoucher?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class DepositRefundDto {
  @ApiProperty({ description: '退款金额(元)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  refundAmount: number;

  @ApiProperty({ description: '退款日期', required: false })
  @IsOptional()
  @IsDateString()
  refundDate?: string;

  @ApiProperty({ description: '退款凭证', required: false })
  @IsOptional()
  @IsString()
  refundVoucher?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateViolationDto {
  @ApiProperty({ description: '违规等级', enum: ViolationLevel })
  @IsNotEmpty()
  @IsEnum(ViolationLevel)
  level: ViolationLevel;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @IsNotEmpty()
  @IsString()
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @IsNotEmpty()
  @IsString()
  boothId: string;

  @ApiProperty({ description: '违规类型' })
  @IsNotEmpty()
  @IsString()
  violationType: string;

  @ApiProperty({ description: '违规描述' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: '违规证据图片', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evidenceImages?: string[];

  @ApiProperty({ description: '罚款金额(元)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  fineAmount?: number;

  @ApiProperty({ description: '要求整改时限', required: false })
  @IsOptional()
  @IsDateString()
  rectifyDeadline?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class RectifyViolationDto {
  @ApiProperty({ description: '整改说明', required: false })
  @IsOptional()
  @IsString()
  rectifyRemark?: string;

  @ApiProperty({ description: '整改后图片', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  rectifyImages?: string[];
}

export class CreateInspectionDto {
  @ApiProperty({ description: '检查类型' })
  @IsNotEmpty()
  @IsString()
  inspectionType: string;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @IsNotEmpty()
  @IsString()
  exhibitorId: string;

  @ApiProperty({ description: '展位ID' })
  @IsNotEmpty()
  @IsString()
  boothId: string;

  @ApiProperty({ description: '搭建申请ID', required: false })
  @IsOptional()
  @IsString()
  applicationId?: string;

  @ApiProperty({ description: '检查项目', type: 'object', required: false })
  @IsOptional()
  @IsArray()
  checkItems?: any[];

  @ApiProperty({ description: '存在问题', required: false })
  @IsOptional()
  @IsString()
  issues?: string;

  @ApiProperty({ description: '整改要求', required: false })
  @IsOptional()
  @IsString()
  rectificationRequirements?: string;

  @ApiProperty({ description: '检查图片', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: '检查结果', enum: InspectionStatus, required: false })
  @IsOptional()
  @IsEnum(InspectionStatus)
  status?: InspectionStatus;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryDepositDto extends PaginationDto {
  @ApiProperty({ description: '展会ID', required: false })
  @IsOptional()
  @IsString()
  exhibitionId?: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '押金类型', required: false })
  @IsOptional()
  @IsEnum(DepositType)
  type?: DepositType;

  @ApiProperty({ description: '押金状态', required: false })
  @IsOptional()
  @IsEnum(DepositStatus)
  status?: DepositStatus;
}

export class QueryViolationDto extends PaginationDto {
  @ApiProperty({ description: '展会ID', required: false })
  @IsOptional()
  @IsString()
  exhibitionId?: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '违规等级', required: false })
  @IsOptional()
  @IsEnum(ViolationLevel)
  level?: ViolationLevel;

  @ApiProperty({ description: '违规状态', required: false })
  @IsOptional()
  @IsEnum(ViolationStatus)
  status?: ViolationStatus;
}
