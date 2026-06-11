import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In, IsNull, Not } from 'typeorm';
import { Booth } from '../exhibition/entities/booth.entity';
import { Zone } from '../exhibition/entities/zone.entity';
import { Hall } from '../exhibition/entities/hall.entity';
import { Order } from '../sales/entities/order.entity';
import { OrderItem } from '../sales/entities/order-item.entity';
import { Payment } from '../sales/entities/payment.entity';
import { Exhibitor } from '../exhibitor/entities/exhibitor.entity';
import { Badge } from '../badge/entities/badge.entity';
import { BadgeVerifyLog } from '../badge/entities/badge-verify-log.entity';
import {
  BoothStatus,
  BoothType,
  OrderStatus,
  ExhibitorStatus,
  BadgeType,
  BadgeStatus,
} from '../../common/enums/business.enum';

@Injectable()
export class StatisticsService {
  private readonly logger = new Logger(StatisticsService.name);

  constructor(
    @InjectRepository(Booth) private boothRepository: Repository<Booth>,
    @InjectRepository(Zone) private zoneRepository: Repository<Zone>,
    @InjectRepository(Hall) private hallRepository: Repository<Hall>,
    @InjectRepository(Order) private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem) private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Payment) private paymentRepository: Repository<Payment>,
    @InjectRepository(Exhibitor) private exhibitorRepository: Repository<Exhibitor>,
    @InjectRepository(Badge) private badgeRepository: Repository<Badge>,
    @InjectRepository(BadgeVerifyLog) private verifyLogRepository: Repository<BadgeVerifyLog>,
  ) {}

  async getBoothSalesStatistics(exhibitionId: string): Promise<any> {
    const halls = await this.hallRepository.find({
      where: { exhibitionId },
      relations: ['zones'],
    });

    const zoneIds = halls.flatMap((h) => h.zones.map((z) => z.id));

    const booths = await this.boothRepository.find({
      where: { zoneId: In(zoneIds) },
      relations: ['zone'],
    });

    const totalBooths = booths.length;
    const totalArea = booths.reduce((sum, b) => sum + b.area, 0);

    const statusStats: Record<string, { count: number; area: number }> = {};
    const typeStats: Record<string, { count: number; area: number }> = {};
    const zoneStats: Record<string, {
      zoneName: string;
      totalBooths: number;
      soldBooths: number;
      totalArea: number;
      soldArea: number;
      revenue: number;
    }> = {};

    for (const booth of booths) {
      if (!statusStats[booth.status]) {
        statusStats[booth.status] = { count: 0, area: 0 };
      }
      statusStats[booth.status].count++;
      statusStats[booth.status].area += booth.area;

      if (!typeStats[booth.type]) {
        typeStats[booth.type] = { count: 0, area: 0 };
      }
      typeStats[booth.type].count++;
      typeStats[booth.type].area += booth.area;

      if (!zoneStats[booth.zoneId]) {
        zoneStats[booth.zoneId] = {
          zoneName: booth.zone?.name || '未知',
          totalBooths: 0,
          soldBooths: 0,
          totalArea: 0,
          soldArea: 0,
          revenue: 0,
        };
      }
      zoneStats[booth.zoneId].totalBooths++;
      zoneStats[booth.zoneId].totalArea += booth.area;

      if (booth.status === BoothStatus.SOLD) {
        zoneStats[booth.zoneId].soldBooths++;
        zoneStats[booth.zoneId].soldArea += booth.area;
        zoneStats[booth.zoneId].revenue += booth.actualPrice;
      }
    }

    const soldBooths = booths.filter((b) => b.status === BoothStatus.SOLD);
    const soldArea = soldBooths.reduce((sum, b) => sum + b.area, 0);
    const totalRevenue = soldBooths.reduce((sum, b) => sum + b.actualPrice, 0);

    return {
      summary: {
        totalBooths,
        totalArea,
        soldBooths: soldBooths.length,
        soldArea,
        boothSalesRate: totalBooths > 0 ? (soldBooths.length / totalBooths) * 100 : 0,
        areaSalesRate: totalArea > 0 ? (soldArea / totalArea) * 100 : 0,
        totalRevenue,
        avgPricePerSqm: soldArea > 0 ? totalRevenue / soldArea : 0,
        avgPricePerBooth: soldBooths.length > 0 ? totalRevenue / soldBooths.length : 0,
      },
      byStatus: statusStats,
      byType: typeStats,
      byZone: Object.values(zoneStats),
    };
  }

  async getSalesStatistics(exhibitionId: string): Promise<any> {
    const orders = await this.orderRepository.find({
      where: { exhibitionId },
      relations: ['items', 'payments'],
    });

    const totalOrders = orders.length;
    const totalOrderAmount = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalReceivable = orders.reduce((sum, o) => sum + o.receivableAmount, 0);
    const totalReceived = orders.reduce((sum, o) => sum + o.receivedAmount, 0);
    const totalDiscount = orders.reduce((sum, o) => sum + o.discountAmount, 0);

    const statusStats: Record<string, { count: number; amount: number }> = {};
    for (const order of orders) {
      if (!statusStats[order.status]) {
        statusStats[order.status] = { count: 0, amount: 0 };
      }
      statusStats[order.status].count++;
      statusStats[order.status].amount += order.receivableAmount;
    }

    const salesRepStats: Record<string, { count: number; amount: number }> = {};
    for (const order of orders) {
      const rep = order.salesRepName || '未分配';
      if (!salesRepStats[rep]) {
        salesRepStats[rep] = { count: 0, amount: 0 };
      }
      salesRepStats[rep].count++;
      salesRepStats[rep].amount += order.receivableAmount;
    }

    const dailyStats = await this.getDailySalesStats(exhibitionId);
    const paymentStats = await this.getPaymentStats(exhibitionId);

    return {
      summary: {
        totalOrders,
        totalOrderAmount,
        totalReceivable,
        totalReceived,
        totalDiscount,
        pendingAmount: totalReceivable - totalReceived,
        collectionRate: totalReceivable > 0 ? (totalReceived / totalReceivable) * 100 : 0,
      },
      byStatus: statusStats,
      bySalesRep: salesRepStats,
      daily: dailyStats,
      payments: paymentStats,
    };
  }

  private async getDailySalesStats(exhibitionId: string): Promise<any[]> {
    const orders = await this.orderRepository.find({
      where: { exhibitionId, status: Not(OrderStatus.CANCELLED) },
    });

    const dailyMap: Record<string, { count: number; amount: number }> = {};

    for (const order of orders) {
      const date = order.createdAt.toISOString().slice(0, 10);
      if (!dailyMap[date]) {
        dailyMap[date] = { count: 0, amount: 0 };
      }
      dailyMap[date].count++;
      dailyMap[date].amount += order.receivableAmount;
    }

    return Object.entries(dailyMap)
      .map(([date, stats]) => ({ date, ...stats }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30);
  }

  private async getPaymentStats(exhibitionId: string): Promise<any> {
    const payments = await this.paymentRepository.find({ where: { order: { exhibitionId } } as any });

    const byMethod: Record<string, { count: number; amount: number }> = {};
    const byStatus: Record<string, { count: number; amount: number }> = {};

    for (const payment of payments) {
      if (!byMethod[payment.method]) {
        byMethod[payment.method] = { count: 0, amount: 0 };
      }
      byMethod[payment.method].count++;
      byMethod[payment.method].amount += payment.amount;

      if (!byStatus[payment.status]) {
        byStatus[payment.status] = { count: 0, amount: 0 };
      }
      byStatus[payment.status].count++;
      byStatus[payment.status].amount += payment.amount;
    }

    return {
      total: payments.length,
      totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
      byMethod,
      byStatus,
    };
  }

  async getExhibitorStatistics(exhibitionId: string): Promise<any> {
    const exhibitors = await this.exhibitorRepository.find();

    const booths = await this.boothRepository.find({
      where: { zone: { hall: { exhibitionId } } as any, status: BoothStatus.SOLD },
      relations: ['zone', 'zone.hall'],
    });

    const exhibitorMap = new Map<string, { boothCount: number; area: number; revenue: number }>();

    for (const booth of booths) {
      if (!booth.exhibitorId) continue;
      if (!exhibitorMap.has(booth.exhibitorId)) {
        exhibitorMap.set(booth.exhibitorId, { boothCount: 0, area: 0, revenue: 0 });
      }
      const stats = exhibitorMap.get(booth.exhibitorId)!;
      stats.boothCount++;
      stats.area += booth.area;
      stats.revenue += booth.actualPrice;
    }

    const statusStats: Record<string, number> = {};
    for (const exhibitor of exhibitors) {
      statusStats[exhibitor.status] = (statusStats[exhibitor.status] || 0) + 1;
    }

    const provinceStats = await this.exhibitorRepository
      .createQueryBuilder('e')
      .select('e.province, COUNT(*) as count')
      .where('e.province IS NOT NULL')
      .groupBy('e.province')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    const sourceStats = await this.exhibitorRepository
      .createQueryBuilder('e')
      .select('e.sourceChannel, COUNT(*) as count')
      .where('e.sourceChannel IS NOT NULL')
      .groupBy('e.sourceChannel')
      .orderBy('count', 'DESC')
      .getRawMany();

    const categoryStats = await this.getExhibitorCategoryStats(exhibitors);

    const topExhibitors = Array.from(exhibitorMap.entries())
      .map(([exhibitorId, stats]) => {
        const exhibitor = exhibitors.find((e) => e.id === exhibitorId);
        return {
          exhibitorId,
          companyName: exhibitor?.companyName || '未知',
          ...stats,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    return {
      summary: {
        total: exhibitors.length,
        approved: statusStats[ExhibitorStatus.APPROVED] || 0,
        pending: statusStats[ExhibitorStatus.PENDING] || 0,
        rejected: statusStats[ExhibitorStatus.REJECTED] || 0,
        participating: exhibitorMap.size,
        totalRevenue: booths.reduce((sum, b) => sum + b.actualPrice, 0),
      },
      byStatus: statusStats,
      byProvince: provinceStats,
      bySource: sourceStats,
      byCategory: categoryStats,
      topExhibitors,
    };
  }

  private async getExhibitorCategoryStats(exhibitors: Exhibitor[]): Promise<any[]> {
    const categoryMap: Record<string, number> = {};

    for (const exhibitor of exhibitors) {
      if (exhibitor.categories && exhibitor.categories.length > 0) {
        for (const cat of exhibitor.categories) {
          categoryMap[cat] = (categoryMap[cat] || 0) + 1;
        }
      }
    }

    return Object.entries(categoryMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  async getBadgeStatistics(exhibitionId: string): Promise<any> {
    const badges = await this.badgeRepository.find({ where: { exhibitionId } });
    const verifyLogs = await this.verifyLogRepository.find({
      where: {
        badgeId: In(badges.map((b) => b.id)),
      },
    });

    const total = badges.length;
    const verified = badges.filter((b) => b.verifyCount > 0).length;

    const byType: Record<string, { total: number; verified: number; verifyRate: number }> = {};
    const byStatus: Record<string, number> = {};

    for (const badge of badges) {
      if (!byType[badge.type]) {
        byType[badge.type] = { total: 0, verified: 0, verifyRate: 0 };
      }
      byType[badge.type].total++;
      if (badge.verifyCount > 0) {
        byType[badge.type].verified++;
      }

      byStatus[badge.status] = (byStatus[badge.status] || 0) + 1;
    }

    for (const key in byType) {
      byType[key].verifyRate = byType[key].total > 0
        ? (byType[key].verified / byType[key].total) * 100
        : 0;
    }

    const hourlyStats = await this.getHourlyVerifyStats(verifyLogs);
    const dailyStats = await this.getDailyVerifyStats(verifyLogs);
    const byResultStats = await this.getVerifyResultStats(verifyLogs);

    return {
      summary: {
        total,
        active: byStatus[BadgeStatus.ACTIVE] || 0,
        used: byStatus[BadgeStatus.USED] || 0,
        verified,
        verifyRate: total > 0 ? (verified / total) * 100 : 0,
        totalVerifyCount: verifyLogs.length,
      },
      byType,
      byStatus,
      hourly: hourlyStats,
      daily: dailyStats,
      byResult: byResultStats,
    };
  }

  private async getHourlyVerifyStats(logs: BadgeVerifyLog[]): Promise<any[]> {
    const hourly: Record<number, number> = {};
    for (let i = 0; i < 24; i++) {
      hourly[i] = 0;
    }

    for (const log of logs) {
      const hour = log.verifiedAt.getHours();
      hourly[hour]++;
    }

    return Object.entries(hourly).map(([hour, count]) => ({
      hour: parseInt(hour),
      count,
    }));
  }

  private async getDailyVerifyStats(logs: BadgeVerifyLog[]): Promise<any[]> {
    const daily: Record<string, number> = {};

    for (const log of logs) {
      const date = log.verifiedAt.toISOString().slice(0, 10);
      daily[date] = (daily[date] || 0) + 1;
    }

    return Object.entries(daily)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private async getVerifyResultStats(logs: BadgeVerifyLog[]): Promise<any> {
    const byResult: Record<string, number> = {};

    for (const log of logs) {
      byResult[log.result] = (byResult[log.result] || 0) + 1;
    }

    const total = logs.length;
    const success = byResult['success'] || 0;

    return {
      total,
      success,
      fail: total - success,
      successRate: total > 0 ? (success / total) * 100 : 0,
      byResult,
    };
  }

  async getComprehensiveReport(exhibitionId: string): Promise<any> {
    const [boothSales, sales, exhibitors, badges] = await Promise.all([
      this.getBoothSalesStatistics(exhibitionId),
      this.getSalesStatistics(exhibitionId),
      this.getExhibitorStatistics(exhibitionId),
      this.getBadgeStatistics(exhibitionId),
    ]);

    return {
      exhibitionId,
      generatedAt: new Date().toISOString(),
      boothSales,
      sales,
      exhibitors,
      badges,
    };
  }

  async getDashboardData(exhibitionId: string): Promise<any> {
    const booths = await this.boothRepository.find({
      where: { zone: { hall: { exhibitionId } } as any },
    });

    const orders = await this.orderRepository.find({ where: { exhibitionId } });
    const exhibitors = await this.exhibitorRepository.find();
    const badges = await this.badgeRepository.find({ where: { exhibitionId } });

    const soldBooths = booths.filter((b) => b.status === BoothStatus.SOLD);
    const confirmedOrders = orders.filter((o) =>
      [OrderStatus.CONFIRMED, OrderStatus.PAID, OrderStatus.COMPLETED].includes(o.status as any),
    );
    const approvedExhibitors = exhibitors.filter((e) => e.status === ExhibitorStatus.APPROVED);
    const verifiedBadges = badges.filter((b) => b.verifyCount > 0);

    const today = new Date().toISOString().slice(0, 10);
    const todayVerify = await this.verifyLogRepository
      .createQueryBuilder('log')
      .where('DATE(log.verifiedAt) = :today', { today })
      .andWhere('log.badgeId IN (:...badgeIds)', { badgeIds: badges.map((b) => b.id) })
      .getCount();

    return {
      keyMetrics: [
        {
          label: '销售展位',
          value: soldBooths.length,
          total: booths.length,
          unit: '个',
          rate: booths.length > 0 ? (soldBooths.length / booths.length) * 100 : 0,
        },
        {
          label: '销售面积',
          value: soldBooths.reduce((sum, b) => sum + b.area, 0).toFixed(0),
          total: booths.reduce((sum, b) => sum + b.area, 0).toFixed(0),
          unit: '㎡',
          rate: booths.reduce((sum, b) => sum + b.area, 0) > 0
            ? (soldBooths.reduce((sum, b) => sum + b.area, 0) / booths.reduce((sum, b) => sum + b.area, 0)) * 100
            : 0,
        },
        {
          label: '确认订单',
          value: confirmedOrders.length,
          total: orders.length,
          unit: '单',
          rate: orders.length > 0 ? (confirmedOrders.length / orders.length) * 100 : 0,
        },
        {
          label: '销售金额',
          value: confirmedOrders.reduce((sum, o) => sum + o.receivableAmount, 0).toFixed(0),
          total: orders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(0),
          unit: '元',
          rate: orders.reduce((sum, o) => sum + o.totalAmount, 0) > 0
            ? (confirmedOrders.reduce((sum, o) => sum + o.receivableAmount, 0) / orders.reduce((sum, o) => sum + o.totalAmount, 0)) * 100
            : 0,
        },
        {
          label: '通过展商',
          value: approvedExhibitors.length,
          total: exhibitors.length,
          unit: '家',
          rate: exhibitors.length > 0 ? (approvedExhibitors.length / exhibitors.length) * 100 : 0,
        },
        {
          label: '证件核验',
          value: verifiedBadges.length,
          total: badges.length,
          unit: '张',
          rate: badges.length > 0 ? (verifiedBadges.length / badges.length) * 100 : 0,
        },
      ],
      todayVerify,
      boothSalesChart: await this.getBoothSalesChartData(exhibitionId),
      recentOrders: orders.slice(0, 5),
    };
  }

  private async getBoothSalesChartData(exhibitionId: string): Promise<any> {
    const halls = await this.hallRepository.find({ where: { exhibitionId }, relations: ['zones'] });
    const zoneIds = halls.flatMap((h) => h.zones.map((z) => z.id));

    const booths = await this.boothRepository.find({
      where: { zoneId: In(zoneIds) },
      relations: ['zone'],
    });

    const result: Array<{
      zone: string;
      available: number;
      reserved: number;
      sold: number;
      locked: number;
    }> = [];

    const zoneMap = new Map<string, any>();

    for (const booth of booths) {
      const zoneName = booth.zone?.name || '未知';
      if (!zoneMap.has(zoneName)) {
        zoneMap.set(zoneName, {
          zone: zoneName,
          available: 0,
          reserved: 0,
          sold: 0,
          locked: 0,
        });
      }
      const stats = zoneMap.get(zoneName);
      if (booth.status === BoothStatus.AVAILABLE) stats.available++;
      else if (booth.status === BoothStatus.RESERVED) stats.reserved++;
      else if (booth.status === BoothStatus.SOLD) stats.sold++;
      else if (booth.status === BoothStatus.LOCKED || booth.status === BoothStatus.HELD) stats.locked++;
    }

    return Array.from(zoneMap.values());
  }

  async exportReport(exhibitionId: string, type: string): Promise<any> {
    const data = await this.getComprehensiveReport(exhibitionId);

    return {
      filename: `${type}-report-${exhibitionId}-${Date.now()}.xlsx`,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      data,
    };
  }
}
