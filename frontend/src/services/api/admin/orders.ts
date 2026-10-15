import { api } from "..";
import type { OrdersListData } from "../../../types/api/admin/orders";
import type { OrderStatus } from "../../../types/api/order";

export async function getOrdersData(page: number): Promise<OrdersListData> {
	const { data } = await api.get(`/admin/orders?page=${page}`);

	return data;
}

export async function updateOrderStatus(orderId: number): Promise<{ newStatus: OrderStatus }> {
	const { data } = await api.patch(`/admin/orders/${orderId}`);

	return data;
}
