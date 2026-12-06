# Auditoria e testes de publicação

Verificação em 30/11/2026 com Node.js 26.13.1, Next.js 16.4.6, Chrome e PostgreSQL em memória via PGlite. A CI seleciona Node.js 24.

## Diagnóstico e correções

- O projeto usa Next.js App Router, React, TypeScript e Tailwind CSS. O Supabase fornece PostgreSQL, Auth e Storage. O catálogo de produção depende dos registros aprovados no banco.
- A pasta chegou sem diretório Git. O checkpoint local `redeeducacao-checkpoint.tar.gz` registra o estado do código antes das alterações. Guarde-o em local privado.
- A revisão identificou uma imagem com HTML, logomarca e capas entregues no tamanho original e ícone de navegador ausente. Foi mantido o caminho público da capa e reutilizado o desenho da categoria. Os caminhos públicos são compatíveis com os registros existentes. [Relatório de recursos](ASSETS_REPORT.md)
- O plano adotado foi corrigir os recursos, manter os valores cadastrados, validar a compilação local e gerar um pacote de código com o lockfile para o servidor de destino.

## Resultados

| Verificação | Resultado |
| --- | --- |
| Instalação a partir do lockfile | Concluída com cache local após encerrar o servidor de desenvolvimento |
| Lint, tipos e build de produção | Aprovados |
| Suíte com navegador e banco em memória | 17 testes aprovados |
| Responsividade | Home, catálogo e matrícula em 320, 375, 390, 414, 768, 1024, 1366, 1440 e 1920 px, sem rolagem horizontal |
| Curso dinâmico com Supabase simulado | Nove larguras, recarga direta, capa, preço promocional e botão com nome do curso na mensagem do WhatsApp |
| Imagens | 128 arquivos decodificados e conferidos via HTTP |
| Axe na home | Zero ocorrências nas verificações automatizadas WCAG A e AA em 390 e 1440 px |
| Auditoria do registro npm | Zero vulnerabilidades reportadas. O registro marcou o ESLint 9 como obsoleto |
| Bundle entregue ao navegador | Busca por marcadores de credenciais e de origem privada sem correspondências em .next/static |

O teste de navegador percorreu a home, o catálogo, uma categoria, as seis páginas institucionais, a matrícula e a entrada da administração. Verificou carregamento de fontes e imagens, ícone, geração de WebP, erros JavaScript, respostas HTTP e destino dos links de WhatsApp.

A suíte inclui busca, filtros, FAQ, menu móvel, 404 para curso inexistente e robots.txt. Sem sessão, a seção administrativa redireciona e a exportação retorna 403. A API de leads foi verificada quanto a origem e validação. O teste das três migrations cobre permissões, importação idempotente, publicação, consentimento, limitação de envios e matrícula manual. A implementação de métricas foi revisada. O sitemap depende do domínio público configurado.

## Lighthouse 13.6.0 na home

| Perfil | Performance | Acessibilidade | Boas práticas | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Mobile](docs/evidencias/lighthouse/home-mobile.json) | 92 | 100 | 100 | 66 | 2,8 s |
| [Desktop](docs/evidencias/lighthouse/home-desktop.json) | 100 | 100 | 100 | 66 | 0,6 s |

O robots.txt local bloqueia indexação quando o domínio público está ausente. A rastreabilidade foi o item reprovado em SEO. Repita a medição após configurar o domínio HTTPS autorizado. O LCP foi medido em laboratório.

## Capturas de navegador

| Página | Desktop | Mobile |
| --- | --- | --- |
| Início | [1440 px](docs/evidencias/home-1440.png) | [390 px](docs/evidencias/home-390.png) |
| Cursos | [1440 px](docs/evidencias/cursos-1440.png) | [390 px](docs/evidencias/cursos-390.png) |
| Matrícula | [1440 px](docs/evidencias/matricula-1440.png) | [390 px](docs/evidencias/matricula-390.png) |
| Curso com dados de teste | [1440 px](docs/evidencias/curso-homologacao-1440.png) | [390 px](docs/evidencias/curso-homologacao-390.png) |

## Homologação pendente

Confirmar catálogo aprovado e política de R$ 10 por hora com eventuais promoções e ajustes cadastrados, direitos de uso das imagens, domínio HTTPS, versão da instância PostgreSQL, backup e restauração, Auth e Storage, funções do painel com sessão, formulário com persistência, portal, checkout, analytics e fluxo externo do WhatsApp. Os links do WhatsApp foram verificados localmente pelo destino e pela mensagem. [Checklist de produção](PRODUCTION_CHECKLIST.md)
