import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ConstructionService } from './construction.service';
import {
  CreateConstructionApplicationDto,
  UpdateConstructionApplicationDto,
  QueryConstructionApplicationDto,
  ReviewDrawingDto,
  ReviewApplicationDto,
  CreateDepositDto,
  DepositPaymentDto,
  DepositRefundDto,
  CreateViolationDto,
  RectifyViolationDto,
  CreateInspectionDto,
  QueryDepositDto,
  QueryViolationDto,
} from './dto/construction.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions } from '../../common/decorators/roles.decorator';

@ApiTags('搭建报馆')
@Controller('construction')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ConstructionController {
  constructor(private readonly constructionService: ConstructionService) {}

  @Post('applications')
  @ApiOperation({ summary: '创建搭建申请' })
  @Roles('admin', 'construction_manager')
  @Permissions('construction:create')
  async createApplication(@Body() createDto: CreateConstructionApplicationDto, @Request() req: any) {
    return this.constructionService.createApplication(createDto, req.user.sub);
  }

  @Post('applications/:id/submit')
  @ApiOperation({ summary: '提交搭建申请' })
  @Roles('admin', 'construction_manager')
  @Permissions('construction:create')
  async submitApplication(@Param('id') id: string, @Request() req: any) {
    return this.constructionService.submitApplication(id, req.user.sub);
  }

  @Get('applications')
  @ApiOperation({ summary: '获取搭建申请列表' })
  async findAllApplications(@Query() query: QueryConstructionApplicationDto) {
    return this.constructionService.findAllApplications(query);
  }

  @Get('applications/:id')
  @ApiOperation({ summary: '获取搭建申请详情' })
  @ApiParam({ name: 'id', description: '申请ID' })
  async findOneApplication(@Param('id') id: string) {
    return this.constructionService.findOneApplication(id);
  }

  @Patch('applications/:id')
  @ApiOperation({ summary: '更新搭建申请' })
  @Roles('admin', 'construction_manager')
  @Permissions('construction:update')
  async updateApplication(
    @Param('id') id: string,
    @Body() updateDto: UpdateConstructionApplicationDto,
    @Request() req: any,
  ) {
    return this.constructionService.updateApplication(id, updateDto, req.user.sub);
  }

  @Post('applications/:id/review')
  @ApiOperation({ summary: '审核搭建申请' })
  @Roles('admin', 'construction_manager')
  @Permissions('construction:review')
  async reviewApplication(
    @Param('id') id: string,
    @Body() reviewDto: ReviewApplicationDto,
    @Request() req: any,
  ) {
    return this.constructionService.reviewApplication(id, reviewDto, req.user.sub);
  }

  @Post('drawings/:drawingId/review')
  @ApiOperation({ summary: '审核图纸' })
  @Roles('admin', 'construction_manager')
  @Permissions('construction:review')
  async reviewDrawing(
    @Param('drawingId') drawingId: string,
    @Body() reviewDto: ReviewDrawingDto,
    @Request() req: any,
  ) {
    return this.constructionService.reviewDrawing(drawingId, reviewDto, req.user.sub);
  }

  @Post('deposits')
  @ApiOperation({ summary: '创建押金记录' })
  @Roles('admin', 'finance', 'construction_manager')
  @Permissions('deposit:create')
  async createDeposit(@Body() createDto: CreateDepositDto, @Request() req: any) {
    return this.constructionService.createDeposit(createDto, req.user.sub);
  }

  @Post('deposits/:id/pay')
  @ApiOperation({ summary: '缴纳押金' })
  @Roles('admin', 'finance')
  @Permissions('deposit:update')
  async payDeposit(
    @Param('id') depositId: string,
    @Body() paymentDto: DepositPaymentDto,
    @Request() req: any,
  ) {
    return this.constructionService.payDeposit(depositId, paymentDto, req.user.sub);
  }

  @Post('deposits/:id/refund')
  @ApiOperation({ summary: '退还押金' })
  @Roles('admin', 'finance')
  @Permissions('deposit:update')
  async refundDeposit(
    @Param('id') depositId: string,
    @Body() refundDto: DepositRefundDto,
    @Request() req: any,
  ) {
    return this.constructionService.refundDeposit(depositId, refundDto, req.user.sub);
  }

  @Get('deposits')
  @ApiOperation({ summary: '获取押金列表' })
  async findAllDeposits(@Query() query: QueryDepositDto) {
    return this.constructionService.findAllDeposits(query);
  }

  @Post('violations')
  @ApiOperation({ summary: '创建违规记录' })
  @Roles('admin', 'onsite_manager', 'construction_manager')
  @Permissions('violation:create')
  async createViolation(@Body() createDto: CreateViolationDto, @Request() req: any) {
    return this.constructionService.createViolation(createDto, req.user.sub);
  }

  @Post('violations/:id/rectify')
  @ApiOperation({ summary: '提交整改' })
  @Roles('admin', 'onsite_manager', 'construction_manager')
  async rectifyViolation(
    @Param('id') violationId: string,
    @Body() rectifyDto: RectifyViolationDto,
    @Request() req: any,
  ) {
    return this.constructionService.rectifyViolation(violationId, rectifyDto, req.user.sub);
  }

  @Post('violations/:id/accept')
  @ApiOperation({ summary: '验收整改' })
  @Roles('admin', 'onsite_manager', 'construction_manager')
  @Permissions('violation:review')
  async acceptViolation(@Param('id') violationId: string, @Request() req: any) {
    return this.constructionService.acceptViolation(violationId, req.user.sub);
  }

  @Get('violations')
  @ApiOperation({ summary: '获取违规记录列表' })
  async findAllViolations(@Query() query: QueryViolationDto) {
    return this.constructionService.findAllViolations(query);
  }

  @Post('inspections')
  @ApiOperation({ summary: '创建检查记录' })
  @Roles('admin', 'onsite_manager', 'construction_manager')
  @Permissions('inspection:create')
  async createInspection(@Body() createDto: CreateInspectionDto, @Request() req: any) {
    return this.constructionService.createInspection(createDto, req.user.sub);
  }

  @Get('inspections')
  @ApiOperation({ summary: '获取检查记录列表' })
  async getInspections(
    @Query('exhibitionId') exhibitionId: string,
    @Query('exhibitorId') exhibitorId?: string,
  ) {
    return this.constructionService.getInspections(exhibitionId, exhibitorId);
  }

  @Get('statistics/:exhibitionId')
  @ApiOperation({ summary: '获取搭建统计数据' })
  async getApplicationStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.constructionService.getApplicationStatistics(exhibitionId);
  }
}
