import { api } from ".";
import type { UserCard } from "../../types/api/userCard";

export async function getUserCards() {
	const { data } = await api.get("/payment-cards");

	return data;
}

export async function createUserCard(cardData: { holderName: string; paymentMethodId: string }): Promise<UserCard> {
	const { data } = await api.post("/payment-cards", cardData);

	return data;
}
