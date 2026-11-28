# LumenAI 3.0.0_RC1

MCE1809 — PWA offline-first. Publique todos os arquivos na raiz de um repositório GitHub Pages. Abra por HTTPS ou localhost. Primeiro acesso online para cache.

- Backups AES-GCM com senha independente; importação legada; fila de gravação; cache isolado por escopo.
- Memória com normalização de acentos e ranking; cálculo seguro com precedência e parênteses; /Context.
- AISGO 4.0 integrado; Carbon/Cobalt/Advance; worker cancelável; comando Training; catálogo dos três plugins sem execução de código desconhecido.
- Importação local de textos e códigos como memória; barra lateral recolhível; interface responsiva.
- Contrato para adaptador neural local confiável; contexto limitado; /Neural informa ausência de pesos.
- Política CSP restritiva; limpeza visual da sessão; identificação da versão; testes de integração dos comandos.
- Cadastro sem sobrescrever conta existente em caso de corrida; limites explicitados na interface; consolidação da plataforma de fábrica.

Luminous usa regras e recuperação de memória, não um LLM treinado. AISGO é procedural até receber modelo real. LumenWork e LumenSync ainda não implementados; não há sincronização de contas. Não use dados sensíveis antes de auditoria. Testes Node: `node --experimental-default-type=module --test tests.mjs`.

## LumenWork 1.0.0
Aba Work: projetos de texto, editor, modelos e ZIP STORE/DEFLATE; leitura STORE/DEFLATE. Projetos são parte da conta criptografada e do backup. Limite 4 MiB de projetos, ZIP 32 MiB. Sem execução de código ou modelo neural. Testes de navegador e persistência integrada pendentes.

LumenWork 3.0.0 integrado. Testes do módulo em LUMENWORK-TESTES.json. Navegador, persistência e service worker não validados nesta revisão.

## LumenSync 2.0.0
Leia LUMENSYNC-README.md e execute lumensync-schema.sql em seu projeto Supabase. O aplicativo continua offline quando não se solicita sincronização. Não inclui credenciais nem servidor provisionado.
