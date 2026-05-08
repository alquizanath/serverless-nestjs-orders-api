import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtCustomerGuard } from '../auth/guards/jwt-customer.guard';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CurrentUser } from './decorators/current-user.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtCustomerGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(currentUser.id, createOrderDto);
  }

  @Get()
  findAll(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.ordersService.findAllForCustomer(currentUser.id);
  }

  @Get(':id')
  findOne(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('id') orderId: string,
  ) {
    return this.ordersService.findOneForCustomer(currentUser.id, orderId);
  }

  @Patch(':id')
  update(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('id') orderId: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.ordersService.updateForCustomer(
      currentUser.id,
      orderId,
      updateOrderDto,
    );
  }

  @Delete(':id')
  delete(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('id') orderId: string,
  ) {
    return this.ordersService.deleteForCustomer(currentUser.id, orderId);
  }
}
