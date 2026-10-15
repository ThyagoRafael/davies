import { Link, useSearchParams } from "react-router-dom";
import { formatMoney } from "../../../utils/formatMoney";
import { getOrderStatusLabel } from "../../../utils/orderStatus";
import styles from "./AdminOrders.module.css";
import { useEffect, useState } from "react";
import type { OrderData } from "../../../types/api/admin/orders";
import { getOrdersData } from "../../../services/api/admin/orders";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { getErrorMessage } from "../../../utils/getErrorMessage";

export default function AdminOrders() {
	const [ordersData, setOrdersData] = useState<OrderData[]>([]);
	const [totalPages, setTotalPages] = useState<number>(1);
	const [searchParams] = useSearchParams();
	const [loading, setLoading] = useState<boolean>(false);

	const page = Number(searchParams.get("page")) || 1;

	useEffect(() => {
		async function fetchOrdersData() {
			try {
				setLoading(true);

				const data = await getOrdersData(page);

				setOrdersData(data.orders);
				setTotalPages(data.pageCount);
			} catch (error) {
				alert(getErrorMessage(error));
			} finally {
				setLoading(false);
			}
		}

		fetchOrdersData();
	}, [page]);

	useEffect(() => {
		window.scrollTo({ top: 0 });
	}, [page]);

	return (
		<main className={styles.container}>
			<header>
				<h1>Pedidos</h1>
			</header>

			<ul className={`${styles.ordersList} ${loading ? styles.loading : ""}`}>
				{ordersData.map((order) => (
					<li key={order.id}>
						<Link
							to={`/admin/pedidos/${order.id}`}
							className={styles.orderCard}
						>
							<div className={styles.orderCardHeader}>
								<h3>{order.orderCode}</h3>
								<p>{getOrderStatusLabel(order.status)}</p>
							</div>

							<div className={styles.orderCardContent}>
								<p>{order.user}</p>

								<div>
									<p>{new Date(order.createdAt).toLocaleDateString("PT-BR")}</p>
									<p>
										<strong>{formatMoney(order.totalPrice)}</strong>
									</p>
								</div>
							</div>
						</Link>
					</li>
				))}
			</ul>

			<div className={styles.pagination}>
				{page > 1 && (
					<Link
						to={`?page=${page - 1}`}
						aria-label="Página anterior"
					>
						<FaArrowLeft size={16} />
					</Link>
				)}

				<span className={styles.paginationInfo}>
					{page} de {totalPages}
				</span>

				{page < totalPages && (
					<Link
						to={`?page=${page + 1}`}
						aria-label="Próxima página"
					>
						<FaArrowRight size={16} />
					</Link>
				)}
			</div>
		</main>
	);
}
