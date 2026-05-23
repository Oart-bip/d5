# Gerenciador de Tarefas — Back-end

> Etapa 2: Modelagem de Banco de Dados (DER) e Back-end inicial com NestJS + Prisma ORM

## Stack

- **NestJS** v10 — framework modular Node.js
- **Prisma ORM** v5 — acesso ao banco de dados
- **PostgreSQL** — banco de dados relacional
- **TypeScript** — linguagem principal
- **JWT + bcryptjs** — autenticação

---

## Configuração

### 1. Instalar dependências

```bash
npm install
```

### 2. Variáveis de ambiente

Copie o arquivo de exemplo e preencha:

```bash
cp .env.example .env
```

Edite o `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager"
JWT_SECRET="sua-chave-secreta-aqui"
JWT_EXPIRES_IN="7d"
```

### 3. Criar banco e aplicar migration

```bash
npx prisma migrate dev --name init
```

### 4. Iniciar servidor

```bash
npm run start:dev
```

Servidor disponível em: `http://localhost:3000`

---

## Endpoints

### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/auth/register` | Cria novo usuário |
| POST | `/auth/login` | Retorna JWT |

### Projetos
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/projects` | Lista projetos |
| POST | `/projects` | Cria projeto |
| GET | `/projects/:id` | Busca projeto |
| PUT | `/projects/:id` | Atualiza projeto |
| DELETE | `/projects/:id` | Remove projeto |

### Tarefas
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/tasks?projectId=1` | Lista tarefas do projeto |
| POST | `/tasks` | Cria tarefa |
| GET | `/tasks/:id` | Busca tarefa |
| PUT | `/tasks/:id` | Atualiza tarefa |
| DELETE | `/tasks/:id` | Remove tarefa |

---

## Estrutura do Projeto

```
src/
├── app.module.ts
├── main.ts
├── prisma/
│   ├── prisma.module.ts
│   └── prisma.service.ts
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── dto/
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts
│   └── users.service.ts
├── projects/
│   ├── projects.module.ts
│   ├── projects.controller.ts
│   ├── projects.service.ts
│   └── dto/
└── tasks/
    ├── tasks.module.ts
    ├── tasks.controller.ts
    ├── tasks.service.ts
    └── dto/
```

## Extras

```bash
# Visualizar banco de dados no browser
npx prisma studio

# Gerar client após mudanças no schema
npx prisma generate
```
