import { api } from ".";
import type { Address, AddressFormData } from "../../types/api/address";

export async function getUserAddresses(): Promise<Address[]> {
	const { data } = await api.get("/addresses");

	return data;
}

export async function createAddress(addressData: AddressFormData): Promise<Address> {
	const { data } = await api.post("/addresses", addressData);

	return data;
}

export async function updateAddress(addressId: number, addressData: AddressFormData): Promise<Address> {
	const { data } = await api.patch(`/addresses/${addressId}`, addressData);

	return data;
}

export async function deleteAddress(addressId: number): Promise<{ message: string }> {
	const { data } = await api.delete(`/addresses/${addressId}`);

	return data;
}
