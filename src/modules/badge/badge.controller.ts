import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards, Headers, Ip } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiHeader } from '@nestjs/swagger';
import { BadgeService } from './badge.service';
import {
  CreateBadgeDto,
  BatchCreateBadgeDto,
  UpdateBadgeDto,
  QueryBadgeDto,
  VerifyBadgeDto,
  VerifyBadgeByNoDto,
  UpdateBadgeTypeConfigDto,
  BatchPrintDto,
} from './dto/badge.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions, Idempotent, Public } from '../../common/decorators/roles.decorator';
import { BadgeType, BadgeStatus } from '../../common/enums/business.enum';

@ApiTags('证件管理')
@Controller('badges')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class BadgeController {
  constructor(private readonly badgeService: BadgeService) {}

  @Post()
  @ApiOperation({ summary: '创建单个证件' })
  @Roles('admin', 'badge_manager')
  @Permissions('badge:create')
  async create(@Body() createDto: CreateBadgeDto, @Request() req: any) {
    return this.badgeService.create(createDto, req.user.sub);
  }

  @Post('batch')
  @ApiOperation({ summary: '批量生成证件(幂等)' })
  @ApiHeader({ name: 'x-idempotency-key', description: '幂等键', required: false })
  @Roles('admin', 'badge_manager')
  @Permissions('badge:create')
  @Idempotent()
  async batchCreate(@Body() batchDto: BatchCreateBadgeDto, @Request() req: any) {
    return this.badgeService.batchCreate(batchDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: '获取证件列表' })
  async findAll(@Query() query: QueryBadgeDto) {
    return this.badgeService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取证件详情' })
  @ApiParam({ name: 'id', description: '证件ID' })
  async findOne(@Param('id') id: string) {
    return this.badgeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新证件信息' })
  @Roles('admin', 'badge_manager')
  @Permissions('badge:update')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateBadgeDto,
    @Request() req: any,
  ) {
    return this.badgeService.update(id, updateDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除证件' })
  @Roles('admin')
  @Permissions('badge:delete')
  async remove(@Param('id') id: string) {
    await this.badgeService.remove(id);
    return { success: true };
  }

  @Public()
  @Post('verify')
  @ApiOperation({ summary: '二维码核验证件(支持幂等)' })
  @ApiHeader({ name: 'x-request-id', description: '请求ID用于幂等', required: false })
  async verify(
    @Body() verifyDto: VerifyBadgeDto,
    @Request() req: any,
    @Ip() ip: string,
  ) {
    return this.badgeService.verify(verifyDto, req.user?.sub);
  }

  @Public()
  @Post('verify-by-no')
  @ApiOperation({ summary: '证件编号核验(支持幂等)' })
  async verifyByNo(
    @Body() verifyDto: VerifyBadgeByNoDto,
    @Request() req: any,
  ) {
    return this.badgeService.verifyByNo(verifyDto, req.user?.sub);
  }

  @Get('types/configs')
  @ApiOperation({ summary: '获取证件类型配置' })
  async getTypeConfigs() {
    return this.badgeService.getTypeConfigs();
  }

  @Patch('types/:type')
  @ApiOperation({ summary: '更新证件类型配置' })
  @Roles('admin')
  async updateTypeConfig(
    @Param('type') type: BadgeType,
    @Body() updateDto: UpdateBadgeTypeConfigDto,
    @Request() req: any,
  ) {
    return this.badgeService.updateTypeConfig(type, updateDto, req.user.sub);
  }

  @Get('batches/list')
  @ApiOperation({ summary: '获取批次列表' })
  async getBatches(@Query('exhibitionId') exhibitionId?: string) {
    return this.badgeService.getBatches(exhibitionId);
  }

  @Get('batches/:batchId/badges')
  @ApiOperation({ summary: '获取批次证件列表' })
  async getBatchBadges(@Param('batchId') batchId: string) {
    return this.badgeService.getBatchBadges(batchId);
  }

  @Post('batch-print')
  @ApiOperation({ summary: '批量打印证件' })
  @Roles('admin', 'badge_manager')
  @Permissions('badge:print')
  async batchPrint(@Body() printDto: BatchPrintDto, @Request() req: any) {
    return this.badgeService.batchPrint(printDto, req.user.sub);
  }

  @Get(':id/verify-logs')
  @ApiOperation({ summary: '获取证件核验记录' })
  async getVerifyLogs(@Param('id') badgeId: string) {
    return this.badgeService.getVerifyLogs(badgeId);
  }

  @Get('statistics/:exhibitionId')
  @ApiOperation({ summary: '获取证件统计数据' })
  async getStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.badgeService.getStatistics(exhibitionId);
  }
}
