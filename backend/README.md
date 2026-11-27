# ClinAF — Backend API 🏥

Backend Node.js + Express do portal **ClinAF — Saúde & Cuidado**, um sistema de gestão de saúde para pacientes.

---

## 📋 Pré-requisitos

- Node.js v18+
- npm v9+
- Conta no [Supabase](https://supabase.com)

---

## 🗄️ Configuração do Supabase

### 1. Crie um novo projeto no Supabase

Acesse [app.supabase.com](https://app.supabase.com) e crie um novo projeto.

### 2. Execute o schema SQL

No painel do Supabase, acesse **SQL Editor** e execute o conteúdo do arquivo [`database/schema.sql`](./database/schema.sql).

Isso irá criar:
- Todas as tabelas com suas constraints e índices
- Políticas RLS (Row Level Security) para cada tabela
- Trigger automático de `updated_at`
- Bucket de Storage para upload de documentos

### 3. Obtenha as credenciais

No painel do Supabase, acesse **Project Settings → API** e copie:
- **Project URL** → `SUPABASE_URL`
- **anon public** → `SUPABASE_ANON_KEY`
- **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

> ⚠️ **NUNCA** exponha a `service_role` key no frontend.

---

## ⚙️ Configuração do ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env
```

Edite o `.env` com suas credenciais:

```env
PORT=3000
SUPABASE_URL=https://xxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

---

## 🚀 Instalação e execução

```bash
# Instalar dependências
npm install

# Desenvolvimento (com hot-reload)
npm run dev

# Produção
npm start
```

A API estará disponível em `http://localhost:3000`.

Verifique o health check: `GET http://localhost:3000/health`

---

## 📡 Rotas da API

> Todas as rotas (exceto `/api/auth/register` e `/api/auth/login`) requerem o header:
> `Authorization: Bearer <access_token>`

### 🔐 Auth

| Método | Endpoint | Auth | Body / Query |
|--------|----------|------|--------------|
| POST | `/api/auth/register` | ❌ | `{ nome, email, cpf, telefone, senha, cep, logradouro, numero, complemento, bairro, cidade, estado }` |
| POST | `/api/auth/login` | ❌ | `{ email, senha }` |
| POST | `/api/auth/logout` | ✅ | — |
| GET | `/api/auth/me` | ✅ | — |

### 👤 Perfil

| Método | Endpoint | Auth | Body / Query |
|--------|----------|------|--------------|
| GET | `/api/perfil` | ✅ | — |
| PUT | `/api/perfil` | ✅ | Campos do perfil a atualizar |

### 💊 Medicamentos

| Método | Endpoint | Auth | Body / Query |
|--------|----------|------|--------------|
| GET | `/api/medicamentos` | ✅ | `?ativo=true\|false` |
| GET | `/api/medicamentos/doses-hoje` | ✅ | — |
| GET | `/api/medicamentos/:id` | ✅ | — |
| POST | `/api/medicamentos` | ✅ | `{ nome, dosagem, unidade, estoque_atual, estoque_minimo, horarios[], instrucoes }` |
| PUT | `/api/medicamentos/:id` | ✅ | Campos a atualizar |
| DELETE | `/api/medicamentos/:id` | ✅ | — |
| PATCH | `/api/medicamentos/:id/confirmar-dose` | ✅ | `{ data_hora_tomada? }` |

### 📄 Documentos

| Método | Endpoint | Auth | Body / Query |
|--------|----------|------|--------------|
| GET | `/api/documentos` | ✅ | `?tipo=receita\|exame\|vacina\|outro` |
| GET | `/api/documentos/:id` | ✅ | — |
| POST | `/api/documentos` | ✅ | `multipart/form-data`: `{ tipo, titulo, descricao, medico, data_emissao, data_validade, arquivo? }` |
| DELETE | `/api/documentos/:id` | ✅ | — |

### 🗓️ Consultas

| Método | Endpoint | Auth | Body / Query |
|--------|----------|------|--------------|
| GET | `/api/consultas` | ✅ | `?status=agendada\|realizada\|cancelada` |
| GET | `/api/consultas/:id` | ✅ | — |
| POST | `/api/consultas` | ✅ | `{ especialidade, medico, clinica, endereco_clinica, data_hora, observacoes }` |
| PUT | `/api/consultas/:id` | ✅ | Campos a atualizar |
| DELETE | `/api/consultas/:id` | ✅ | — |

### 🤧 Alergias

| Método | Endpoint | Auth | Body |
|--------|----------|------|------|
| GET | `/api/alergias` | ✅ | — |
| POST | `/api/alergias` | ✅ | `{ nome, severidade }` |
| DELETE | `/api/alergias/:id` | ✅ | — |

### 🩺 Doenças Crônicas

| Método | Endpoint | Auth | Body |
|--------|----------|------|------|
| GET | `/api/doencas` | ✅ | — |
| POST | `/api/doencas` | ✅ | `{ nome, cid, em_tratamento }` |
| PUT | `/api/doencas/:id` | ✅ | `{ em_tratamento }` |
| DELETE | `/api/doencas/:id` | ✅ | — |

### 🇧🇷 Base e Consulta ANVISA

| Método | Endpoint | Auth | Query / Params | Descrição |
|--------|----------|------|----------------|-----------|
| GET | `/api/anvisa/medicamentos` | ❌ | `?q=dipirona&limite=20` | Busca remédios registrados por nome, princípio ativo, laboratório ou registro MS |
| GET | `/api/anvisa/medicamentos/registro/:registro` | ❌ | `:registro` | Busca medicamento pelo número do registro MS/Anvisa |
| GET | `/api/anvisa/classes` | ❌ | — | Lista as classes terapêuticas disponíveis |

---

## 📦 Formato das respostas

Todas as respostas seguem o padrão:

```json
{
  "success": true,
  "message": "Descrição da operação.",
  "data": { ... },
  "error": null
}
```

Em caso de erro:

```json
{
  "success": false,
  "message": "Descrição do erro.",
  "data": null,
  "error": "Error: mensagem detalhada"
}
```

---

## 🏗️ Estrutura do projeto

```
backend/
├── src/
│   ├── config/
│   │   └── supabase.js          # Cliente Supabase (service role)
│   ├── controllers/             # Lógica de negócio e formatação das respostas
│   │   ├── authController.js
│   │   ├── perfilController.js
│   │   ├── medicamentoController.js
│   │   ├── documentoController.js
│   │   ├── consultaController.js
│   │   └── alergiasController.js
│   ├── models/                  # Queries ao Supabase
│   │   ├── perfilModel.js
│   │   ├── medicamentoModel.js
│   │   ├── documentoModel.js
│   │   ├── consultaModel.js
│   │   └── alergiasModel.js
│   ├── routes/                  # Definição das rotas
│   │   ├── index.js
│   │   ├── authRoutes.js
│   │   ├── perfilRoutes.js
│   │   ├── medicamentoRoutes.js
│   │   ├── documentoRoutes.js
│   │   ├── consultaRoutes.js
│   │   ├── alergiasRoutes.js
│   │   └── doencasRoutes.js
│   ├── middlewares/
│   │   ├── authMiddleware.js    # Validação JWT via Supabase
│   │   └── errorHandler.js     # Handler global de erros
│   └── app.js                  # Configuração do Express
├── database/
│   └── schema.sql              # Schema completo para o Supabase
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js                   # Entry point
```

---

## 🔒 Segurança

- Autenticação via JWT (Supabase Auth)
- RLS habilitado em todas as tabelas — cada paciente acessa apenas seus próprios dados
- Service Role Key usada apenas no backend (nunca exposta ao cliente)
- Upload de arquivos limitado a 20 MB
- CORS configurado (ajuste `origin` para produção)
