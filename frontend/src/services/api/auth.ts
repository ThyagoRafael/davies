import { api } from ".";
import type { LoginRequestData, LoginResponseData } from "../../types/api/auth";

export async function loginRequest(body: LoginRequestData): Promise<LoginResponseData> {
	const { data } = await api.post("/auth/login", body);

	return data;
}
