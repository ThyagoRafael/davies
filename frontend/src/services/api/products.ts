import { api } from "./index";

export async function getAllProducts() {
	const { data } = await api.get("/products");

	return data;
}
