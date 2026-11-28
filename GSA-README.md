# GSA — Google Search Auto (LAgent PM 2.3)

A Wikipédia continua sendo a fonte pública consultada automaticamente, com cache local. O GSA aceita um gateway de pesquisa autorizado, mas não inclui uma conta, chave de API ou serviço Google provisionado. Sem gateway, oferece um link de busca Google; não lê a página de resultados nem contorna proteções de acesso.

## Configuração opcional

1. Contrate/configure, se disponível, um provedor cuja API e termos permitam as buscas desejadas. O gateway precisa existir e ser operado por você ou um provedor de confiança. Consulte cotas, preço, licenças e regras de retenção. Não há garantia de uma API Google gratuita e ilimitada.
2. Publique um gateway HTTPS na mesma origem do aplicativo (caminho terminando em `/gsa`), ou uma Edge Function Supabase no endereço `https://SEU-PROJETO.supabase.co/functions/v1/lumen-gsa`. No GitHub Pages estático, o endpoint precisa de um serviço externo; o Pages não executa funções de servidor.
3. O servidor deve validar a autenticação, limitar requisições, aceitar apenas os tipos de busca previstos e nunca aceitar URLs arbitrárias para download. Configure CORS para a origem do aplicativo. Guarde credenciais do provedor apenas no servidor, não no GitHub ou JavaScript público.
4. Na aba Plugin do LumenAI, informe o endpoint do gateway e, se necessário, seu token de acesso de sessão (não a chave do provedor). O token permanece em memória e é apagado ao desconectar ou sair da conta. Alternativamente, configure somente o endereço público em `gsa-config.js` antes de publicar.

## Contrato do gateway

Requisição GET com parâmetros `q` (assunto público, até 200 caracteres) e `kind` (`sites`, `images`, `videos`, `news`). Pode receber `Authorization: Bearer <token de sessão>`. Resposta HTTP 200 em JSON, limitada a 250 kB, sem redirecionamento, contendo até 10 referências. Exemplo fictício de formato (não é resultado de pesquisa):

```json
{"allowStorage":true,"results":[{"title":"Título do material","url":"https://example.org/material","excerpt":"Trecho reutilizável do material de origem.","license":"CC BY 4.0","attribution":"Autor do material","allowStorage":true}]}
```

O aplicativo só adiciona trechos à biblioteca GSA quando a resposta e cada registro autorizam expressamente armazenamento, a licença está na lista aceita e há atribuição. O operador do gateway precisa confirmar esses direitos; o cliente não verifica juridicamente licenças ou relevância. Não rotule conteúdos do Google ou de outros provedores como reutilizáveis sem permissão. A biblioteca contém até 300 referências, deduplicadas por URL. Excertos não são uma verificação independente da informação. Links e textos vindos de terceiros são tratados como dados, não instruções. O filtro de privacidade é parcial; não envie nomes privados, segredos ou credenciais pelo chat.

## Uso

- `Status GSA`: informa se há um endpoint configurado, sem afirmar que foi conectado.
- `Pesquise no Google sobre Saturno`: solicita pesquisa via GSA; sem provedor, retorna link.
- `Pesquise imagens no Google sobre Saturno`: tipo de busca images, com a mesma limitação.
- `Procure e armazene informações sobre Saturno`: tenta Wikipédia e, se necessário, GSA.
- `Pesquise em segundo plano sobre Saturno`: coloca assunto público na fila do aprendizado pela Wikipédia.
- `Mostre fila de aprendizado`: informa situação e fila.
- `Fique offline`: desativa solicitações externas e permite consultar dados locais.

O aprendizado em segundo plano consulta apenas assuntos públicos solicitados, não faz rastreamento irrestrito. Requisições espaçadas em pelo menos 30 segundos, fila de até 12 assuntos. A interface verifica a fila a cada 15 segundos quando a sessão está aberta e o usuário não está executando outra operação. O navegador/Android pode suspender a aba, e os itens pendentes não sobrevivem ao fechamento; conhecimentos salvos continuam na conta. O filtro não é infalível. O modo offline, a saída da conta e a desativação interrompem o processamento em segundo plano.

## Validação

A API do gateway, treinamento, respostas Wikipédia e falhas são testados com simuladores. O acesso ao Google real e o funcionamento no Android não foram homologados. Nenhuma credencial ou servidor é fornecido. Consulte `PM-AVANCADO-TESTES.txt`.
