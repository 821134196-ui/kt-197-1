import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ExhibitorService } from './exhibitor.service';
import {
  CreateExhibitorDto,
  UpdateExhibitorDto,
  QueryExhibitorDto,
  AuditExhibitorDto,
  AssignBoothDto,
  CreateCategoryDto,
  CreateContactDto,
} from './dto/exhibitor.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions, Public } from '../../common/decorators/roles.decorator';

@ApiTags('展商管理')
@Controller('exhibitors')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ExhibitorController {
  constructor(private readonly exhibitorService: ExhibitorService) {}

  @Post()
  @ApiOperation({ summary: '创建展商' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('exhibitor:create')
  async create(@Body() createDto: CreateExhibitorDto, @Request() req: any) {
    return this.exhibitorService.create(createDto, req.user.sub);
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: '展商自助注册' })
  async register(@Body() createDto: CreateExhibitorDto) {
    return this.exhibitorService.register(createDto);
  }

  @Get()
  @ApiOperation({ summary: '获取展商列表' })
  async findAll(@Query() query: QueryExhibitorDto) {
    return this.exhibitorService.findAll(query);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取展商统计数据' })
  async getStatistics() {
    return this.exhibitorService.getStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取展商详情' })
  @ApiParam({ name: 'id', description: '展商ID' })
  async findOne(@Param('id') id: string) {
    return this.exhibitorService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新展商信息' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('exhibitor:update')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateExhibitorDto,
    @Request() req: any,
  ) {
    return this.exhibitorService.update(id, updateDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除展商' })
  @Roles('admin')
  @Permissions('exhibitor:delete')
  async remove(@Param('id') id: string) {
    await this.exhibitorService.remove(id);
    return { success: true };
  }

  @Post(':id/audit')
  @ApiOperation({ summary: '审核展商' })
  @Roles('admin', 'sales_manager')
  @Permissions('exhibitor:audit')
  async audit(
    @Param('id') id: string,
    @Body() auditDto: AuditExhibitorDto,
    @Request() req: any,
  ) {
    return this.exhibitorService.audit(id, auditDto, req.user.sub);
  }

  @Post(':id/contacts')
  @ApiOperation({ summary: '添加联系人' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('exhibitor:update')
  async addContact(
    @Param('id') exhibitorId: string,
    @Body() contactDto: CreateContactDto,
    @Request() req: any,
  ) {
    return this.exhibitorService.addContact(exhibitorId, contactDto, req.user.sub);
  }

  @Patch('contacts/:contactId')
  @ApiOperation({ summary: '更新联系人' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('exhibitor:update')
  async updateContact(
    @Param('contactId') contactId: string,
    @Body() contactDto: Partial<CreateContactDto>,
    @Request() req: any,
  ) {
    return this.exhibitorService.updateContact(contactId, contactDto, req.user.sub);
  }

  @Delete('contacts/:contactId')
  @ApiOperation({ summary: '删除联系人' })
  @Roles('admin', 'sales_manager')
  async removeContact(@Param('contactId') contactId: string) {
    await this.exhibitorService.removeContact(contactId);
    return { success: true };
  }

  @Post(':id/assign-booth')
  @ApiOperation({ summary: '分配展位' })
  @Roles('admin', 'sales_manager')
  @Permissions('exhibitor:update')
  async assignBooth(
    @Param('id') exhibitorId: string,
    @Body() assignDto: AssignBoothDto,
    @Request() req: any,
  ) {
    const count = await this.exhibitorService.assignBooth(exhibitorId, assignDto, req.user.sub);
    return { success: true, assigned: count };
  }

  @Get(':id/history')
  @ApiOperation({ summary: '获取参展历史' })
  async getHistory(@Param('id') exhibitorId: string) {
    return this.exhibitorService.getHistory(exhibitorId);
  }

  @Get(':id/booths')
  @ApiOperation({ summary: '获取展商展位列表' })
  async getExhibitorBooths(
    @Param('id') exhibitorId: string,
    @Query('exhibitionId') exhibitionId?: string,
  ) {
    return this.exhibitorService.getExhibitorBooths(exhibitorId, exhibitionId);
  }

  @Post('categories')
  @ApiOperation({ summary: '创建参展品类' })
  @Roles('admin')
  async createCategory(@Body() createDto: CreateCategoryDto, @Request() req: any) {
    return this.exhibitorService.createCategory(createDto, req.user.sub);
  }

  @Get('categories/list')
  @ApiOperation({ summary: '获取分类列表' })
  async getCategories(@Query('parentId') parentId?: string) {
    return this.exhibitorService.getCategories(parentId);
  }

  @Get('categories/tree')
  @ApiOperation({ summary: '获取分类树' })
  async getTreeCategories() {
    return this.exhibitorService.getTreeCategories();
  }
}
