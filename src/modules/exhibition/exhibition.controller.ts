import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ExhibitionService } from './exhibition.service';
import { CreateExhibitionDto, UpdateExhibitionDto, QueryExhibitionDto } from './dto/exhibition.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions } from '../../common/decorators/roles.decorator';
import { ExhibitionStatus } from '../../common/enums/business.enum';

@ApiTags('展会管理')
@Controller('exhibitions')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ExhibitionController {
  constructor(private readonly exhibitionService: ExhibitionService) {}

  @Post()
  @ApiOperation({ summary: '创建展会' })
  @Roles('admin', 'sales_manager')
  @Permissions('exhibition:create')
  async create(@Body() createDto: CreateExhibitionDto, @Request() req: any) {
    return this.exhibitionService.create(createDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: '获取展会列表' })
  async findAll(@Query() query: QueryExhibitionDto) {
    return this.exhibitionService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取展会详情' })
  @ApiParam({ name: 'id', description: '展会ID' })
  async findOne(@Param('id') id: string) {
    return this.exhibitionService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新展会信息' })
  @Roles('admin', 'sales_manager')
  @Permissions('exhibition:update')
  async update(@Param('id') id: string, @Body() updateDto: UpdateExhibitionDto, @Request() req: any) {
    return this.exhibitionService.update(id, updateDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除展会' })
  @Roles('admin')
  @Permissions('exhibition:delete')
  async remove(@Param('id') id: string) {
    await this.exhibitionService.remove(id);
    return { success: true };
  }

  @Patch(':id/status/:status')
  @ApiOperation({ summary: '更新展会状态' })
  @Roles('admin', 'sales_manager')
  @Permissions('exhibition:update')
  async updateStatus(
    @Param('id') id: string,
    @Param('status') status: ExhibitionStatus,
    @Request() req: any,
  ) {
    return this.exhibitionService.updateStatus(id, status, req.user.sub);
  }

  @Get(':id/dashboard')
  @ApiOperation({ summary: '获取展会概览数据' })
  async getDashboard(@Param('id') id: string) {
    return this.exhibitionService.getDashboard(id);
  }

  @Post(':id/halls')
  @ApiOperation({ summary: '创建展馆' })
  @Roles('admin', 'exhibition_manager')
  @Permissions('hall:create')
  async createHall(
    @Param('id') exhibitionId: string,
    @Body() hallData: any,
    @Request() req: any,
  ) {
    return this.exhibitionService.createHall(exhibitionId, hallData, req.user.sub);
  }

  @Get(':id/halls')
  @ApiOperation({ summary: '获取展会展馆列表' })
  async getHalls(@Param('id') exhibitionId: string) {
    return this.exhibitionService.getHalls(exhibitionId);
  }

  @Post('halls/:hallId/zones')
  @ApiOperation({ summary: '创建展区' })
  @Roles('admin', 'exhibition_manager')
  @Permissions('zone:create')
  async createZone(
    @Param('hallId') hallId: string,
    @Body() zoneData: any,
    @Request() req: any,
  ) {
    return this.exhibitionService.createZone(hallId, zoneData, req.user.sub);
  }

  @Get('halls/:hallId/zones')
  @ApiOperation({ summary: '获取展馆展区列表' })
  async getZones(@Param('hallId') hallId: string) {
    return this.exhibitionService.getZones(hallId);
  }

  @Post('venues')
  @ApiOperation({ summary: '创建场馆' })
  @Roles('admin')
  async createVenue(@Body() venueData: any, @Request() req: any) {
    return this.exhibitionService.createVenue(venueData, req.user.sub);
  }

  @Get('venues/list')
  @ApiOperation({ summary: '获取场馆列表' })
  async getVenues() {
    return this.exhibitionService.getVenues();
  }
}
