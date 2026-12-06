# Arquitetura
O App Router separa as rotas públicas do painel. Layout e páginas consultam o Supabase no servidor. A função public_catalog retorna os campos públicos de cursos ativos e as relações necessárias. A busca e os filtros operam no navegador sobre essa projeção. A revalidação usa a tag catalog após mutações no painel e um intervalo de 60 segundos para alterações externas.

O painel usa Supabase Auth com sessão em cookies e verificação de usuário no servidor. Actions e políticas no banco aplicam as permissões. As operações que alteram curso e currículo, registram lead com consentimento ou importam registros são transacionais. O upload usa um bucket de imagens públicas com MIME e tamanho limitados.

A matrícula começa pelo WhatsApp quando o checkout está desabilitado. A administração registra a confirmação manualmente. O modelo de dados prevê referência externa única para futura confirmação por webhook. Conectores de pagamento deverão verificar a assinatura e vincular a confirmação ao pedido persistido.

URLs, textos institucionais e opções comerciais são gerenciados pelo painel. Métricas de tráfego dependem de consentimento e dos provedores configurados.
