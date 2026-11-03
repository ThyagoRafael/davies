# 🛒 Davies Roupas - E-commerce Full Stack

> 🚧 **Status:** Em desenvolvimento (Work in Progress) 🚧

## 💻 Sobre o Projeto

O **Davies Roupas** é uma plataforma de e-commerce completa, desenvolvida sob medida para proporcionar uma experiência de compra online rápida e segura para os clientes da marca. 

Este projeto foi arquitetado do zero para resolver desafios reais de negócios, abrangendo desde a interface de usuário (vitrine e carrinho) até o gerenciamento de dados complexos no back-end, incluindo fluxo de autenticação, gestão de estado e processamento de pagamentos.

## 🛠️ Tecnologias Utilizadas

O projeto utiliza as tecnologias mais modernas do ecossistema Full Stack para garantir performance e escalabilidade:

**Front-end:**
* [React](https://reactjs.org/)
* [TypeScript](https://www.typescriptlang.org/)
* [CSS Modules](https://github.com/css-modules/css-modules)

**Back-end & Banco de Dados:**
* [Node.js](https://nodejs.org/)
* [TypeScript](https://www.typescriptlang.org/)
* [Prisma ORM](https://www.prisma.io/)
* [PostgreSQL](https://www.postgresql.org/)

**Integrações & Infraestrutura:**
* [Cloudinary](https://cloudinary.com/) (Armazenamento de imagens atual)
* [Stripe](http://stripe.com/) (Gateway de pagamento)

## 🚀 Funcionalidades e Roadmap

Abaixo está o planejamento de desenvolvimento e o status atual das entregas:

### Funcionalidades
- [x] Autenticação
- [x] Catálogo de produtos
- [x] Carrinho de compras
- [X] Checkout
- [X] Integração com Stripe
- [X] Painel administrativo

### Infraestrutura
- [X] Containerização com Docker
- [ ] Deploy da aplicação (AWS / Vercel)
- [ ] Migração do armazenamento para AWS S3
- [ ] Cache com Redis

## ⚙️ Como executar o projeto localmente

O repositório está organizado em uma estrutura de monorepo, com as pastas `frontend` e `backend` na raiz.

### Pré-requisitos

- [Git](https://git-scm.com/) instalado
- [Node.js](https://nodejs.org/) instalado
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e em execução

### Passos de Instalação

**1. Clone o repositório**

```bash
git clone https://github.com/ThyagoRafael/davies.git
cd davies
```

**2. Configuração das Variáveis de Ambiente (.env)**

Crie os arquivos de configuração com base nos exemplos disponíveis:

**No Back-end (`/backend`):**

```bash
cp backend/.env.example backend/.env
```

Configure as variáveis necessárias, incluindo `DATABASE_URL`, Stripe e Cloudinary.

**No Front-end (`/frontend`):**

```bash
cp frontend/.env.example frontend/.env
```

Configure a URL da API (`VITE_API_URL`) e as demais variáveis necessárias.

**3. Inicialização do Back-end e Banco de Dados**

Na raiz do projeto, execute:

```bash
docker compose up -d --build
```

O Docker Compose será responsável por construir e iniciar os containers do back-end e PostgreSQL.

**4. Migrações do Banco de Dados**

Após a inicialização dos containers, execute as migrações do Prisma:

```bash
docker compose exec api npx prisma migrate dev
```

**5. Instalação das Dependências do Front-end**

```bash
cd frontend
npm install
```

**6. Execução do Front-end**

Ainda na pasta `frontend`, execute:

```bash
npm run dev
```

O front-end estará disponível no endereço informado pelo Vite no terminal.

### Encerrando os serviços

**1. Front-end**

No terminal em que o Vite está executando, pressione:

```bash
Ctrl + C
```

**2. Back-end e Banco de Dados**

Na raiz do projeto, execute:

```bash
docker compose down
```

Isso interrompe e remove os containers do backend e PostgreSQL, preservando os dados armazenados nos volumes.

---

<!--
## 🌐 Deploy

Esta seção será atualizada após a publicação da aplicação.
-->

## 👨‍💻 Autor

Desenvolvido por **Thyago Rafael**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/thyago-rafael/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/ThyagoRafael)
