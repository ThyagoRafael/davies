export interface LoginRequestData {
	email: string;
	password: string;
}

export interface LoginResponseData {
	username: string;
	token: string;
}

export interface RegisterRequestData {
	name: string;
	email: string;
	password: string;
	cpf: string;
	phone: string;
}

export interface RegisterResponseData {
	email: string;
}
