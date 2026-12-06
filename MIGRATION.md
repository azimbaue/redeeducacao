# Migração, backup e restauração

1. Registre a versão do código, as migrations aplicadas, a versão do PostgreSQL, as configurações do provedor e o inventário de arquivos do Storage. Guarde segredos no gerenciador de credenciais.
2. Gere um backup protegido do banco e exporte separadamente os objetos do Storage, preservando bucket, caminho, tipo e permissões. Backups do banco incluem metadados do Storage. Copie `public/` junto com o código.
3. Em instalação vazia, aplique as migrations numeradas em ordem pelo Supabase CLI vinculado ao projeto de homologação. Em transferência de um projeto ativo, siga o fluxo de exportação e restauração do Supabase para recuperar esquema, papéis e dados. Concilie o histórico de migrations antes de executar novas alterações. [Guia de migração do Supabase](https://supabase.com/docs/guides/platform/migrating-within-supabase)
4. Transfira os objetos e valide URLs persistidas, usuários Auth e seus perfis, políticas RLS, contagens de cursos, matrículas e consistência referencial. Se o host do Storage mudar, atualize as referências por meio de uma migração revisada e testada. Verifique sessão, URLs de redirecionamento de Auth e recuperação de senha.
5. Restaure primeiro em uma instância isolada e valide os fluxos. Para o corte, faça um backup final e coordene a pausa de gravações. Mantenha a instância anterior e o build anterior disponíveis. Em reversão, restaure a configuração e o apontamento anterior e reconcilie as gravações ocorridas após o corte antes de reabrir o serviço.

Para separar papéis, esquema e dados com a CLI, execute os comandos abaixo em uma pasta protegida, após confirmar que o vínculo aponta para a origem.

```sh
supabase db dump --linked --role-only -f roles.sql
supabase db dump --linked -f schema.sql
supabase db dump --linked --data-only --use-copy -f data.sql
```

Para importar em projeto isolado, use o procedimento oficial na ordem papéis, esquema e dados e configure a conexão do PostgreSQL por um mecanismo seguro do cliente. Interrompa no primeiro erro, inspecione o resultado e confira o histórico de migrations antes de vincular o aplicativo ao destino. Em instalações novas, use `supabase db push --linked` após conferir o projeto vinculado.
