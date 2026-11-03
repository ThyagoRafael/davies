export interface LoginRequestData {
	email: string;
	password: string;
}

export interface LoginResponseData {
	username: string;
	token: string;
}
