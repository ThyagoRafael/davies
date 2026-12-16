import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { routes } from "./routes/index.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { stripeWebhook } from "./webhooks/stripe.webhook.js";
import { env } from "./config/env.js";
import cors from "cors";

class App {
	server: express.Express;

	constructor() {
		this.server = express();
		this.security();
		this.webhooks();
		this.middlewares();
		this.routes();
		this.notFound();
		this.error();
	}

	security() {
		this.server.disable("x-powered-by");
		this.server.set("trust proxy", 1);
		this.server.use(helmet());

		this.server.get("/api/health", (_req, res) => {
			res.status(200).json({ health: "good" });
		});
	}

	webhooks() {
		this.server.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), stripeWebhook);
	}

	middlewares() {
		this.server.use(
			cors({
				origin: env.FRONTEND_URL,
				methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
				allowedHeaders: ["Content-Type", "Authorization"],
				maxAge: 600,
			}),
		);

		const windowMs = 15 * 60 * 1000;

		this.server.use(rateLimit({ windowMs, limit: 600, standardHeaders: true, legacyHeaders: false }));

		this.server.use(
			"/api/auth/login",
			rateLimit({ windowMs, limit: 10, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false }),
		);

		// criação de contas: limite por hora (confira o nome da rota em auth.routes.ts)
		this.server.use(
			"/api/auth/register",
			rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }),
		);

		this.server.use(express.json({ limit: "100kb" }));
	}

	routes() {
		this.server.use("/api", routes);
	}

	notFound() {
		this.server.use((_req, res) => {
			res.status(404).json({ message: "Rota não encontrada" });
		});
	}

	error() {
		this.server.use(errorMiddleware);
	}
}

export default new App().server;
