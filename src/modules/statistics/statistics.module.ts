import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { Booth } from '../exhibition/entities/booth.entity';
import { Zone } from '../exhibition/entities/zone.entity';
import { Hall } from '../exhibition/entities/hall.entity';
import { Order } from '../sales/entities/order.entity';
import { OrderItem } from '../sales/entities/order-item.entity';
import { Payment } from '../sales/entities/payment.entity';
import { Exhibitor } from '../exhibitor/entities/exhibitor.entity';
import { Badge } from '../badge/entities/badge.entity';
import { BadgeVerifyLog } from '../badge/entities/badge-verify-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Booth,
      Zone,
      Hall,
      Order,
      OrderItem,
      Payment,
      Exhibitor,
      Badge,
      BadgeVerifyLog,
    ]),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService],
  exports: [StatisticsService],
})
export class StatisticsModule {}
