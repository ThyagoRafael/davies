import { api } from ".";
import type { UpdateAction } from "../../types/cartItem/updateAction";

export async function addToCart(productId: number) {
	const { data } = await api.post(`/cart/items/${productId}`);

	return data;
}

export async function updateQuantityItem(action: UpdateAction, productId: number) {
	const { data } = await api.put(`/cart/items/${productId}`, { action });

	return data;
}

export async function deleteItem(productId: number) {
	const { data } = await api.delete(`/cart/items/${productId}`);

	return data;
}

export async function deleteAllItems() {
	const { data } = await api.delete("/cart/items");

	return data;
}
