import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { OrderService } from './order.service';
import {
  CreateOrderDto,
  UpdateOrderDto,
  QueryOrderDto,
  OrderPaymentDto,
} from './dto/order.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { Roles, Permissions, Idempotent } from '../../common/decorators/roles.decorator';
import { OrderStatus } from '../../common/enums/business.enum';

@ApiTags('订单管理')
@Controller('orders')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: '创建订单(含合同占位)' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('order:create')
  @Idempotent()
  async create(@Body() createDto: CreateOrderDto, @Request() req: any) {
    return this.orderService.create(createDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: '获取订单列表' })
  async findAll(@Query() query: QueryOrderDto) {
    return this.orderService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  @ApiParam({ name: 'id', description: '订单ID' })
  async findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新订单' })
  @Roles('admin', 'sales_manager', 'sales')
  @Permissions('order:update')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateOrderDto,
    @Request() req: any,
  ) {
    return this.orderService.update(id, updateDto, req.user.sub);
  }

  @Patch(':id/status/:status')
  @ApiOperation({ summary: '更新订单状态' })
  @Roles('admin', 'sales_manager')
  @Permissions('order:update')
  async updateStatus(
    @Param('id') id: string,
    @Param('status') status: OrderStatus,
    @Request() req: any,
  ) {
    return this.orderService.updateStatus(id, status, req.user.sub);
  }

  @Post(':id/payments')
  @ApiOperation({ summary: '添加付款记录' })
  @Roles('admin', 'finance', 'sales_manager')
  @Permissions('payment:create')
  @Idempotent()
  async addPayment(
    @Param('id') orderId: string,
    @Body() paymentDto: OrderPaymentDto,
    @Request() req: any,
  ) {
    return this.orderService.addPayment(orderId, paymentDto, req.user.sub);
  }

  @Post('payments/:paymentId/confirm')
  @ApiOperation({ summary: '确认付款到账' })
  @Roles('admin', 'finance')
  @Permissions('payment:confirm')
  async confirmPayment(
    @Param('paymentId') paymentId: string,
    @Request() req: any,
  ) {
    return this.orderService.confirmPayment(paymentId, req.user.sub);
  }

  @Post(':id/contract')
  @ApiOperation({ summary: '生成合同' })
  @Roles('admin', 'sales_manager')
  @Permissions('contract:create')
  async createContract(
    @Param('id') orderId: string,
    @Request() req: any,
  ) {
    return this.orderService.createContract(orderId, req.user.sub);
  }

  @Patch('contracts/:contractId/status/:status')
  @ApiOperation({ summary: '更新合同状态' })
  @Roles('admin', 'sales_manager')
  @Permissions('contract:update')
  async updateContractStatus(
    @Param('contractId') contractId: string,
    @Param('status') status: string,
    @Request() req: any,
  ) {
    return this.orderService.updateContractStatus(contractId, status, req.user.sub);
  }
}
