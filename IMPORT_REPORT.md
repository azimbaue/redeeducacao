# Relatório de catálogo interno
Consulta pública em 28/11/2026. A página pública de referência exibiu uma tabela de **132 linhas de cursos**, incluindo uma linha incompleta, e um botão de exportação para Excel. Dos 132 registros, 131 têm código e todos esses códigos são distintos. Foram observadas 18 categorias de origem. A listagem pública não exibiu navegação de páginas. As linhas incluem variantes como Fast, Kids e V2, categorias, códigos, carga horária, aulas, datas e links de detalhe e demonstração. A página de parceiros não forneceu dados legíveis no acesso público. As páginas individuais consultadas tiveram resultados mistos, incluindo tempo esgotado.

Foram identificados na lista os 12 títulos propostos para destaque no briefing. A presença na lista pública não comprova que a Rede Educação contratou ou pode publicar a formação. Os dados foram preparados em arquivo local para revisão e ainda aguardam importação no Supabase. Use a exportação do portfólio contratual e revise cobertura, condições, módulos, certificação e direitos de uso antes de publicar.

Fontes internas consultadas. [Listagem pública](https://ouromoderno.com.br/lista-de-cursos/?order=1-asc) · [Portal de parceiros](https://parceiros.ouromoderno.com.br/cursos)

## Prévia e arquivo de revisão

A prévia de desenvolvimento sem credenciais usa 131 registros com código, título, duração e quantidade de aulas. As categorias comerciais foram mapeadas para a navegação da Rede Educação. After Effects CC ficou fora do lote porque a listagem não informa seu código, sua duração ou o número de aulas. O [arquivo de revisão](scripts/import/portfolio-revisao.json) está pronto para o importador. As capas são fotografias ilustrativas geradas por área. Em produção, o catálogo usa os cursos aprovados no Supabase.

### Capas ilustrativas

Geradas pela ferramenta integrada image_gen e convertidas para WebP em public/images. As quatro capas representam formação geral, gestão, tecnologia e saúde. As solicitações foram de fotografias editoriais 3:2 com estudantes adultos brasileiros, luz natural e detalhes em azul-marinho e vermelho. Os temas foram sala de formação com notebooks, exercício em planilha, laboratório de tecnologia e discussão de um caso em sala de saúde. As imagens foram solicitadas sem marcas, texto ou marca-d'água.

## Formato aceito no painel
O painel recebe JSON. Para uma exportação Excel autorizada, salve a planilha como CSV UTF-8 e execute o conversor local. Ajuste os parâmetros de coluna conforme o cabeçalho. A coluna opcional Categorias comerciais recebe slugs separados por vírgula.

~~~powershell
node scripts/import/converter-catalogo.mjs exportacao.csv catalogo.json portfolio-licenciado
~~~

O conversor relata linhas sem código ou título para revisão manual. O código é obrigatório e os campos ausentes podem ficar nulos. Não inclua demonstrações, marcas, contatos ou URLs da fornecedora em campos públicos. Este exemplo descreve o formato e usa dados sintéticos.

~~~json
{
  "source": "identificador-interno-da-exportacao",
  "records": [
    {
      "external_code": "EXEMPLO-01",
      "title": "Título autorizado do curso",
      "duration_hours": "7,5",
      "lesson_count": 5,
      "version": null,
      "categories": ["informatica-e-tecnologia"],
      "source_updated_at": null
    }
  ]
}
~~~

Também é possível usar duration_minutes. O importador rejeita colisões de códigos ou slugs no lote. Usa o par fonte e código para atualizar o registro privado e relata alterações para revisão. Cursos novos ficam em revisão. Valores comerciais e descrição editorial já cadastrados são preservados. Títulos que geram slugs já usados por outra origem exigem resolução no arquivo ou no painel antes de repetir a importação.
