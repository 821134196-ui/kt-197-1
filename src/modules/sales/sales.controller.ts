import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { CreateDiscountDto, ApplyDiscountDto } from './dto/order.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions } from '../../common/decorators/roles.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('销售管理')
@Controller('sales')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post('discounts')
  @ApiOperation({ summary: '创建优惠策略' })
  @Roles('admin', 'sales_manager')
  @Permissions('discount:create')
  async createDiscount(@Body() createDto: CreateDiscountDto, @Request() req: any) {
    return this.salesService.createDiscount(createDto, req.user.sub);
  }

  @Get('discounts')
  @ApiOperation({ summary: '获取优惠策略列表' })
  async getDiscounts(@Query() query: PaginationDto & { exhibitionId?: string; enabled?: boolean }) {
    return this.salesService.getDiscounts(query);
  }

  @Get('discounts/:id')
  @ApiOperation({ summary: '获取优惠策略详情' })
  @ApiParam({ name: 'id', description: '优惠ID' })
  async getDiscount(@Param('id') id: string) {
    return this.salesService.getDiscount(id);
  }

  @Patch('discounts/:id')
  @ApiOperation({ summary: '更新优惠策略' })
  @Roles('admin', 'sales_manager')
  @Permissions('discount:update')
  async updateDiscount(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateDiscountDto>,
    @Request() req: any,
  ) {
    return this.salesService.updateDiscount(id, updateDto, req.user.sub);
  }

  @Post('discounts/:id/toggle')
  @ApiOperation({ summary: '启用/禁用优惠策略' })
  @Roles('admin', 'sales_manager')
  @Permissions('discount:update')
  async toggleDiscount(@Param('id') id: string, @Request() req: any) {
    return this.salesService.toggleDiscount(id, req.user.sub);
  }

  @Delete('discounts/:id')
  @ApiOperation({ summary: '删除优惠策略' })
  @Roles('admin')
  @Permissions('discount:delete')
  async deleteDiscount(@Param('id') id: string) {
    await this.salesService.deleteDiscount(id);
    return { success: true };
  }

  @Post('calculate-price')
  @ApiOperation({ summary: '计算优惠后价格' })
  @Roles('admin', 'sales_manager', 'sales')
  async calculatePrice(@Body() applyDto: ApplyDiscountDto) {
    return this.salesService.calculatePrice(applyDto);
  }

  @Get('statistics/:exhibitionId')
  @ApiOperation({ summary: '获取销售统计数据' })
  async getSalesStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.salesService.getSalesStatistics(exhibitionId);
  }
}
