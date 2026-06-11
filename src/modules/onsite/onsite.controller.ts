import { Controller, Get, Post, Body, Patch, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { OnsiteService } from './onsite.service';
import {
  CreateCheckInRecordDto,
  CreateBoothInspectionDto,
  CreateComplaintDto,
  HandleComplaintDto,
  CompleteComplaintDto,
  RectifyInspectionDto,
  ReviewInspectionDto,
  CreateOnsiteServiceDto,
  UpdateOnsiteServiceDto,
  QueryCheckInDto,
  QueryComplaintDto,
  QueryInspectionDto,
} from './dto/onsite.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions, Public } from '../../common/decorators/roles.decorator';
import { InspectionStatus, ComplaintStatus } from '../../common/enums/business.enum';

@ApiTags('现场服务')
@Controller('onsite')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class OnsiteController {
  constructor(private readonly onsiteService: OnsiteService) {}

  @Post('check-in')
  @ApiOperation({ summary: '进馆登记(支持幂等)' })
  @Roles('admin', 'onsite_manager', 'onsite_staff')
  @Permissions('checkin:create')
  async createCheckInRecord(@Body() createDto: CreateCheckInRecordDto, @Request() req: any) {
    return this.onsiteService.createCheckInRecord(createDto, req.user.sub);
  }

  @Get('check-in')
  @ApiOperation({ summary: '获取进馆登记列表' })
  @Roles('admin', 'onsite_manager')
  async findCheckInRecords(@Query() query: QueryCheckInDto) {
    return this.onsiteService.findCheckInRecords(query);
  }

  @Get('check-in/statistics/:exhibitionId')
  @ApiOperation({ summary: '获取进馆统计数据' })
  async getCheckInStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.onsiteService.getCheckInStatistics(exhibitionId);
  }

  @Post('inspections')
  @ApiOperation({ summary: '创建展位巡查记录' })
  @Roles('admin', 'onsite_manager', 'onsite_staff')
  @Permissions('inspection:create')
  async createInspection(@Body() createDto: CreateBoothInspectionDto, @Request() req: any) {
    return this.onsiteService.createInspection(createDto, req.user.sub);
  }

  @Get('inspections')
  @ApiOperation({ summary: '获取巡查记录列表' })
  async findInspections(@Query() query: QueryInspectionDto) {
    return this.onsiteService.findInspections(query);
  }

  @Get('inspections/:id')
  @ApiOperation({ summary: '获取巡查记录详情' })
  async getInspection(@Param('id') id: string) {
    return this.onsiteService.getInspection(id);
  }

  @Post('inspections/:id/rectify')
  @ApiOperation({ summary: '提交巡查整改' })
  @Roles('admin', 'onsite_manager', 'onsite_staff')
  async rectifyInspection(
    @Param('id') id: string,
    @Body() rectifyDto: RectifyInspectionDto,
    @Request() req: any,
  ) {
    return this.onsiteService.rectifyInspection(id, rectifyDto, req.user.sub);
  }

  @Post('inspections/:id/review')
  @ApiOperation({ summary: '复核巡查整改' })
  @Roles('admin', 'onsite_manager')
  @Permissions('inspection:review')
  async reviewInspection(
    @Param('id') id: string,
    @Body() reviewDto: ReviewInspectionDto,
    @Request() req: any,
  ) {
    return this.onsiteService.reviewInspection(id, reviewDto, req.user.sub);
  }

  @Public()
  @Post('complaints')
  @ApiOperation({ summary: '提交投诉(支持匿名)' })
  async createComplaint(@Body() createDto: CreateComplaintDto, @Request() req: any) {
    return this.onsiteService.createComplaint(createDto, req.user?.sub);
  }

  @Get('complaints')
  @ApiOperation({ summary: '获取投诉列表' })
  @Roles('admin', 'onsite_manager', 'customer_service')
  async findComplaints(@Query() query: QueryComplaintDto) {
    return this.onsiteService.findComplaints(query);
  }

  @Get('complaints/:id')
  @ApiOperation({ summary: '获取投诉详情' })
  @Roles('admin', 'onsite_manager', 'customer_service')
  async getComplaint(@Param('id') id: string) {
    return this.onsiteService.getComplaint(id);
  }

  @Post('complaints/:id/handle')
  @ApiOperation({ summary: '处理投诉' })
  @Roles('admin', 'onsite_manager', 'customer_service')
  @Permissions('complaint:handle')
  async handleComplaint(
    @Param('id') id: string,
    @Body() handleDto: HandleComplaintDto,
    @Request() req: any,
  ) {
    return this.onsiteService.handleComplaint(id, handleDto, req.user.sub);
  }

  @Post('complaints/:id/complete')
  @ApiOperation({ summary: '完成投诉处理' })
  @Roles('admin', 'onsite_manager', 'customer_service')
  @Permissions('complaint:handle')
  async completeComplaint(
    @Param('id') id: string,
    @Body() completeDto: CompleteComplaintDto,
    @Request() req: any,
  ) {
    return this.onsiteService.completeComplaint(id, completeDto, req.user.sub);
  }

  @Post('services')
  @ApiOperation({ summary: '创建现场服务申请' })
  @Roles('admin', 'onsite_manager', 'onsite_staff')
  async createService(@Body() createDto: CreateOnsiteServiceDto, @Request() req: any) {
    return this.onsiteService.createService(createDto, req.user.sub);
  }

  @Patch('services/:id')
  @ApiOperation({ summary: '更新现场服务' })
  @Roles('admin', 'onsite_manager', 'onsite_staff')
  async updateService(
    @Param('id') id: string,
    @Body() updateDto: UpdateOnsiteServiceDto,
    @Request() req: any,
  ) {
    return this.onsiteService.updateService(id, updateDto, req.user.sub);
  }

  @Get('services')
  @ApiOperation({ summary: '获取现场服务列表' })
  async getServices(
    @Query('exhibitionId') exhibitionId: string,
    @Query('status') status?: string,
  ) {
    return this.onsiteService.getServices(exhibitionId, status);
  }

  @Get('statistics/:exhibitionId')
  @ApiOperation({ summary: '获取现场服务统计数据' })
  async getOnsiteStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.onsiteService.getOnsiteStatistics(exhibitionId);
  }
}
