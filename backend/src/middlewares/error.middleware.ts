import { type Request, type Response, type NextFunction } from "express";
import { ZodError } from "zod";
import multer from "multer";
import Stripe from "stripe";
import { AppError } from "../errors/AppError.js";

export function errorMiddleware(err: unknown, _req: Request, res: Response, next: NextFunction) {
	if (res.headersSent) return next(err);

	if (err instanceof AppError) {
		return res.status(err.statusCode).json({ message: err.message });
	}

	if (err instanceof ZodError) {
		return res.status(400).json({
			message: "Dados inválidos",
			issues: err.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
		});
	}

	if (err instanceof multer.MulterError) {
		const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
		return res.status(status).json({ message: "Upload inválido" });
	}

	if (err instanceof Stripe.errors.StripeError) {
		console.error("Stripe:", err.type, err.code, err.message);
		if (err.type === "StripeCardError") {
			return res.status(402).json({ message: err.message });
		}
		return res.status(502).json({ message: "Falha ao processar o pagamento" });
	}

	// erros do body-parser (JSON malformado, corpo grande demais)
	if (
		typeof err === "object" &&
		err !== null &&
		"status" in err &&
		typeof err.status === "number" &&
		err.status >= 400 &&
		err.status < 500
	) {
		return res.status(err.status).json({ message: "Requisição inválida" });
	}

	// erros conhecidos do Prisma (por código, sem depender do caminho do client gerado)
	const code = typeof err === "object" && err !== null && "code" in err ? err.code : undefined;
	if (code === "P2025") return res.status(404).json({ message: "Não encontrado" });
	if (code === "P2002") return res.status(409).json({ message: "Registro já existe" });

	console.error(err);
	res.status(500).json({ message: "Erro inesperado no servidor" });
}
