import type { Request, Response } from "express";
import Stripe from "stripe";
import { prisma } from "../config/prisma.js";
import { stripe } from "../lib/stripe.js";
import { mapStripeStatus } from "../services/stripe/mapStatus.js";
import { env } from "../config/env.js";

export async function stripeWebhook(req: Request, res: Response) {
	const sig = req.headers["stripe-signature"];
	if (typeof sig !== "string") return res.status(400).send("Assinatura ausente");

	let event: Stripe.Event;
	try {
		event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
	} catch {
		return res.status(400).send("Webhook signature inválida");
	}

	if (
		event.type !== "payment_intent.succeeded" &&
		event.type !== "payment_intent.payment_failed" &&
		event.type !== "payment_intent.canceled"
	) {
		return res.json({ received: true });
	}

	const intent = event.data.object as Stripe.PaymentIntent;
	const orderId = Number(intent.metadata?.orderId);

	if (!Number.isInteger(orderId)) {
		console.warn("Webhook Stripe sem orderId válido:", event.id);
		return res.json({ received: true });
	}

	try {
		await prisma.$transaction(async (tx) => {
			await tx.payment.updateMany({
				where: { externalId: intent.id, status: { not: "paid" } },
				data: { status: mapStripeStatus(intent) },
			});

			if (event.type === "payment_intent.succeeded") {
				const { count } = await tx.order.updateMany({
					where: { id: orderId, status: "pending" },
					data: { status: "processing" },
				});
				if (count === 0) {
					console.warn("Pagamento confirmado para pedido que não estava pendente:", orderId, event.id);
				}
			}
		});
	} catch (error) {
		console.error("Erro processando webhook Stripe:", event.id, error);
		return res.status(500).json({ received: false });
	}

	res.json({ received: true });
}
