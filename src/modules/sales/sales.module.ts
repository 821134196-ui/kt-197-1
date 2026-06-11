import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesController } from './sales.controller';
import { OrderController } from './order.controller';
import { SalesService } from './sales.service';
import { OrderService } from './order.service';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Discount } from './entities/discount.entity';
import { Contract } from './entities/contract.entity';
import { Payment } from './entities/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Discount, Contract, Payment]),
  ],
  controllers: [SalesController, OrderController],
  providers: [SalesService, OrderService],
  exports: [SalesService, OrderService, TypeOrmModule],
})
export class SalesModule {}
