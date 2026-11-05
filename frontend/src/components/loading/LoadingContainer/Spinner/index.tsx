import { AiOutlineLoading } from "react-icons/ai";
import styles from "./Spinner.module.css";

interface SpinnerProps {
	size?: number;
	color?: string;
}

export default function Spinner({ size, color }: SpinnerProps) {
	return (
		<AiOutlineLoading
			size={size ?? 40}
			color={color ?? "#fff"}
			className={styles.spinner}
		/>
	);
}
