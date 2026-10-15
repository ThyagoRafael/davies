import type { OrderStatus } from "../order";

export interface OrderData {
	user: string;
	id: number;
	status: OrderStatus;
	totalPrice: string;
	orderCode: string;
	createdAt: string;
}

export type OrdersListData = {
	orders: OrderData[];
	pageCount: number;
};
