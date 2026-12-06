# Rede Educação

Execute os comandos na raiz. As rotas Next.js estão em src/app, a home em src/app/(public)/page.tsx, os componentes em src/components, as regras e persistência em src/lib, os assets em public, as migrations em supabase/migrations e os testes em tests.

Use npm ci para instalar, npm run dev para trabalhar, npm run lint e npm run typecheck para verificar. Execute npm run build antes de npm test. Testes unitários, de integração PostgreSQL e de navegador têm a extensão .spec.ts. Para um arquivo específico, use npm test -- seguido pelo caminho do arquivo.

Mantenha comentários e conteúdo públicos em português brasileiro. Mantenha dados privados de origem fora de src/components e dos retornos públicos. Use commits curtos e descritivos. Relate alterações e evidências de verificação em PRs.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
