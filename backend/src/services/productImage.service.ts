import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";
import type { Prisma, ProductImage } from "../generated/prisma/client.js";
import { deleteFromCloudinary, uploadToCloudinary } from "../helpers/cloudinary.js";
import { MAX_IMAGES } from "../validations/product.validation.js";
import type { ImagesAction, ImagesMeta } from "../validations/product.validation.js";

type UploadedImage = { tempId: string; url: string; publicId: string };

export class ProductImagesService {
	// Usado pelo create do produto
	upload = async (productId: number, files: Express.Multer.File[], imagesMeta: ImagesMeta) => {
		const positions = new Map(imagesMeta.map((meta) => [meta.tempId, meta.position] as const));

		// confere antes de enviar qualquer coisa ao Cloudinary
		if (files.some((file) => !positions.has(file.fieldname))) {
			throw new AppError("Metadados não encontrados para algum arquivo", 400);
		}

		const uploaded = await this.uploadFiles(files);

		try {
			// um único INSERT: ou entram todas as imagens, ou nenhuma
			await prisma.productImage.createMany({
				data: uploaded.map((image) => {
					const position = positions.get(image.tempId);

					if (position === undefined) {
						throw new AppError("Imagem sem posição definida", 400);
					}

					return { url: image.url, publicId: image.publicId, position, productId };
				}),
			});
		} catch (error) {
			await this.removeFromCloudinary(uploaded.map((image) => image.publicId)); // desfaz o upload
			throw error;
		}
	};

	update = async (
		productId: number,
		files: Express.Multer.File[],
		imagesAction: ImagesAction,
		productData: Prisma.ProductUpdateInput,
	) => {
		const { destroy, reorder } = imagesAction;

		// ---------- 1. Validações: nada é gravado nem enviado até o fim desta etapa ----------
		const current = await prisma.productImage.findMany({
			where: { productId },
			select: { id: true, publicId: true },
		});
		const currentIds = new Set(current.map((image) => image.id));

		if (destroy.some((id) => !currentIds.has(id))) {
			throw new AppError("Uma ou mais imagens não pertencem ao produto", 404);
		}

		const destroySet = new Set(destroy);
		const remainingIds = current.filter((image) => !destroySet.has(image.id)).map((image) => image.id);

		const reorderIds = reorder.flatMap((item) => ("id" in item ? [item.id] : []));
		const newPositions = new Map(
			reorder.flatMap((item) => ("tempId" in item ? [[item.tempId, item.position] as const] : [])),
		);

		// arquivos x tempIds: um para um
		const fieldnames = files.map((file) => file.fieldname);
		if (
			new Set(fieldnames).size !== fieldnames.length ||
			fieldnames.length !== newPositions.size ||
			fieldnames.some((name) => !newPositions.has(name))
		) {
			throw new AppError("Os dados das imagens não correspondem aos arquivos enviados", 400);
		}

		// o reorder cobre exatamente as imagens que ficam
		if (
			new Set(reorderIds).size !== reorderIds.length ||
			reorderIds.length !== remainingIds.length ||
			reorderIds.some((id) => !remainingIds.includes(id))
		) {
			throw new AppError("O reorder precisa incluir todas as imagens restantes do produto", 400);
		}

		// total final de imagens (ajuste o mínimo à sua regra de negócio)
		if (reorder.length < 1 || reorder.length > MAX_IMAGES) {
			throw new AppError(`O produto deve ter entre 1 e ${MAX_IMAGES} imagens`, 400);
		}

		// posições finais: 0, 1, 2... sem repetir nem pular
		const positions = reorder.map((item) => item.position).sort((a, b) => a - b);
		if (positions.some((position, index) => position !== index)) {
			throw new AppError("As posições das imagens devem ser 0, 1, 2... sem repetir", 400);
		}

		// ---------- 2. Upload ao Cloudinary (fora da transação, para ela ser rápida) ----------
		const uploaded = await this.uploadFiles(files);

		// ---------- 3. Banco: tudo ou nada ----------
		try {
			await prisma.$transaction(async (tx) => {
				if (Object.keys(productData).length > 0) {
					await tx.product.update({ where: { id: productId }, data: productData });
				}

				if (destroy.length > 0) {
					await tx.productImage.deleteMany({ where: { id: { in: destroy }, productId } });
				}

				// libera as posições antes de gravar as finais (evita colisão no índice único)
				for (const id of remainingIds) {
					await tx.productImage.update({ where: { id }, data: { position: -id - 1_000_000 } });
				}

				for (const image of uploaded) {
					const position = newPositions.get(image.tempId);

					if (position === undefined) {
						throw new AppError("Imagem sem posição definida", 400);
					}

					await tx.productImage.create({
						data: { productId, url: image.url, publicId: image.publicId, position },
					});
				}

				for (const item of reorder) {
					if ("id" in item) {
						await tx.productImage.update({ where: { id: item.id }, data: { position: item.position } });
					}
				}
			});
		} catch (error) {
			await this.removeFromCloudinary(uploaded.map((image) => image.publicId)); // desfaz o upload
			throw error;
		}

		// ---------- 4. Só depois do commit: apaga do Cloudinary o que saiu ----------
		const destroyedPublicIds = current.filter((image) => destroySet.has(image.id)).map((image) => image.publicId);
		await this.removeFromCloudinary(destroyedPublicIds);
	};

	deleteAllImages = async (productImages: Pick<ProductImage, "id" | "publicId">[]) => {
		try {
			if (productImages.length <= 0) return;

			await Promise.all(productImages.map((image) => deleteFromCloudinary(image.publicId)));
		} catch {
			throw new AppError("Erro na deleção das imagens", 400);
		}
	};

	private uploadFiles = async (files: Express.Multer.File[]): Promise<UploadedImage[]> => {
		const settled = await Promise.allSettled(
			files.map(async (file) => {
				const result = await uploadToCloudinary(file.buffer);
				return { tempId: file.fieldname, url: result.secure_url, publicId: result.public_id };
			}),
		);

		const uploaded = settled.flatMap((item) => (item.status === "fulfilled" ? [item.value] : []));

		if (uploaded.length !== files.length) {
			settled.forEach((item) => {
				if (item.status === "rejected") console.error("Falha no upload ao Cloudinary:", item.reason);
			});
			await this.removeFromCloudinary(uploaded.map((image) => image.publicId)); // não deixa órfãos
			throw new AppError("Falha ao enviar as imagens", 502);
		}

		return uploaded;
	};

	// Nunca derruba a requisição: uma falha vira log e, no pior caso, um arquivo sem dono no Cloudinary
	private removeFromCloudinary = async (publicIds: string[]) => {
		const results = await Promise.allSettled(publicIds.map((publicId) => deleteFromCloudinary(publicId)));

		results.forEach((result, index) => {
			if (result.status === "rejected") {
				console.error("Não foi possível apagar do Cloudinary:", publicIds[index], result.reason);
			}
		});
	};
}
