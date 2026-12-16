import { z } from "zod";
import { jsonPreprocess } from "../utils/jsonPreprocess.js";

export const MAX_IMAGES = 8;

const imageMetaSchema = z.object({
	tempId: z.string().min(1).max(64),
	position: z.coerce.number().int().min(0).max(100),
});

const imagesMetaSchema = z.array(imageMetaSchema, { error: "imagesMeta deve ser uma lista em JSON" });

export type ImagesMeta = z.infer<typeof imagesMetaSchema>;

const priceSchema = z
	.string()
	.trim()
	.regex(/^\d{1,8}(\.\d{1,2})?$/, "Preço inválido. Use o formato 10 ou 10.50")
	.refine((v) => Number(v) > 0, "O preço deve ser maior que 0");

export const createProductSchema = z.object({
	name: z.string().trim().min(1, "O nome é obrigatório").max(120),
	description: z.string().trim().min(1, "A descrição é obrigatória").max(2000),
	price: z.preprocess((v) => (typeof v === "string" ? v.replace(",", ".") : v), priceSchema),
	stock: z.coerce.number().int().positive("O estoque deve ser maior que 0").max(1_000_000),
	imagesMeta: z.preprocess(
		jsonPreprocess,
		imagesMetaSchema
			.min(1, "Envie ao menos uma imagem")
			.max(MAX_IMAGES)
			.refine((metas) => new Set(metas.map((m) => m.tempId)).size === metas.length, "tempId duplicado"),
	),
});

const reorderSchema = z.union([
	z.object({
		id: z.coerce.number().int().positive(),
		position: z.coerce.number().int().min(0).max(100),
	}),
	z.object({
		tempId: z.string().min(1).max(64),
		position: z.coerce.number().int().min(0).max(100),
	}),
]);

const imagesActionSchema = z.object({
	destroy: z.array(z.number().int().positive()).max(20).default([]),
	reorder: z.array(reorderSchema).max(30),
});

export type ImagesAction = z.infer<typeof imagesActionSchema>;

export const updateProductSchema = createProductSchema
	.omit({ imagesMeta: true })
	.extend({
		imagesAction: z.preprocess(jsonPreprocess, imagesActionSchema),
	})
	.partial()
	.refine((data) => Object.values(data).some((v) => v !== undefined), {
		error: "Informe pelo menos um campo para atualizar",
	});
