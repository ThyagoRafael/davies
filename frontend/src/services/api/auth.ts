import { api } from ".";
import type {
	LoginRequestData,
	LoginResponseData,
	RegisterRequestData,
	RegisterResponseData,
} from "../../types/api/auth";

export async function loginRequest(body: LoginRequestData): Promise<LoginResponseData> {
	const { data } = await api.post("/auth/login", body);

	return data;
}

export async function registerRequest(body: RegisterRequestData): Promise<RegisterResponseData> {
	const { data } = await api.post("/auth/register", body);

	return data;
}
