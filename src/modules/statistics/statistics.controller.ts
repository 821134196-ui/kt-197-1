import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { StatisticsService } from './statistics.service';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions } from '../../common/decorators/roles.decorator';

@ApiTags('统计报表')
@Controller('statistics')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('dashboard/:exhibitionId')
  @ApiOperation({ summary: '获取展会仪表盘数据' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  async getDashboardData(@Param('exhibitionId') exhibitionId: string) {
    return this.statisticsService.getDashboardData(exhibitionId);
  }

  @Get('booth-sales/:exhibitionId')
  @ApiOperation({ summary: '展位销售进度统计' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @Roles('admin', 'sales_manager', 'exhibition_manager')
  async getBoothSalesStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.statisticsService.getBoothSalesStatistics(exhibitionId);
  }

  @Get('sales/:exhibitionId')
  @ApiOperation({ summary: '销售数据统计' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @Roles('admin', 'sales_manager', 'finance')
  async getSalesStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.statisticsService.getSalesStatistics(exhibitionId);
  }

  @Get('exhibitors/:exhibitionId')
  @ApiOperation({ summary: '展商来源统计' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @Roles('admin', 'sales_manager', 'exhibition_manager')
  async getExhibitorStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.statisticsService.getExhibitorStatistics(exhibitionId);
  }

  @Get('badges/:exhibitionId')
  @ApiOperation({ summary: '证件使用率统计' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @Roles('admin', 'badge_manager', 'onsite_manager')
  async getBadgeStatistics(@Param('exhibitionId') exhibitionId: string) {
    return this.statisticsService.getBadgeStatistics(exhibitionId);
  }

  @Get('comprehensive/:exhibitionId')
  @ApiOperation({ summary: '综合统计报表' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @Roles('admin', 'exhibition_manager')
  async getComprehensiveReport(@Param('exhibitionId') exhibitionId: string) {
    return this.statisticsService.getComprehensiveReport(exhibitionId);
  }

  @Get('export/:exhibitionId')
  @ApiOperation({ summary: '导出报表' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @ApiQuery({ name: 'type', required: false, description: '报表类型', enum: ['comprehensive', 'booth', 'sales', 'exhibitor', 'badge'] })
  @Roles('admin', 'finance')
  async exportReport(
    @Param('exhibitionId') exhibitionId: string,
    @Query('type') type: string = 'comprehensive',
  ) {
    return this.statisticsService.exportReport(exhibitionId, type);
  }

  @Get('revenue/:exhibitionId')
  @ApiOperation({ summary: '收入报表' })
  @ApiParam({ name: 'exhibitionId', description: '展会ID' })
  @Roles('admin', 'finance')
  async getRevenueReport(@Param('exhibitionId') exhibitionId: string) {
    const salesStats = await this.statisticsService.getSalesStatistics(exhibitionId);
    return {
      exhibitionId,
      summary: salesStats.summary,
      dailyRevenue: salesStats.daily,
      byStatus: salesStats.byStatus,
      paymentMethod: salesStats.payments?.byMethod || {},
    };
  }
}
