import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/form/Button";
import Field from "../../components/form/Field";
import styles from "./Auth.module.css";
import { useEffect, useState, type FormEvent } from "react";
import { redirectAfterLogin } from "../../helpers/logout";
import { useAuth } from "../../hooks/useAuth";
import { loginRequest } from "../../services/api/auth";
import { getErrorMessage } from "../../utils/getErrorMessage";

export default function Login() {
	const [formData, setFormData] = useState({
		email: "",
		password: "",
	});
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const navigate = useNavigate();
	const { login } = useAuth();

	useEffect(() => {
		const prefilledEmail = localStorage.getItem("prefilled_email");
		if (prefilledEmail) {
			setFormData((prev) => ({ ...prev, email: prefilledEmail }));
		}
	}, []);

	const handleChange = (name: string, value: string) => {
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleLogin = async (e: FormEvent) => {
		e.preventDefault();

		const hasEmptyField = Object.values(formData).some(
			(value) => value === "" || value === null || value === undefined,
		);

		if (hasEmptyField) {
			alert("Todos os campos são obrigatórios");
			return;
		}

		try {
			setIsLoading(true);

			const data = await loginRequest(formData);
			login(data);
			localStorage.setItem("prefilled_email", formData.email);
			redirectAfterLogin(navigate);
		} catch (error) {
			alert(getErrorMessage(error));
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<section className={styles.container}>
			<h1 className={styles.title}>Login</h1>

			<form className={styles.form}>
				<Field
					label="Email*"
					type="email"
					name="email"
					placeholder="Digite o seu email"
					value={formData.email}
					handleChange={handleChange}
				/>

				<Field
					label="Senha*"
					type="password"
					name="password"
					placeholder="Digite a sua senha"
					value={formData.password}
					handleChange={handleChange}
				/>

				<div className={styles.actions}>
					<Button
						handleClick={handleLogin}
						disabled={isLoading}
					>
						Entrar
					</Button>
					<p className={styles["action-paragraph"]}>
						Não tem conta? <Link to="/cadastro">Cadastrar-se</Link>
					</p>
				</div>
			</form>
		</section>
	);
}
