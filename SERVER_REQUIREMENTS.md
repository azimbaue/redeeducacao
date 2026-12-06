# Requisitos de servidor

- Use Node.js 24, versão selecionada pela CI, com npm e instalação a partir de `package-lock.json`. Instale no sistema de destino para obter binários nativos compatíveis de Next.js, Lightning CSS e Sharp.
- A aplicação usa Supabase Auth e PostgreSQL gerenciado pelo Supabase. Confirme a versão da instância com `SHOW server_version;` e use ferramentas de backup compatíveis.
- Permita saída HTTPS para o Supabase e para as integrações habilitadas. Termine TLS no provedor ou proxy reverso.
- Reserve espaço para dependências, build, cache e logs. Em hospedagem própria, dimensione memória e disco com um build e teste de carga no destino. A otimização de imagens e a revalidação usam o cache do Next.js. Garanta escrita nas áreas de cache para o usuário do processo.
- Restrinja o acesso a segredos e backups. Use conta de serviço sem privilégios administrativos no sistema. Defina limites de requisição no proxy compatíveis com importações administrativas de até 6 MB, com margem para a codificação do formulário.
