# LumenNeural — 7.7.0 RC3 (experimental)

Sem workflow: em Settings > Pages, use Deploy from a branch, main, /(root). Desative o workflow pages-neural antigo na aba Actions para evitar publicações concorrentes. Envie os arquivos do ZIP diretamente à raiz. Não apague os dados do navegador; faça backup antes de atualizar. Feche todas as abas e reabra para ativar o novo service worker.

Entre na conta, abra Plugin e toque Instalar motor Wllama com internet e modo offline desativado. O instalador baixa os dois arquivos do pacote @wllama/wllama 2.3.7 de https://cdn.jsdelivr.net/npm/@wllama/wllama@2.3.7/esm/, verifica tipo e estrutura e guarda em Cache Storage. Não são verificações criptográficas de autenticidade; confia-se na origem HTTPS e versão fixa. A distribuição original é MIT: https://github.com/ngxson/wllama e https://www.npmjs.com/package/@wllama/wllama/v/2.3.7 . O runtime não está incluído no ZIP porque o download neste ambiente falhou.

Depois toque Verificar motor, selecione seu Qwen 2.5 Instruct GGUF e Carregar GGUF. Execute /Neural test ou Teste o motor neural. Reimporte o modelo a cada sessão. O cache pode ser removido pelo Android; se isso ocorrer, reinstale o motor online. Sem internet o runtime deve funcionar se cache e service worker estiverem ativos. O instalador não envia o GGUF ou a conversa à CDN. Inferência real e acesso CDN no Android ainda não validados. O motor não treina pesos neurais.

Caso o download falhe, copie a mensagem de erro. Caso a importação falhe após instalar, feche todas as abas do LumenAI e reabra; não limpe dados de site sem backup.

## 7.7.1 RC3

Após o login (inclusive automático), o motor é verificado e, se necessário, o download começa automaticamente quando online. Use o botão manual se falhar. A seleção do arquivo GGUF ainda é manual, por sessão. O comando Aprenda Tudo também inicia uma fila de pesquisa do currículo público inicial.
