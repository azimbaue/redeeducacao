# Inventário de recursos estáticos

| Local | Conteúdo |
| --- | --- |
| `public/brand` | Logomarca oficial local |
| `public/images` | Hero, coberturas de áreas e capas de cursos |
| `src/app/icon.png` | Ícone de navegação reaproveitado de `img/ico.png` |
| `img` | Originais de trabalho fora da raiz pública. `img/logo.png` tem o mesmo SHA-256 da cópia pública |
| Dependências Fontsource | Montserrat e Open Sans servidas pelo próprio aplicativo |

Foram inventariados 128 recursos públicos, com 3.683.893 bytes após a correção. São 102 PNG, 18 JPG, 4 JPEG e 4 WebP. Os nomes seguem o padrão de minúsculas com hífens. A verificação dos caminhos literais com distinção de maiúsculas encontrou apenas `/brand/logo.webp`, alternativa opcional cuja existência já é verificada. A aplicação usa `/brand/logo.png`.

Os caminhos persistidos foram preservados para manter a compatibilidade com cursos já cadastrados. O Next.js gera versões responsivas das capas locais conforme a largura solicitada. As capas são carregadas sob demanda e mostram o ícone de livro em caso de falha. O hero local conserva a prioridade de carregamento. Imagens remotas cadastradas continuam carregadas pelo navegador a partir da origem configurada, e as URLs em uso no Storage exigem conferência na homologação.

O arquivo `curso-introducao-a-informatica-kids.png` continha HTML. A URL original agora serve um PNG de 640 × 427 gerado da capa de tecnologia já usada no catálogo. A versão anterior está no checkpoint local.

A logomarca local ganhou versões responsivas geradas pelo Next.js. Seu formato e tamanho de exibição foram mantidos. O hero recebe prioridade alta de download.
