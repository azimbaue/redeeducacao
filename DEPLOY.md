# Implantação da Rede Educação

O projeto usa Next.js App Router com execução no servidor, Supabase Auth e PostgreSQL. Use um serviço com suporte a Next.js, como Vercel ou Netlify, ou um VPS com Node.js. Um plano da Hostinger, HostGator ou cPanel precisa oferecer execução Node.js compatível, instalação via npm, build e processo persistente. A raiz do aplicativo deve ficar fora de `public_html`. Veja o [guia oficial de implantação do Next.js](https://nextjs.org/docs/app/getting-started/deploying).

Na Hostinger, use o recurso Web App com o preset Next.js e Node.js 24. Em outros painéis, confirme os recursos do plano e teste o aplicativo completo em homologação. [Guia de Node.js da Hostinger](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)

1. Use o repositório como origem num provedor gerenciado ou extraia `DEPLOY_READY/redeeducacao-node.zip` numa pasta exclusiva da aplicação no servidor. O ZIP contém o código necessário para compilar no sistema de destino.
2. Configure as variáveis de `.env.example` no provedor ou em `.env.local` na raiz da aplicação. Separe homologação de produção. As variáveis públicas precisam estar disponíveis antes do build. Cadastre a chave de serviço e o segredo de limitação somente no servidor, caso habilite leads e métricas internas.
3. Prepare o Supabase conforme [MIGRATION.md](MIGRATION.md). Cadastre o administrador e confira os cursos aprovados, contatos, textos legais, banners e integrações no painel.
4. Execute `npm ci` e `npm run build`. Para hospedagem própria, mantenha `npm start -- --hostname 127.0.0.1 --port 3000` sob um gerenciador de processos. Na hospedagem gerenciada, use a integração Next.js do provedor e o diretório de build padrão.
5. Em VPS, aponte o domínio ao proxy reverso, instale o certificado TLS, redirecione HTTP para HTTPS e encaminhe todas as rotas ao processo Node.js preservando o host e o protocolo encaminhados. Em serviço gerenciado, vincule o domínio e valide o certificado emitido pelo provedor.
6. Para homologação, restrinja o acesso no provedor e deixe `NEXT_PUBLIC_SITE_URL` vazia. No lançamento autorizado configure o domínio HTTPS canônico e recompile. Valide o sitemap, robots, cabeçalhos, imagens, recarga de rotas internas, preços, WhatsApp, login administrativo e integrações configuradas.
