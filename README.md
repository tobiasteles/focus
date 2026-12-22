# Focus

Assistente pessoal de organização e produtividade, pensado para TDAH: pouca carga mental,
sem culpa por atrasos, com captura rápida e IA (GroqCloud) que só propõe, você confirma.

Status: **Etapa 1: Fundação** (autenticação, banco, design system, PWA básico).
Roadmap em [`docs/roadmap.md`](docs/roadmap.md), decisões em [`docs/adr`](docs/adr).

## Requisitos

Node 22.12+ (recomendado: a 22 mais recente), Docker (para o PostgreSQL local) e Git.

## Rodando localmente

```bash
npm install
cp .env.example .env.local          # Windows (PowerShell): copy .env.example .env.local
# edite BETTER_AUTH_SECRET (ex.: openssl rand -base64 32)
npm run db:up                       # sobe o PostgreSQL em Docker
npm run db:migrate                  # cria as tabelas
npm run dev                         # http://localhost:3000
```

Crie sua conta em `/criar-conta`. Depois, defina `ALLOW_SIGNUP=false` no `.env.local` para fechar o cadastro.

## Comandos

| Comando                           | O que faz                         |
| --------------------------------- | --------------------------------- |
| `npm run lint` / `npm run format` | Verifica / corrige estilo (Biome) |
| `npm run typecheck`               | Checa tipos                       |
| `npm test`                        | Testes (Vitest)                   |
| `npm run build`                   | Build de produção                 |
| `npm run db:generate`             | Gera migração após mudar o schema |
| `npm run db:studio`               | Interface visual do banco         |

## Estrutura

- `src/app`: rotas (`(auth)` login/cadastro, `(app)` área logada, `api`)
- `src/components`: UI (`ui/` no estilo shadcn) e componentes do Focus
- `src/server`: banco (`db/`), autenticação (`auth/`); IA e integrações entram nas próximas etapas
- `drizzle/`: migrações SQL versionadas
