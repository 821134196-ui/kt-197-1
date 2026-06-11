import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsArray, IsDateString, IsNumber, Min, IsBoolean, IsPhoneNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { CheckInType, CheckInStatus } from '../entities/check-in-record.entity';
import { BoothInspectionType } from '../entities/booth-inspection.entity';
import { ComplaintType, ComplaintSource } from '../entities/complaint.entity';
import { ComplaintStatus, InspectionStatus } from '../../../common/enums/business.enum';
import { ServiceType, ServiceStatus } from '../entities/onsite-service.entity';

export class CreateCheckInRecordDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '证件ID', required: false })
  @IsOptional()
  @IsString()
  badgeId?: string;

  @ApiProperty({ description: '证件编号', required: false })
  @IsOptional()
  @IsString()
  badgeNo?: string;

  @ApiProperty({ description: '登记类型', enum: CheckInType })
  @IsNotEmpty()
  @IsEnum(CheckInType)
  checkInType: CheckInType;

  @ApiProperty({ description: '进馆人员姓名' })
  @IsNotEmpty()
  @IsString()
  personName: string;

  @ApiProperty({ description: '进馆人员手机号', required: false })
  @IsOptional()
  @IsString()
  personMobile?: string;

  @ApiProperty({ description: '身份证号', required: false })
  @IsOptional()
  @IsString()
  idCard?: string;

  @ApiProperty({ description: '公司名称', required: false })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '展位ID', required: false })
  @IsOptional()
  @IsString()
  boothId?: string;

  @ApiProperty({ description: '进馆地点', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '进馆设备', required: false })
  @IsOptional()
  @IsString()
  device?: string;

  @ApiProperty({ description: '体温(℃)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  temperature?: number;

  @ApiProperty({ description: '随身物品', required: false })
  @IsOptional()
  @IsString()
  belongings?: string;

  @ApiProperty({ description: '携带工具', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tools?: string[];

  @ApiProperty({ description: '核验请求ID', required: false })
  @IsOptional()
  @IsString()
  verifyRequestId?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateBoothInspectionDto {
  @ApiProperty({ description: '巡查类型', enum: BoothInspectionType })
  @IsNotEmpty()
  @IsEnum(BoothInspectionType)
  inspectionType: BoothInspectionType;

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

  @ApiProperty({ description: '巡查项目', type: 'object', required: false })
  @IsOptional()
  @IsArray()
  checkItems?: any[];

  @ApiProperty({ description: '发现问题', required: false })
  @IsOptional()
  @IsString()
  issues?: string;

  @ApiProperty({ description: '问题等级', required: false })
  @IsOptional()
  @IsString()
  issueLevel?: string;

  @ApiProperty({ description: '整改要求', required: false })
  @IsOptional()
  @IsString()
  rectificationRequirements?: string;

  @ApiProperty({ description: '整改时限', required: false })
  @IsOptional()
  @IsDateString()
  rectificationDeadline?: string;

  @ApiProperty({ description: '现场照片', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: '巡查结果', enum: InspectionStatus, required: false })
  @IsOptional()
  @IsEnum(InspectionStatus)
  status?: InspectionStatus;

  @ApiProperty({ description: '被巡查人签字', required: false })
  @IsOptional()
  @IsString()
  signature?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateComplaintDto {
  @ApiProperty({ description: '投诉类型', enum: ComplaintType })
  @IsNotEmpty()
  @IsEnum(ComplaintType)
  complaintType: ComplaintType;

  @ApiProperty({ description: '投诉来源', enum: ComplaintSource, required: false })
  @IsOptional()
  @IsEnum(ComplaintSource)
  source?: ComplaintSource;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '投诉人姓名' })
  @IsNotEmpty()
  @IsString()
  complainantName: string;

  @ApiProperty({ description: '投诉人手机号' })
  @IsNotEmpty()
  @IsString()
  complainantMobile: string;

  @ApiProperty({ description: '投诉人公司', required: false })
  @IsOptional()
  @IsString()
  complainantCompany?: string;

  @ApiProperty({ description: '投诉人身份', required: false })
  @IsOptional()
  @IsString()
  complainantIdentity?: string;

  @ApiProperty({ description: '被投诉展位ID', required: false })
  @IsOptional()
  @IsString()
  boothId?: string;

  @ApiProperty({ description: '被投诉展位编号', required: false })
  @IsOptional()
  @IsString()
  boothCode?: string;

  @ApiProperty({ description: '被投诉展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '被投诉方', required: false })
  @IsOptional()
  @IsString()
  respondent?: string;

  @ApiProperty({ description: '投诉地点', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '投诉内容' })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiProperty({ description: '投诉图片', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: '紧急程度', required: false })
  @IsOptional()
  @IsString()
  urgency?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class HandleComplaintDto {
  @ApiProperty({ description: '处理人', required: false })
  @IsOptional()
  @IsString()
  handler?: string;

  @ApiProperty({ description: '处理过程', required: false })
  @IsOptional()
  @IsString()
  process?: string;

  @ApiProperty({ description: '处理结果', required: false })
  @IsOptional()
  @IsString()
  result?: string;

  @ApiProperty({ description: '投诉状态', enum: ComplaintStatus, required: false })
  @IsOptional()
  @IsEnum(ComplaintStatus)
  status?: ComplaintStatus;
}

export class CompleteComplaintDto {
  @ApiProperty({ description: '处理结果' })
  @IsNotEmpty()
  @IsString()
  result: string;

  @ApiProperty({ description: '投诉人是否满意', required: false })
  @IsOptional()
  @IsBoolean()
  isSatisfied?: boolean;

  @ApiProperty({ description: '满意度评分(1-5)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  satisfactionScore?: number;

  @ApiProperty({ description: '反馈意见', required: false })
  @IsOptional()
  @IsString()
  feedback?: string;
}

export class RectifyInspectionDto {
  @ApiProperty({ description: '整改说明' })
  @IsNotEmpty()
  @IsString()
  rectificationRemark: string;

  @ApiProperty({ description: '整改后照片', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  rectificationImages?: string[];
}

export class ReviewInspectionDto {
  @ApiProperty({ description: '复核结果', enum: InspectionStatus })
  @IsNotEmpty()
  @IsEnum(InspectionStatus)
  status: InspectionStatus;

  @ApiProperty({ description: '复核意见', required: false })
  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class CreateOnsiteServiceDto {
  @ApiProperty({ description: '服务类型', enum: ServiceType })
  @IsNotEmpty()
  @IsEnum(ServiceType)
  serviceType: ServiceType;

  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '申请人姓名' })
  @IsNotEmpty()
  @IsString()
  applicantName: string;

  @ApiProperty({ description: '申请人手机号' })
  @IsNotEmpty()
  @IsString()
  applicantMobile: string;

  @ApiProperty({ description: '申请人公司', required: false })
  @IsOptional()
  @IsString()
  applicantCompany?: string;

  @ApiProperty({ description: '服务地点', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '服务内容描述' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: '预约时间', required: false })
  @IsOptional()
  @IsDateString()
  appointmentTime?: string;

  @ApiProperty({ description: '服务费用(元)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  fee?: number;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateOnsiteServiceDto {
  @ApiProperty({ description: '服务人员', required: false })
  @IsOptional()
  @IsString()
  staff?: string;

  @ApiProperty({ description: '服务状态', enum: ServiceStatus, required: false })
  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;

  @ApiProperty({ description: '服务结果', required: false })
  @IsOptional()
  @IsString()
  result?: string;

  @ApiProperty({ description: '服务费用(元)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  fee?: number;

  @ApiProperty({ description: '是否已收费', required: false })
  @IsOptional()
  @IsBoolean()
  isPaid?: boolean;

  @ApiProperty({ description: '申请人满意度(1-5)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  satisfactionScore?: number;

  @ApiProperty({ description: '申请人评价', required: false })
  @IsOptional()
  @IsString()
  evaluation?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryCheckInDto extends PaginationDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '登记类型', required: false })
  @IsOptional()
  @IsEnum(CheckInType)
  checkInType?: CheckInType;

  @ApiProperty({ description: '登记状态', required: false })
  @IsOptional()
  @IsEnum(CheckInStatus)
  status?: CheckInStatus;

  @ApiProperty({ description: '人员姓名', required: false })
  @IsOptional()
  @IsString()
  personName?: string;

  @ApiProperty({ description: '人员手机号', required: false })
  @IsOptional()
  @IsString()
  personMobile?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class QueryComplaintDto extends PaginationDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '投诉类型', required: false })
  @IsOptional()
  @IsEnum(ComplaintType)
  complaintType?: ComplaintType;

  @ApiProperty({ description: '投诉状态', required: false })
  @IsOptional()
  @IsEnum(ComplaintStatus)
  status?: ComplaintStatus;

  @ApiProperty({ description: '紧急程度', required: false })
  @IsOptional()
  @IsString()
  urgency?: string;

  @ApiProperty({ description: '处理人', required: false })
  @IsOptional()
  @IsString()
  handler?: string;
}

export class QueryInspectionDto extends PaginationDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展位ID', required: false })
  @IsOptional()
  @IsString()
  boothId?: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '巡查类型', required: false })
  @IsOptional()
  @IsEnum(BoothInspectionType)
  inspectionType?: BoothInspectionType;

  @ApiProperty({ description: '巡查结果', required: false })
  @IsOptional()
  @IsEnum(InspectionStatus)
  status?: InspectionStatus;
}
