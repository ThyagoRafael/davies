import styles from "./Loading.module.css";
import Spinner from "./Spinner";

export default function Loading() {
	return (
		<div className={styles.container}>
			<Spinner />
		</div>
	);
}
