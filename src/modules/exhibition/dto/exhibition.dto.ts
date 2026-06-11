import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsDateString, IsOptional, IsArray, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ExhibitionStatus } from '../../../common/enums/business.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateExhibitionDto {
  @ApiProperty({ description: '展会名称' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '展会编号' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '展会主题', required: false })
  @IsOptional()
  @IsString()
  theme?: string;

  @ApiProperty({ description: '展会简介', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '开始日期' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '结束日期' })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: '布展开始日期', required: false })
  @IsOptional()
  @IsDateString()
  setupStartDate?: string;

  @ApiProperty({ description: '布展结束日期', required: false })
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

  @ApiProperty({ description: '主办单位', required: false })
  @IsOptional()
  @IsString()
  organizer?: string;

  @ApiProperty({ description: '承办单位', required: false })
  @IsOptional()
  @IsString()
  undertaker?: string;

  @ApiProperty({ description: '预计参展商数量', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  expectedExhibitors?: number;

  @ApiProperty({ description: '预计观众数量', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  expectedVisitors?: number;

  @ApiProperty({ description: '展会分类', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ description: '展会标签', type: [String], required: false })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiProperty({ description: '封面图片', required: false })
  @IsOptional()
  @IsString()
  coverImage?: string;
}

export class UpdateExhibitionDto extends CreateExhibitionDto {
  @ApiProperty({ description: '展会状态' })
  @IsOptional()
  @IsEnum(ExhibitionStatus)
  status?: ExhibitionStatus;
}

export class QueryExhibitionDto extends PaginationDto {
  @ApiProperty({ description: '展会名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '展会状态', required: false })
  @IsOptional()
  @IsEnum(ExhibitionStatus)
  status?: ExhibitionStatus;

  @ApiProperty({ description: '展会分类', required: false })
  @IsOptional()
  @IsString()
  category?: string;
}
