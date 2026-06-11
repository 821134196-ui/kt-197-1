import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber, Min, IsArray, IsDateString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderStatus } from '../../../common/enums/business.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { BoothType } from '../../../common/enums/business.enum';

export class CreateOrderItemDto {
  @ApiProperty({ description: '展位ID' })
  @IsNotEmpty()
  @IsString()
  boothId: string;

  @ApiProperty({ description: '展位编号' })
  @IsNotEmpty()
  @IsString()
  boothCode: string;

  @ApiProperty({ description: '展位类型', enum: BoothType })
  @IsNotEmpty()
  @IsEnum(BoothType)
  boothType: BoothType;

  @ApiProperty({ description: '面积(平方米)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  area: number;

  @ApiProperty({ description: '单价(元/㎡)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiProperty({ description: '折扣率(0-1)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  discountRate?: number;

  @ApiProperty({ description: '优惠说明', required: false })
  @IsOptional()
  @IsString()
  discountNote?: string;

  @ApiProperty({ description: '展位配置', type: 'object', required: false })
  @IsOptional()
  configuration?: any;
}

export class CreateOrderDto {
  @ApiProperty({ description: '展会ID' })
  @IsNotEmpty()
  @IsString()
  exhibitionId: string;

  @ApiProperty({ description: '展商ID' })
  @IsNotEmpty()
  @IsString()
  exhibitorId: string;

  @ApiProperty({ description: '展商名称' })
  @IsNotEmpty()
  @IsString()
  exhibitorName: string;

  @ApiProperty({ description: '销售代表ID', required: false })
  @IsOptional()
  @IsString()
  salesRepId?: string;

  @ApiProperty({ description: '销售代表', required: false })
  @IsOptional()
  @IsString()
  salesRepName?: string;

  @ApiProperty({ description: '优惠码', required: false })
  @IsOptional()
  @IsString()
  discountCode?: string;

  @ApiProperty({ description: '签约日期', required: false })
  @IsOptional()
  @IsDateString()
  contractDate?: string;

  @ApiProperty({ description: '约定付款日期', required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ description: '订单来源', required: false })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiProperty({ description: '订单备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: '占位时长(分钟)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  holdDuration?: number;

  @ApiProperty({ description: '订单明细', type: [CreateOrderItemDto] })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}

export class UpdateOrderDto {
  @ApiProperty({ description: '订单状态', enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiProperty({ description: '销售代表ID', required: false })
  @IsOptional()
  @IsString()
  salesRepId?: string;

  @ApiProperty({ description: '约定付款日期', required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ description: '订单备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: '内部备注', required: false })
  @IsOptional()
  @IsString()
  internalRemark?: string;

  @ApiProperty({ description: '订单明细', type: [CreateOrderItemDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items?: CreateOrderItemDto[];
}

export class QueryOrderDto extends PaginationDto {
  @ApiProperty({ description: '展会ID', required: false })
  @IsOptional()
  @IsString()
  exhibitionId?: string;

  @ApiProperty({ description: '展商ID', required: false })
  @IsOptional()
  @IsString()
  exhibitorId?: string;

  @ApiProperty({ description: '订单状态', required: false })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiProperty({ description: '订单编号', required: false })
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiProperty({ description: '销售代表ID', required: false })
  @IsOptional()
  @IsString()
  salesRepId?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class OrderPaymentDto {
  @ApiProperty({ description: '付款金额(元)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ description: '付款方式' })
  @IsNotEmpty()
  @IsString()
  method: string;

  @ApiProperty({ description: '付款日期', required: false })
  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @ApiProperty({ description: '交易流水号', required: false })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: '付款凭证', type: [String], required: false })
  @IsOptional()
  @IsArray()
  vouchers?: string[];
}

export class CreateDiscountDto {
  @ApiProperty({ description: '优惠名称' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '优惠编码' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '优惠类型' })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ description: '优惠值' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  value: number;

  @ApiProperty({ description: '适用范围' })
  @IsNotEmpty()
  @IsString()
  scope: string;

  @ApiProperty({ description: '适用展会ID', required: false })
  @IsOptional()
  @IsString()
  exhibitionId?: string;

  @ApiProperty({ description: '最小面积(㎡)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minArea?: number;

  @ApiProperty({ description: '最大优惠金额', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDiscount?: number;

  @ApiProperty({ description: '生效日期', required: false })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty({ description: '失效日期', required: false })
  @IsOptional()
  @IsDateString()
  validTo?: string;

  @ApiProperty({ description: '使用次数限制', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  usageLimit?: number;

  @ApiProperty({ description: '优惠说明', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class ApplyDiscountDto {
  @ApiProperty({ description: '优惠编码' })
  @IsNotEmpty()
  @IsString()
  discountCode: string;

  @ApiProperty({ description: '展位ID列表' })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  boothIds: string[];
}
