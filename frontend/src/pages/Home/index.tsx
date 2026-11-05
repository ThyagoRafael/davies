import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Home.module.css";
import type { Product } from "../../types/Product";
import { formatMoney } from "../../utils/formatMoney";
import { getAllProducts } from "../../services/api/products";
import { FaCartPlus } from "react-icons/fa";
import { BsCartCheck } from "react-icons/bs";
import { addToCart } from "../../services/api/cartItem";
import { getErrorMessage } from "../../utils/getErrorMessage";
import LoadingContainer from "../../components/loading/LoadingContainer";
import Spinner from "../../components/loading/LoadingContainer/Spinner";

export default function Home() {
	const [products, setProducts] = useState<Product[]>([]);
	const [addedToCart, setAddedToCart] = useState<Set<number>>(new Set());
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [isAddingToCart, setIsAddingToCart] = useState<boolean>(false);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);

			try {
				const data = await getAllProducts();
				setProducts(data);
			} catch (error) {
				alert(getErrorMessage(error));
			} finally {
				setIsLoading(false);
			}
		};

		fetchData();
	}, []);

	const handleAddToCart = async (productId: number) => {
		setIsAddingToCart(true);

		setTimeout(async () => {
			try {
				const data = await addToCart(productId);

				setAddedToCart((prev) => {
					const newSet = new Set(prev);
					newSet.add(productId);

					return newSet;
				});

				alert(data.message);
			} catch (error) {
				alert(getErrorMessage(error));
			} finally {
				setIsAddingToCart(false);
			}
		}, 3000);
	};

	return (
		<section className={styles.container}>
			<header className={styles.header}>
				<h1 className={styles.title}>Vitrine</h1>
				<h2 className={styles.subtitle}>Aproveite nossas peças com os melhores preços</h2>
			</header>

			{isLoading ? (
				<LoadingContainer />
			) : products.length > 0 ? (
				<ul className={styles.productsList}>
					{products.map((product) => (
						<li key={product.id}>
							<article className={styles.productCard}>
								<Link to={`/produtos/${product.id}`}>
									<div className={styles.productImage}>
										<img
											src={product.productImages[0].url}
											alt={`Foto de ${product.name}`}
										/>
									</div>

									<h3 className={styles.productName}>{product.name}</h3>
								</Link>

								<div className={styles.cardFooter}>
									<p className={styles.productPrice}>
										<strong>{formatMoney(product.price)}</strong>
									</p>

									<button
										onClick={() => handleAddToCart(product.id)}
										disabled={addedToCart.has(product.id) || isAddingToCart}
									>
										{isAddingToCart ? (
											<Spinner
												size={20}
												color="#000"
											/>
										) : addedToCart.has(product.id) ? (
											<BsCartCheck size={20} />
										) : (
											<FaCartPlus size={20} />
										)}
									</button>
								</div>
							</article>
						</li>
					))}
				</ul>
			) : (
				<div className={styles.emptyContainer}>
					<p>Não há produtos</p>
				</div>
			)}
		</section>
	);
}
