import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like, Between, FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Discount, DiscountType, DiscountScope } from './entities/discount.entity';
import { Payment, PaymentMethod, PaymentStatus } from './entities/payment.entity';
import { Contract } from './entities/contract.entity';
import {
  CreateOrderDto,
  UpdateOrderDto,
  QueryOrderDto,
  OrderPaymentDto,
  CreateDiscountDto,
  ApplyDiscountDto,
} from './dto/order.dto';
import { createPaginatedResponse, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { OrderStatus, BoothStatus } from '../../common/enums/business.enum';
import { BoothLockService } from '../../common/services/booth-lock.service';
import { Booth } from '../exhibition/entities/booth.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order) private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem) private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Payment) private paymentRepository: Repository<Payment>,
    @InjectRepository(Contract) private contractRepository: Repository<Contract>,
    @InjectRepository(Discount) private discountRepository: Repository<Discount>,
    @InjectRepository(Booth) private boothRepository: Repository<Booth>,
    private boothLockService: BoothLockService,
  ) {}

  private generateOrderNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `ORD${date}${random}`;
  }

  private generatePaymentNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `PAY${date}${random}`;
  }

  private generateContractNo(): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `CTR${date}${random}`;
  }

  async create(createDto: CreateOrderDto, userId: string): Promise<Order> {
    const boothIds = createDto.items.map((item) => item.boothId);
    const booths = await this.boothRepository.find({ where: { id: In(boothIds) } });

    if (booths.length !== boothIds.length) {
      throw new NotFoundException('部分展位不存在');
    }

    for (const booth of booths) {
      if (booth.status !== BoothStatus.AVAILABLE && booth.status !== BoothStatus.LOCKED) {
        throw new BadRequestException(`展位 ${booth.code} 状态不可售`);
      }

      const lockStatus = await this.boothLockService.getLockStatus(booth.id);
      if (lockStatus && lockStatus.userId !== userId) {
        throw new ConflictException(`展位 ${booth.code} 已被其他销售人员锁定`);
      }
    }

    let discountAmount = 0;
    let discount: Discount | null = null;
    if (createDto.discountCode) {
      discount = await this.validateDiscount(createDto.discountCode, createDto.exhibitionId, createDto.items);
      if (discount) {
        for (const item of createDto.items) {
          const discountResult = this.calculateDiscount(discount, item);
          discountAmount += discountResult;
        }
      }
    }

    let totalAmount = 0;
    let receivableAmount = 0;
    const orderItems: OrderItem[] = [];

    for (const item of createDto.items) {
      const booth = booths.find((b) => b.id === item.boothId)!;
      const standardAmount = item.area * item.unitPrice;
      const itemDiscountRate = item.discountRate || 1;
      const itemDiscountAmount = standardAmount * (1 - itemDiscountRate);
      const actualAmount = standardAmount - itemDiscountAmount;

      totalAmount += standardAmount;
      receivableAmount += actualAmount;

      const orderItem = this.orderItemRepository.create({
        ...item,
        standardAmount,
        discountRate: itemDiscountRate,
        discountAmount: itemDiscountAmount,
        actualAmount,
        configuration: item.configuration || booth.configuration,
      }) as OrderItem;

      orderItems.push(orderItem);
    }

    if (discount) {
      receivableAmount -= discountAmount;
      discount.usedCount += 1;
      await this.discountRepository.save(discount);
    }

    const order = this.orderRepository.create({
      ...createDto,
      orderNo: this.generateOrderNo(),
      status: OrderStatus.PENDING,
      totalAmount,
      discountAmount,
      receivableAmount,
      receivedAmount: 0,
      items: orderItems,
      createdBy: userId,
    }) as Order;

    if (createDto.holdDuration) {
      order.holdExpiresAt = new Date(Date.now() + createDto.holdDuration * 60 * 1000);
    } else {
      order.holdExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    }

    const savedOrder = await this.orderRepository.save(order);

    for (const item of orderItems) {
      item.orderId = savedOrder.id;
      await this.boothLockService.confirmLock(item.boothId, savedOrder.id);

      await this.boothRepository.update(item.boothId, {
        status: BoothStatus.HELD,
        orderId: savedOrder.id,
        exhibitorId: createDto.exhibitorId,
        lockedBy: userId,
        lockedUntil: order.holdExpiresAt,
      });
    }

    return this.orderRepository.findOne({
      where: { id: savedOrder.id } as any,
      relations: ['items', 'payments'],
    });
  }

  async findAll(query: QueryOrderDto): Promise<PaginatedResponseDto<Order>> {
    const where: FindOptionsWhere<Order> = {};

    if (query.exhibitionId) {
      where.exhibitionId = query.exhibitionId;
    }
    if (query.exhibitorId) {
      where.exhibitorId = query.exhibitorId;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.orderNo) {
      where.orderNo = Like(`%${query.orderNo}%`);
    }
    if (query.salesRepId) {
      where.salesRepId = query.salesRepId;
    }

    const [list, total] = await this.orderRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      relations: ['items'],
      order: { createdAt: 'DESC' } as any,
    });

    return createPaginatedResponse(list, total, query.page, query.pageSize);
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id } as any,
      relations: ['items', 'payments'],
    });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    return order;
  }

  async update(id: string, updateDto: UpdateOrderDto, userId: string): Promise<Order> {
    const order = await this.findOne(id);

    if (order.status === OrderStatus.CONFIRMED || order.status === OrderStatus.PAID || order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('订单已确认，不能修改');
    }

    if (updateDto.items) {
      const boothIds = updateDto.items.map((item) => item.boothId);
      const booths = await this.boothRepository.find({ where: { id: In(boothIds) } });

      await this.orderItemRepository.delete({ orderId: id });

      let totalAmount = 0;
      let receivableAmount = 0;
      const orderItems: OrderItem[] = [];

      for (const item of updateDto.items) {
        const booth = booths.find((b) => b.id === item.boothId)!;
        const standardAmount = item.area * item.unitPrice;
        const itemDiscountRate = item.discountRate || 1;
        const itemDiscountAmount = standardAmount * (1 - itemDiscountRate);
        const actualAmount = standardAmount - itemDiscountAmount;

        totalAmount += standardAmount;
        receivableAmount += actualAmount;

        const orderItem = this.orderItemRepository.create({
        ...item,
        orderId: id,
        standardAmount,
        discountRate: itemDiscountRate,
        discountAmount: itemDiscountAmount,
        actualAmount,
        configuration: item.configuration || booth.configuration,
      }) as OrderItem;

        orderItems.push(orderItem);
      }

      await this.orderItemRepository.save(orderItems);
      order.items = orderItems;
      order.totalAmount = totalAmount;
      order.receivableAmount = receivableAmount - order.discountAmount;
    }

    Object.assign(order, updateDto, { updatedBy: userId });
    return this.orderRepository.save(order);
  }

  async updateStatus(id: string, status: OrderStatus, userId: string): Promise<Order> {
    const order = await this.findOne(id);

    if (status === OrderStatus.CONFIRMED && order.status === OrderStatus.PENDING) {
      for (const item of order.items) {
        await this.boothRepository.update(item.boothId, {
          status: BoothStatus.SOLD,
          orderId: order.id,
          exhibitorId: order.exhibitorId,
          actualPrice: item.actualAmount,
        });
        await this.boothLockService.unlock(item.boothId, userId);
      }
    }

    if (status === OrderStatus.CANCELLED) {
      for (const item of order.items) {
        await this.boothRepository.update(item.boothId, {
          status: BoothStatus.AVAILABLE,
          orderId: null,
          exhibitorId: null,
          lockedBy: null,
          lockedUntil: null,
        });
        await this.boothLockService.unlock(item.boothId, userId);
      }
    }

    order.status = status;
    order.updatedBy = userId;
    return this.orderRepository.save(order);
  }

  async addPayment(orderId: string, paymentDto: OrderPaymentDto, userId: string): Promise<Payment> {
    const order = await this.findOne(orderId);

    const payment = this.paymentRepository.create({
      ...paymentDto,
      paymentNo: this.generatePaymentNo(),
      orderId,
      exhibitorId: order.exhibitorId,
      method: paymentDto.method as PaymentMethod,
      status: PaymentStatus.PENDING,
      createdBy: userId,
    }) as Payment;

    const savedPayment = await this.paymentRepository.save(payment);

    if (paymentDto.method === PaymentMethod.BANK_TRANSFER) {
      order.receivedAmount += payment.amount;
      if (order.receivedAmount >= order.receivableAmount) {
        order.status = OrderStatus.PAID;
      } else if (order.receivedAmount > 0) {
        order.status = OrderStatus.CONFIRMED;
      }
      order.updatedBy = userId;
      await this.orderRepository.save(order);
    }

    return savedPayment;
  }

  async confirmPayment(paymentId: string, userId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({ where: { id: paymentId } as any });
    if (!payment) {
      throw new NotFoundException('付款记录不存在');
    }

    const order = await this.findOne(payment.orderId);

    payment.status = PaymentStatus.CONFIRMED;
    payment.confirmedBy = userId;
    payment.confirmedAt = new Date();
    payment.updatedBy = userId;

    if (payment.method !== PaymentMethod.BANK_TRANSFER) {
      order.receivedAmount += payment.amount;
      if (order.receivedAmount >= order.receivableAmount) {
        order.status = OrderStatus.PAID;
      } else if (order.receivedAmount > 0) {
        order.status = OrderStatus.CONFIRMED;
      }
      await this.orderRepository.save(order);
    }

    return this.paymentRepository.save(payment);
  }

  async createContract(orderId: string, userId: string): Promise<Contract> {
    const order = await this.findOne(orderId);

    const existing = await this.contractRepository.findOne({ where: { orderId } as any });
    if (existing) {
      return existing;
    }

    const contract = this.contractRepository.create({
      contractNo: this.generateContractNo(),
      orderId,
      exhibitorId: order.exhibitorId,
      exhibitionId: order.exhibitionId,
      amount: order.receivableAmount,
      status: 'draft',
      createdBy: userId,
    }) as Contract;

    const savedContract = await this.contractRepository.save(contract);
    order.contractId = savedContract.id;
    order.updatedBy = userId;
    await this.orderRepository.save(order);

    return savedContract;
  }

  async updateContractStatus(contractId: string, status: string, userId: string): Promise<Contract> {
    const contract = await this.contractRepository.findOne({ where: { id: contractId } as any });
    if (!contract) {
      throw new NotFoundException('合同不存在');
    }

    contract.status = status as any;
    contract.updatedBy = userId;

    if (status === 'signed') {
      contract.effectiveDate = new Date().toISOString().slice(0, 10);
    }

    return this.contractRepository.save(contract);
  }

  private async validateDiscount(code: string, exhibitionId: string, items: any[]): Promise<Discount | null> {
    const discount = await this.discountRepository.findOne({ where: { code, enabled: true } as any });
    if (!discount) {
      throw new BadRequestException('优惠码无效或已失效');
    }

    const now = new Date().toISOString().slice(0, 10);
    if (discount.validFrom && now < discount.validFrom) {
      throw new BadRequestException('优惠码尚未生效');
    }
    if (discount.validTo && now > discount.validTo) {
      throw new BadRequestException('优惠码已过期');
    }
    if (discount.usageLimit > 0 && discount.usedCount >= discount.usageLimit) {
      throw new BadRequestException('优惠码已达使用上限');
    }
    if (discount.scope === DiscountScope.EXHIBITION && discount.exhibitionId !== exhibitionId) {
      throw new BadRequestException('优惠码不适用于当前展会');
    }

    const totalArea = items.reduce((sum, item) => sum + item.area, 0);
    if (discount.minArea > 0 && totalArea < discount.minArea) {
      throw new BadRequestException(`优惠码要求最小面积 ${discount.minArea} ㎡`);
    }

    return discount;
  }

  private calculateDiscount(discount: Discount, item: any): number {
    const standardAmount = item.area * item.unitPrice;
    let discountAmount = 0;

    switch (discount.type) {
      case DiscountType.PERCENTAGE:
        discountAmount = standardAmount * (1 - discount.value / 100);
        break;
      case DiscountType.FIXED:
        discountAmount = discount.value;
        break;
      case DiscountType.FLOOR:
        const floorUnit = Math.floor(standardAmount / discount.value);
        discountAmount = floorUnit * 100;
        break;
    }

    if (discount.maxDiscount && discountAmount > discount.maxDiscount) {
      discountAmount = discount.maxDiscount;
    }

    return discountAmount;
  }
}
