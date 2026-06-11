import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { BoothService } from './booth.service';
import {
  CreateBoothDto,
  UpdateBoothDto,
  QueryBoothDto,
  BatchCreateBoothDto,
  BoothLockDto,
  BatchUpdateBoothStatusDto,
} from './dto/booth.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions, Idempotent } from '../../common/decorators/roles.decorator';
import { BoothStatus } from '../../common/enums/business.enum';

@ApiTags('展位管理')
@Controller('booths')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class BoothController {
  constructor(private readonly boothService: BoothService) {}

  @Post()
  @ApiOperation({ summary: '创建单个展位' })
  @Roles('admin', 'exhibition_manager')
  @Permissions('booth:create')
  async create(@Body() createDto: CreateBoothDto, @Request() req: any) {
    return this.boothService.create(createDto, req.user.sub);
  }

  @Post('batch')
  @ApiOperation({ summary: '批量创建展位' })
  @Roles('admin', 'exhibition_manager')
  @Permissions('booth:create')
  async batchCreate(@Body() batchDto: BatchCreateBoothDto, @Request() req: any) {
    return this.boothService.batchCreate(batchDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: '获取展位列表' })
  async findAll(@Query() query: QueryBoothDto) {
    return this.boothService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取展位详情' })
  @ApiParam({ name: 'id', description: '展位ID' })
  async findOne(@Param('id') id: string) {
    return this.boothService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新展位信息' })
  @Roles('admin', 'exhibition_manager')
  @Permissions('booth:update')
  async update(@Param('id') id: string, @Body() updateDto: UpdateBoothDto, @Request() req: any) {
    return this.boothService.update(id, updateDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除展位' })
  @Roles('admin', 'exhibition_manager')
  @Permissions('booth:delete')
  async remove(@Param('id') id: string) {
    await this.boothService.remove(id);
    return { success: true };
  }

  @Patch(':id/status/:status')
  @ApiOperation({ summary: '更新展位状态' })
  @Roles('admin', 'sales_manager')
  @Permissions('booth:update')
  async updateStatus(
    @Param('id') id: string,
    @Param('status') status: BoothStatus,
    @Request() req: any,
  ) {
    return this.boothService.updateStatus(id, status, req.user.sub);
  }

  @Post('batch-status')
  @ApiOperation({ summary: '批量更新展位状态' })
  @Roles('admin', 'sales_manager')
  @Permissions('booth:update')
  async batchUpdateStatus(@Body() dto: BatchUpdateBoothStatusDto, @Request() req: any) {
    const count = await this.boothService.batchUpdateStatus(dto, req.user.sub);
    return { success: true, updated: count };
  }

  @Post('lock')
  @ApiOperation({ summary: '锁定展位(并发安全)' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('booth:lock')
  @Idempotent()
  async lockBooths(@Body() lockDto: BoothLockDto, @Request() req: any) {
    return this.boothService.lockBooths(lockDto, req.user.sub);
  }

  @Post('unlock')
  @ApiOperation({ summary: '解锁展位' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('booth:lock')
  async unlockBooths(@Body() body: { boothIds: string[] }, @Request() req: any) {
    const count = await this.boothService.unlockBooths(body.boothIds, req.user.sub);
    return { success: true, unlocked: count };
  }

  @Get(':id/lock-status')
  @ApiOperation({ summary: '获取展位锁定状态' })
  async getLockStatus(@Param('id') id: string) {
    return this.boothService.getLockStatus(id);
  }

  @Get('hall/:hallId/map')
  @ApiOperation({ summary: '获取展馆展位图' })
  async getBoothMap(@Param('hallId') hallId: string) {
    return this.boothService.getBoothMap(hallId);
  }

  @Get('hall/:hallId')
  @ApiOperation({ summary: '获取展馆所有展位' })
  async getBoothsByHall(@Param('hallId') hallId: string) {
    return this.boothService.getBoothsByHall(hallId);
  }

  @Get('zone/:zoneId/topology')
  @ApiOperation({ summary: '获取展区展位拓扑关系' })
  async getBoothsWithTopology(@Param('zoneId') zoneId: string) {
    return this.boothService.getBoothsWithTopology(zoneId);
  }

  @Post('hall/:hallId/map')
  @ApiOperation({ summary: '创建展位图' })
  @Roles('admin', 'exhibition_manager')
  async createBoothMap(
    @Param('hallId') hallId: string,
    @Body() mapData: any,
    @Request() req: any,
  ) {
    return this.boothService.createBoothMap(hallId, mapData, req.user.sub);
  }

  @Post('map/:mapId/publish')
  @ApiOperation({ summary: '发布展位图' })
  @Roles('admin', 'exhibition_manager')
  async publishBoothMap(@Param('mapId') mapId: string, @Request() req: any) {
    return this.boothService.publishBoothMap(mapId, req.user.sub);
  }
}
