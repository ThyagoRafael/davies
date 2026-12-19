import { api } from "./index";

export async function getAllProducts() {
	const { data } = await api.get("/products");

	return data;
}

export async function getProductDetails(productId: number) {
	const { data } = await api.get(`/products/${productId}`);

	return data;
}
