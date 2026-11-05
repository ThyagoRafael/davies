import { api } from ".";

export async function getCartData() {
	const { data } = await api.get("/cart");

	return data;
}
