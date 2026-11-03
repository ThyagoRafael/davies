import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import * as bcrypt from "bcrypt-ts";
import { PrismaClient } from "../generated/prisma/client.js";

const { DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_CPF } = process.env;

if (!DATABASE_URL) {
	throw new Error("DATABASE_URL não está definida");
}

const adapter = new PrismaPg({ connectionString: DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
	if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_CPF) {
		throw new Error("ADMIN_EMAIL, ADMIN_PASSWORD e ADMIN_CPF precisam estar definidas");
	}

	const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

	await prisma.user.upsert({
		where: { email: ADMIN_EMAIL },
		update: {},
		create: {
			name: ADMIN_NAME ?? "Admin",
			email: ADMIN_EMAIL,
			passwordHash,
			cpf: ADMIN_CPF,
			role: "admin",
		},
	});

	console.log(`Admin garantido: ${ADMIN_EMAIL}`);
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(() => prisma.$disconnect());
