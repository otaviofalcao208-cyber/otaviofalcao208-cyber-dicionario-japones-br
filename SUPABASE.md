# Sincronização opcional (Kotoba v259)

A aplicação funciona sem conta. Sincronização não é hospedada pelo GitHub Pages; você precisa de seu próprio projeto Supabase.

1. Crie um projeto em https://supabase.com/ e entre no SQL Editor.
2. Execute o arquivo `supabase/schema.sql` neste projeto. A tabela e função são separadas de versões anteriores; as políticas restringem cada usuário ao próprio ID.
3. Em Authentication, permita login por e-mail e senha. Mantenha a confirmação de e-mail ativa e configure o URL do site Kotoba e o SMTP quando necessário. 
4. Copie o URL HTTPS do projeto e a chave **publishable** (ou a chave legada **anon**, nunca service_role, secret ou senha de banco). No Kotoba, abra Configurações > Conta, preencha os campos e crie/entre na sua conta.
5. Confirme o e-mail quando solicitado e faça login. Exporte um backup antes de sincronizar pela primeira vez. Pressione **Sincronizar agora**.
6. Repita no computador e celular usando o mesmo projeto e a mesma conta. Faça nova sincronização após estudar ou editar offline.

## Como funciona

- Catálogo padrão não é enviado. Só registros pessoais: alterações/fichas próprias, exclusões, favoritos, revisões antigas preservadas, progresso de escrita.
- Dados locais e remotos são mesclados por registro com relógio monotônico. Alterações independentes não conflitam; no mesmo registro, a versão mais recente prevalece (relógio do aparelho influencia). A exclusão é registrada como tombstone.
- O login usa Supabase Auth HTTPS. A chave pública fica local; a sessão permanece na aba e a senha não é salva. RLS impede leitura/escrita entre contas. Não reutilize uma instalação com dados pessoais de outra conta sem exportar e separar os dados.
- Não há transmissão automática: pressione sincronizar explicitamente. Repetir a ação é idempotente. Se um lote falhar, os dados locais permanecem e os lotes enviados anteriormente podem ser reenviados.
- Antes de mesclar, o app cria pontos de recuperação em IndexedDB. Backups JSON continuam essenciais. O histórico e o tema são locais; podem ser transportados em exportações.
- Esta versão inclui código e SQL de integração, não um Supabase previamente provisionado. Teste ponta a ponta com duas contas separadas e dois dispositivos, inclusive offline e reentrada, antes de divulgar publicamente.

Documentação: https://supabase.com/docs/guides/auth/passwords ; https://supabase.com/docs/guides/getting-started/api-keys ; https://supabase.com/docs/guides/database/postgres/row-level-security
