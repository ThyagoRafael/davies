import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";
import { ProductImagesService } from "../services/productImage.service.js";
import { createProductSchema, updateProductSchema } from "../validations/product.validation.js";
import { removeUndefined } from "../utils/removeUndefined.js";

export class AdminProductController {
	private productImageService = new ProductImagesService();

	create = async (req: Request, res: Response) => {
		const bodyData = {
			name: req.body.name,
			description: req.body.description,
			price: req.body.price,
			stock: req.body.stock,
			imagesMeta: req.body.imagesMeta,
		};

		const data = createProductSchema.parse(bodyData);

		const files = req.files;

		if (!files || !Array.isArray(files)) {
			throw new AppError("Imagens não foram enviadas", 400);
		}

		const { imagesMeta, ...productData } = data;

		if (imagesMeta.length !== files.length) {
			throw new AppError("Quantidades de dados e imagens não se correspondem", 400);
		}

		const fileFieldnames = new Set(files.map((file) => file.fieldname));
		const hasUnmatchedTempId = imagesMeta.some((meta) => !fileFieldnames.has(meta.tempId));

		if (hasUnmatchedTempId) {
			throw new AppError("Algum tempId não corresponde a nenhuma imagem enviada", 400);
		}

		const newProduct = await prisma.product.create({
			data: productData,
			select: {
				id: true,
			},
		});

		await this.productImageService.upload(newProduct.id, files, imagesMeta);

		const product = await prisma.product.findUnique({
			where: {
				id: newProduct.id,
			},
			select: {
				id: true,
				name: true,
				stock: true,
				price: true,

				productImages: {
					orderBy: {
						position: "asc",
					},
					take: 1,
					select: {
						url: true,
					},
				},
			},
		});

		res.status(201).json(product);
	};

	list = async (req: Request, res: Response) => {
		const products = await prisma.product.findMany({
			orderBy: {
				status: "asc",
			},
			select: {
				id: true,
				name: true,
				stock: true,
				price: true,
				status: true,

				productImages: {
					orderBy: {
						position: "asc",
					},
					take: 1,
					select: {
						url: true,
					},
				},
			},
		});

		const formattedProducts = products.map((product) => {
			const { productImages, ...productData } = product;

			return {
				...productData,
				imageUrl: productImages[0]?.url ?? "",
			};
		});

		res.status(200).json(formattedProducts);
	};

	details = async (req: Request, res: Response) => {
		const productId = Number(req.params.productId);

		const product = await prisma.product.findUnique({
			where: { id: productId },
			select: {
				id: true,
				name: true,
				description: true,
				price: true,
				stock: true,
				status: true,

				productImages: {
					orderBy: { position: "asc" },
					select: {
						id: true,
						url: true,
						position: true,
					},
				},
			},
		});

		if (!product) {
			throw new AppError("Produto não encontrado", 404);
		}

		res.status(200).json(product);
	};

	update = async (req: Request, res: Response) => {
		const productId = Number(req.params.productId);
		const { imagesAction, ...updateData } = updateProductSchema.parse(req.body);
		const files = (req.files ?? []) as Express.Multer.File[];

		const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
		if (!product) throw new AppError("Produto não encontrado", 404);

		const cleanUpdateData = removeUndefined(updateData);

		if (imagesAction) {
			await this.productImageService.update(productId, files, imagesAction, cleanUpdateData);
		} else {
			if (files.length > 0) throw new AppError("Imagens enviadas sem imagesAction", 400);

			if (Object.keys(cleanUpdateData).length > 0) {
				await prisma.product.update({ where: { id: productId }, data: cleanUpdateData });
			}
		}

		const updatedProduct = await prisma.product.findUnique({
			where: { id: productId },
			select: {
				id: true,
				name: true,
				stock: true,
				price: true,
				productImages: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
			},
		});
		if (!updatedProduct) throw new AppError("Produto não encontrado", 404);

		res.status(200).json({
			id: updatedProduct.id,
			name: updatedProduct.name,
			stock: updatedProduct.stock,
			price: updatedProduct.price,
			imageUrl: updatedProduct.productImages[0]?.url,
		});
	};

	toggleStatus = async (req: Request, res: Response) => {
		const productId = Number(req.params.productId);

		const product = await prisma.product.findUnique({ where: { id: productId } });

		if (!product) {
			throw new AppError("Produto não encontrado", 404);
		}

		const updatedProduct = await prisma.product.update({
			where: {
				id: productId,
			},
			data: {
				status: product.status === "active" ? "inactive" : "active",
			},
		});

		res.status(200).json({ id: updatedProduct.id, status: updatedProduct.status });
	};
}
