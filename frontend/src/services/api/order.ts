import { api } from ".";
import type { OrderData, OrderDetails, OrdersList } from "../../types/api/order";

export async function finishOrder(
	addressId: number,
	paymentMethod: "card" | "pix",
	cardId?: number,
): Promise<OrderData> {
	const { data } = await api.post("/orders/checkout", {
		shippingAddressId: addressId,
		paymentMethod,
		userPaymentCardId: cardId ?? null,
	});

	return data;
}

export async function getOrdersList(): Promise<OrdersList> {
	const { data } = await api.get("/orders");

	return data;
}

export async function getOrderDataById(orderId: number): Promise<OrderData> {
	const { data } = await api.get(`/orders/${orderId}`);

	return data;
}

export async function getOrderDetails(orderId: number): Promise<OrderDetails> {
	const { data } = await api.get(`/orders/${orderId}`);

	return data;
}
