import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber, Min, IsArray, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { BoothStatus, BoothType } from '../../../common/enums/business.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { BoothPosition, BoothTopology } from '../entities/booth.entity';

export class CreateBoothDto {
  @ApiProperty({ description: '展位编号' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '展位名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '展位类型', enum: BoothType, default: BoothType.STANDARD })
  @IsOptional()
  @IsEnum(BoothType)
  type?: BoothType;

  @ApiProperty({ description: '面积(平方米)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  area: number;

  @ApiProperty({ description: '长度(米)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  length?: number;

  @ApiProperty({ description: '宽度(米)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  width?: number;

  @ApiProperty({ description: '标准单价(元)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  standardPrice?: number;

  @ApiProperty({ description: '折扣率(0-1)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  discountRate?: number;

  @ApiProperty({ description: '展位位置信息', type: 'object' })
  @IsNotEmpty()
  @IsObject()
  position: BoothPosition;

  @ApiProperty({ description: '展位拓扑关系', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  topology?: BoothTopology;

  @ApiProperty({ description: '开口方向', required: false })
  @IsOptional()
  @IsString()
  openingDirection?: string;

  @ApiProperty({ description: '开口数', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  openings?: number;

  @ApiProperty({ description: '是否角位', required: false })
  @IsOptional()
  isCorner?: boolean;

  @ApiProperty({ description: '是否岛位', required: false })
  @IsOptional()
  isIsland?: boolean;

  @ApiProperty({ description: '展位配置', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  configuration?: any;

  @ApiProperty({ description: '展区ID' })
  @IsNotEmpty()
  @IsString()
  zoneId: string;

  @ApiProperty({ description: '展位图ID', required: false })
  @IsOptional()
  @IsString()
  boothMapId?: string;
}

export class UpdateBoothDto extends CreateBoothDto {
  @ApiProperty({ description: '展位状态', enum: BoothStatus })
  @IsOptional()
  @IsEnum(BoothStatus)
  status?: BoothStatus;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryBoothDto extends PaginationDto {
  @ApiProperty({ description: '展区ID' })
  @IsNotEmpty()
  @IsString()
  zoneId: string;

  @ApiProperty({ description: '展位状态', required: false })
  @IsOptional()
  @IsEnum(BoothStatus)
  status?: BoothStatus;

  @ApiProperty({ description: '展位类型', required: false })
  @IsOptional()
  @IsEnum(BoothType)
  type?: BoothType;

  @ApiProperty({ description: '最小面积', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minArea?: number;

  @ApiProperty({ description: '最大面积', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxArea?: number;
}

export class BatchCreateBoothDto {
  @ApiProperty({ description: '展区ID' })
  @IsNotEmpty()
  @IsString()
  zoneId: string;

  @ApiProperty({ description: '展位类型', enum: BoothType })
  @IsNotEmpty()
  @IsEnum(BoothType)
  type: BoothType;

  @ApiProperty({ description: '展位前缀' })
  @IsNotEmpty()
  @IsString()
  prefix: string;

  @ApiProperty({ description: '起始编号' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  startNumber: number;

  @ApiProperty({ description: '数量' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  count: number;

  @ApiProperty({ description: '面积' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  area: number;

  @ApiProperty({ description: '标准单价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  standardPrice?: number;

  @ApiProperty({ description: '起始X坐标' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  startX?: number;

  @ApiProperty({ description: '起始Y坐标' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  startY?: number;

  @ApiProperty({ description: '展位宽度(像素)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  cellWidth?: number;

  @ApiProperty({ description: '展位高度(像素)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  cellHeight?: number;

  @ApiProperty({ description: '每行数量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  perRow?: number;

  @ApiProperty({ description: '间距(像素)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  gap?: number;
}

export class BoothLockDto {
  @ApiProperty({ description: '展位ID列表' })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  boothIds: string[];

  @ApiProperty({ description: '锁定时长(毫秒)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  duration?: number;
}

export class BatchUpdateBoothStatusDto {
  @ApiProperty({ description: '展位ID列表' })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  boothIds: string[];

  @ApiProperty({ description: '目标状态', enum: BoothStatus })
  @IsNotEmpty()
  @IsEnum(BoothStatus)
  status: BoothStatus;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
