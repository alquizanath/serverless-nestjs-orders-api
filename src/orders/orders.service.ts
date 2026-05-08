import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './types/order.type';

@Injectable()
export class OrdersService {
  private readonly ordersById = new Map<string, Order>();

  create(customerId: string, createOrderDto: CreateOrderDto): Order {
    const timestamp = new Date().toISOString();

    const order: Order = {
      id: randomUUID(),
      customerId,
      itemName: createOrderDto.itemName.trim(),
      quantity: createOrderDto.quantity,
      status: 'pending',
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.ordersById.set(order.id, order);

    return order;
  }

  findAllForCustomer(customerId: string): Order[] {
    return Array.from(this.ordersById.values()).filter(
      (order) => order.customerId === customerId,
    );
  }

  findOneForCustomer(customerId: string, orderId: string): Order {
    const order = this.ordersById.get(orderId);

    if (!order || order.customerId !== customerId) {
      throw new NotFoundException('Order not found.');
    }

    return order;
  }

  updateForCustomer(
    customerId: string,
    orderId: string,
    updateOrderDto: UpdateOrderDto,
  ): Order {
    const order = this.findOneForCustomer(customerId, orderId);

    const updatedOrder: Order = {
      ...order,
      itemName: updateOrderDto.itemName?.trim() ?? order.itemName,
      quantity: updateOrderDto.quantity ?? order.quantity,
      updatedAt: new Date().toISOString(),
    };

    this.ordersById.set(orderId, updatedOrder);

    return updatedOrder;
  }

  deleteForCustomer(customerId: string, orderId: string): { deleted: true } {
    this.findOneForCustomer(customerId, orderId);
    this.ordersById.delete(orderId);

    return {
      deleted: true,
    };
  }
}
