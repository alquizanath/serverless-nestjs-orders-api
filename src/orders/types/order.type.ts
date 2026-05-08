export type OrderStatus = 'pending' | 'cancelled';

export type Order = {
  id: string;
  customerId: string;
  itemName: string;
  quantity: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};
