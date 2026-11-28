# LumenSync 2.0.0 Factory RC1 — MCE1809
Plugin opcional para LumenAI. Sincronização manual e envio automático conservador (somente quando revisão conhecida e dados locais alterados). Não há mesclagem automática nem transferência incremental; cada snapshot contém conversas, notas, configurações e projetos, incluindo imagens salvas nos dados. Não transfere senhas locais.

## Configuração
1. Crie um projeto Supabase próprio. Habilite confirmação de e-mail e configure Site URL para o endereço publicado do LumenAI; revise SMTP e limites de cadastro. Execute lumensync-schema.sql uma vez no SQL Editor. Não desative RLS.
2. Publique os arquivos do ZIP integrado do LumenAI na raiz do GitHub Pages. Abra Sincronização e informe URL HTTPS oficial e chave sb_publishable_ (nunca service_role ou chave secreta).
3. Crie uma conta local no primeiro dispositivo. Cadastre a conta online e confirme o e-mail. Entre online, escolha uma frase forte de criptografia independente (mínimo 12 caracteres), faça o primeiro envio manual.
4. No segundo dispositivo crie/desbloqueie uma conta local, entre na mesma conta online e informe a mesma frase. Consulte o estado e baixe o snapshot após confirmar substituição. Faça backup local antes de baixar.
5. Para conflitos, exporte um backup criptografado pela aba Memória antes de baixar a versão remota e incorporar manualmente as alterações. Não há merge automático. O envio automático só funciona enquanto a página e sessão estiverem ativas, e nunca baixa dados.

## Segurança e limites
AES-GCM 256, PBKDF2 SHA256 600 mil iterações, salt e IV aleatórios por snapshot, AAD vinculada ao usuário e à revisão. RLS por auth.uid(), acesso público revogado, comparação de revisão em PATCH e conflito de INSERT. Tokens e frase automática apenas em memória; desconexão local não revoga tokens no servidor. Sem recuperação da frase. A senha online é enviada ao Supabase por HTTPS para autenticação, não faz parte do snapshot. Limite 8 MiB de JSON em texto claro. Sem compressão de rede nesta versão. O servidor conhece identidade, tamanho, revisão e horário. O navegador/origem comprometidos podem ler dados desbloqueados. Não use dados sensíveis antes de auditoria. Uma conta local vinculada não pode trocar de identidade online sem criar outra conta local ou restaurar backup deliberadamente. RLS não impede o próprio usuário autenticado de modificar seu registro diretamente. Não há proteção contra rollback malicioso do servidor, nem histórico remoto. Não há gerenciamento remoto de dispositivos.

## Testes
Node 22: `node --test tests.mjs`. HTTP e banco simulados; criptografia real. SQL/RLS, e-mail, execução de UI, instalação PWA e sincronização real ainda não homologados. Não há treinamento neural no LumenSync.
