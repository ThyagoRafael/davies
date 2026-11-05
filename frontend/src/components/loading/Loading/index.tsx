import { AiOutlineLoading } from "react-icons/ai";
import styles from "./Loading.module.css";

export default function Loading() {
	return (
		<div className={styles.container}>
			<AiOutlineLoading
				size={40}
				className={styles.icon}
			/>
		</div>
	);
}
