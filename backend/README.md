# SGW Pro — Backend API

Sistema de licenciamento automotivo para equipamentos FCA/SGW.  
FastAPI · MongoDB · JWT · Python 3.12

---

## Estrutura

```
backend/
├── app/
│   ├── main.py              # Entry point, middlewares, routers
│   ├── core/
│   │   ├── config.py        # Configuração via .env (pydantic-settings)
│   │   ├── database.py      # Conexão Motor/MongoDB + índices
│   │   ├── security.py      # JWT, bcrypt, geração de chave/hash
│   │   └── deps.py          # FastAPI dependencies (get_current_user)
│   ├── models/
│   │   ├── user.py          # UserInDB
│   │   └── license.py       # LicenseInDB
│   ├── schemas/
│   │   ├── auth.py          # Login/Register/Token schemas
│   │   └── license.py       # LicenseCreate/Update + validação CPF/CNPJ
│   └── routers/
│       ├── auth.py          # POST /login, /register, /refresh, /logout, GET /me
│       ├── users.py         # GET /users, PATCH /users/{id}
│       └── licenses.py      # CRUD completo + /verify
├── tests/
│   └── test_security.py     # Testes de segurança e validação
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── frontend_api_client.js   # Cliente JS para o React (substitui localStorage)
```

---

## Configuração rápida

### 1. Clonar e configurar ambiente

```bash
cp .env.example .env
# Edite .env com sua SECRET_KEY e MONGO_URL
```

Gere uma `SECRET_KEY` segura:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 2. Subir com Docker Compose (recomendado)

```bash
docker compose up --build
```

API disponível em: http://localhost:8000  
Swagger UI: http://localhost:8000/api/docs

### 3. Sem Docker (dev local)

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

---

## Endpoints principais

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/v1/auth/register` | — | Criar conta |
| POST | `/api/v1/auth/login` | — | Login → tokens |
| POST | `/api/v1/auth/refresh` | — | Renovar access token |
| POST | `/api/v1/auth/logout` | — | Invalidar refresh token |
| GET | `/api/v1/auth/me` | Bearer | Dados do usuário atual |
| POST | `/api/v1/licenses` | Bearer | Criar licença |
| GET | `/api/v1/licenses` | Bearer | Listar (paginado) |
| GET | `/api/v1/licenses/{id}` | Bearer | Detalhe |
| PATCH | `/api/v1/licenses/{id}` | Bearer | Atualizar campos |
| POST | `/api/v1/licenses/{id}/revoke` | Admin | Revogar |
| POST | `/api/v1/licenses/verify` | — | Verificar autenticidade |
| GET | `/api/health` | — | Health check |

---

## Segurança implementada

- **JWT** com access token (60 min) + refresh token opaco (7 dias) com rotação
- **bcrypt** para hash de senhas com salt automático
- **HMAC-SHA256** para hash de validação de licenças (gerado no servidor)
- **CSPRNG** (`secrets.token_bytes`) para geração de chaves de licença
- **CORS** configurável por variável de ambiente (sem wildcard em produção)
- **Timing-safe** no login (sempre executa bcrypt para evitar user enumeration)
- **Operador vs Admin**: operadores só acessam suas próprias licenças
- **Senha SGW nunca é recebida nem armazenada** no backend

---

## Testes

```bash
pip install pytest pytest-asyncio
pytest tests/ -v
```

---

## Variáveis de ambiente

| Variável | Obrigatória | Padrão | Descrição |
|----------|-------------|--------|-----------|
| `SECRET_KEY` | ✅ | — | Chave HMAC para JWT e hash de licença |
| `MONGO_URL` | ✅ | — | URI de conexão MongoDB |
| `DB_NAME` | — | `sgwpro` | Nome do banco |
| `ENVIRONMENT` | — | `development` | `development` ou `production` |
| `CORS_ORIGINS` | — | `["http://localhost:3000"]` | Lista JSON de origens permitidas |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | — | `60` | Validade do access token |
| `REFRESH_TOKEN_EXPIRE_DAYS` | — | `7` | Validade do refresh token |
| `LICENSE_PREFIX` | — | `SGW` | Prefixo das chaves de licença |
