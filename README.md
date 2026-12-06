# Rede Educação
Site comercial de cursos profissionalizantes. Next.js App Router, TypeScript, React, Tailwind CSS e Supabase.

## Estrutura

- `src/app` contém páginas, APIs, metadados e painel administrativo.
- `src/components` contém a interface. `src/lib` contém regras e integração com Supabase.
- `public` contém imagens e marca. `supabase/migrations` contém o esquema e as permissões.
- `scripts/import` contém ferramentas e dados de revisão editorial. `tests` contém testes de lógica, banco e navegador.

## Executar na raiz do projeto

~~~powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
~~~

Abra http://localhost:3000. Sem credenciais, a home, as rotas institucionais, a navegação por áreas e a matrícula pelo WhatsApp funcionam. Em desenvolvimento sem Supabase, o catálogo exibe a prévia do portfólio. O build de produção exibe os cursos aprovados no Supabase.

## Supabase de desenvolvimento

1. Preencha URL e chave pública no .env.local. Configure um projeto separado para testes e outro para produção.
2. Aplique as migrations em ordem pelo fluxo oficial do Supabase. Crie um usuário administrador em Authentication e cadastre seu identificador como proprietário pelo SQL Editor com uma sessão privilegiada.

~~~sql
insert into public.admin_profiles (user_id, role)
select id, 'owner' from auth.users where email = 'email administrativo cadastrado';
~~~

3. Abra /admin. Cadastre as informações legais, o portal, a marca oficial e os banners em Configurações. A logomarca local está em public/brand/logo.png e pode ser substituída por uma imagem oficial em Configurações. A fotografia de prévia veio da referência do briefing e deve ser validada para uso comercial ou substituída por banner autorizado.
4. Revise o arquivo scripts/import/portfolio-revisao.json em relação ao portfólio contratado, importe os registros autorizados ou cadastre os cursos. Revise título, áreas, duração, aulas, condições, conteúdo e direitos de uso antes de publicar.
5. Para ativar a coleta de interessados, configure SUPABASE_SERVICE_ROLE_KEY, um LEAD_RATE_LIMIT_SECRET aleatório e o texto da política de privacidade. Mantenha os dois segredos no servidor.
6. Para Google Analytics, GTM e Meta Pixel, configure IDs válidos e verifique consentimento e eventos no ambiente de testes. Se GTM e GA4 estiverem configurados, o contêiner GTM deverá carregar as tags do GA4.

## Publicação sob autorização

Consulte [DEPLOY.md](DEPLOY.md), [SERVER_REQUIREMENTS.md](SERVER_REQUIREMENTS.md), [MIGRATION.md](MIGRATION.md) e [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md).

Importe o repositório na Vercel, configure as variáveis para cada ambiente, defina NEXT_PUBLIC_SITE_URL com o domínio HTTPS, revise os textos legais e valide os provedores de pagamentos, as permissões do Supabase e os fluxos com dados reais. O sitemap e a URL canônica dependem do domínio configurado. Conecte o Search Console após comprovar a propriedade do domínio. Consulte [TEST_REPORT.md](TEST_REPORT.md) para o estado dos testes e [TASKS.md](TASKS.md) para as dependências de publicação.

## Verificação

~~~powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
~~~

Playwright usa o Chrome instalado no caminho padrão do Windows ou seu Chromium gerenciado. Se necessário, instale este último com npx playwright install chromium. Os testes usam o build local na porta 3100 e gravam evidências em test-results.
