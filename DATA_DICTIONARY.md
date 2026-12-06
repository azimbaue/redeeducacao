# Dicionário de dados

| Tabela | Conteúdo |
| --- | --- |
| courses | Título, slug, conteúdo editorial, duração em minutos, aulas, preço em centavos, metadados, indicação de matrícula com responsável, destaque e estado review, active ou inactive |
| categories, course_categories | Áreas ordenáveis e relação de muitos para muitos |
| course_modules, course_lessons | Currículo ordenado |
| private_course_sources | Código, identificador da fonte e versão mais recente do registro, acessíveis à edição autorizada |
| leads | Solicitações de contato, identificação, curso, origem, atendimento e status |
| enrollments | Status de matrícula, vínculo ao contato e possível referência do checkout |
| promotions | Preço, curso, janela de vigência e ativação |
| testimonials, faqs | Conteúdo editorial e estado de publicação |
| site_settings | Configurações públicas institucionais, comerciais e IDs de rastreamento |
| media_assets | Caminho e descrição de imagens públicas |
| admin_profiles | Vínculo ao usuário Supabase e função |
| audit_logs | Identidade administrativa, tabela, operação e data da alteração |
| import_logs | Totais e histórico privado de alterações de cada importação |
| consent_records | Finalidade do consentimento, versão da política e vínculo ao lead |
| course_metrics, metric_windows | Totais diários consentidos e chaves temporárias de deduplicação |
| lead_rate_limits | Chave pseudonimizada e contador por janela |

As credenciais pertencem ao ambiente. O RPC público projeta os campos explicitamente selecionados e não entrega códigos externos ou payloads privados.
