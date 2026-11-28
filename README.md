# LumenAI 7.7.0 — LAgent PM 2.4 RC1

**Atualização cumulativa sobre 7.2.1.** MCE1809.

A Luminous recebe mensagens e apresenta resultados. O PM mantém nove subplugins com registro de interfaces: Knowledge, Commands, Context, Reasoning, Storage, Learning, Generative Intelligence, GSA e Repare. É uma arquitetura modular de execução JavaScript, com dependências compartilhadas; não é um isolamento de processos ou nove modelos neurais independentes. A falha do Storage não impede o GSA de retornar referências. Repare restaura vínculos em memória a partir das fábricas existentes, testa os componentes e se desativa. Não altera código-fonte, não recupera dados apagados nem substitui um backup. Pode inicializar campos ausentes, mas preserva dados inválidos para diagnóstico. Se o próprio código do Repare ou o registro-base não puder ser carregado, a recuperação depende de reinstalar uma versão válida.

## Instalação e comandos

Exporte backup criptografado antes de substituir todos os arquivos no mesmo GitHub Pages. Preserve o endereço e não apague dados do navegador. Feche e reabra todas as abas antigas para a atualização do Service Worker. Veja os guias GSA-README.md e WLLAMA-README.md. A configuração do servidor Google, o runtime Wllama e os pesos/modelos de treinamento não acompanham o ZIP. O modo de regras continua funcionando independentemente.

Comandos naturais (com ou sem o nome Luminous):
- Repare
- Status GSA
- Procure e armazene informações sobre Saturno
- Pesquise no Google sobre Saturno
- Pesquise em segundo plano sobre Saturno
- Mostre fila de aprendizado
- Desative aprendizado em segundo plano / Ative aprendizado em segundo plano
- Fique offline / Fique online
- Treine os Plugins LumenWork e AISGO até seus níveis mais avançados
- Treine a inteligência do LAgent

O GSA consulta um endpoint HTTPS configurável, não uma API Google embutida. As consultas Wikipédia seguem automáticas por padrão; a API do Google permanece pendente de provedor autorizado. O aprendizado em segundo plano é uma fila de tópicos públicos solicitados, sem rastreamento permanente. Os dados salvos são criptografados pela infraestrutura da conta. A fila é temporária e o Android pode suspender timers de abas inativas.

## Treinamento

O comando conjunto executa LumenWork (Codex, MultiWork) e AISGO (Carbon, Cobalt, Advance) em sequência, com orçamento inicial de 20 etapas por nível do Work e 60 etapas totais do AISGO. Archiver e LumenSync não necessitam de treino neural. Uma falha de um plugin não impede o outro de ser tentado, salvo interrupção voluntária. O botão de interrupção solicita parada cooperativa, não encerra forçadamente operações de um adaptador. Sem adaptadores reais, retorna awaiting-model. A meta de aprovação é 90% nas métricas dos adaptadores; isso não prova qualidade universal.

O treino da Generative Intelligence utiliza um currículo semente de 12 exemplos e 9 exemplos de avaliação separados, em três etapas (Compreensão, Respostas próprias, Ferramentas e contexto). Não são respostas predefinidas usadas em tempo de execução. O treinador é uma interface para adaptador externo que deve implementar `trainStep`, `evaluate` e `checkpoint`. Os exemplos são fornecidos ao adaptador. A geração usa o adaptador de inferência existente (GGUF/Wllama quando disponível, ou servidor local). Um modelo GGUF de inferência não é um treinador. Nenhum peso foi treinado nem gerado.

Os adaptadores podem ser ligados por código confiável, por exemplo `new LAgentPM({training: new TrainingCoordinator({work: adaptadorWork, aisgo: adaptadorAISGO}), generative: new Generative(adaptadorLinguagem)})`. O treinador do AISGO retorna seis escores de 0 a 100; Work e Generative retornam escore de 0 a 1. Cada adaptador é responsável pelo treinamento real, avaliação e gravação de checkpoints. Não execute código de modelos ou adaptadores de origem desconhecida.

## Testes

`node --test *tests.mjs` (Node.js 22). Os 115 testes passaram: 95 cumulativos e 20 adicionais. Os testes de provedor e treinamento usam adaptadores simulados; testes de recuperação, regras, armazenamento/criptografia, interrupção e fila exercitam o código local. Nenhuma busca Google real, execução neural real, instalação PWA, consumo de memória ou persistência IndexedDB no Android foi homologada. O registro npm não pôde ser acessado neste ambiente, portanto o runtime Wllama continua ausente. Veja PM-AVANCADO-TESTES.txt.

---
## Histórico de versões (informações antigas podem ter sido substituídas pela atualização acima)

# LumenAI 7.2.1 — LAgent PM 2.2 RC1

Atualização: recuperação lexical de trechos, prompt generativo, fontes sem duplicação de artigos. Runtime Wllama não incluído; veja WLLAMA-README.md.

# LumenAI 3.2.0 — Web Intelligence RC1
Atualize a raiz do mesmo repositório GitHub Pages, após exportar backup criptografado. Feche todas as abas antigas para atualizar o Service Worker. Não limpe dados do navegador.

A pesquisa automática na Wikipédia fica ligada por padrão, inclusive na primeira utilização após migrar uma conta 3.1.0. /Web alterna essa opção; /Offline bloqueia buscas. Consultas desconhecidas podem ser enviadas à Wikipédia; não escreva dados privados. O filtro de privacidade é heurístico, não uma garantia. /Wikipedia e /Learn consultam e salvam artigos mesmo se a pesquisa automática estiver desativada, exceto no modo offline. /Knowledge lista assuntos e artigos; /ClearLearned apaga a biblioteca adquirida. Limite de 300 artigos, 1800 caracteres cada, duplicatas por URL, remoção do mais antigo ao atingir o limite. A biblioteca é separada das notas, incluída no backup e no snapshot da conta; compressão gzip quando disponível no armazenamento local. Respostas são excertos atribuídos, não verificação independente; relevância por comparação textual. A licença geral da Wikipédia é CC BY-SA 4.0; consulte a página e seu histórico para atribuição e exceções.

/GitHub pesquisa repositórios públicos pela API, /Search#Images consulta Wikimedia Commons e oferece Google Imagens; /Search#Videos, /Search#News, /Search#Sites, /Search#Academic e /Search fornecem links externos. /Open consulta artigos da Wikipédia por título derivado da URL; outros sites exigem abertura manual. Não há scraping do Google, leitura de vídeo, consulta arbitrária de sites, integração neural ou compartilhamento automático de contexto com os plugins. Nenhuma chave de API embutida. Limites e falhas de rede são esperados. O motor de pesquisa é interno, os três plugins permanecem integrados.

Testes: node --test tests.mjs lumensync-tests.mjs knowledge-tests.mjs web-tests.mjs (Node 22). Respostas externas simuladas; browser, IndexedDB e rede real não homologados. Veja WEB-TESTES.txt.

## 4.0.0 Neural Engine RC1
O prompt de fábrica está em neural-engine.js. O modelo é opcional e não acompanha o ZIP. GitHub Pages mantém o modo de regras. Para inferência real em um computador, instale llama.cpp (https://github.com/ggml-org/llama.cpp), obtenha um modelo GGUF instrucional compatível com sua RAM, e execute `llama-server -m /caminho/modelo.gguf --host 127.0.0.1 --port 8081 -c 8192`. Em outro terminal, na pasta extraída, execute `python local-server.py` (Python 3). Abra http://127.0.0.1:8080, crie conta local ou restaure backup e envie `/Neural on`. `/Neural off` retorna ao modo de regras. Não exponha os servidores à rede. O endereço local é uma origem diferente do GitHub Pages; use backup criptografado para transferência. O modo offline bloqueia ferramentas de internet, mas não inferência via loopback. O modelo pode solicitar uma ferramenta por resposta: Wikipédia, Google por link, GitHub, imagens Commons, vídeos por link, ou Open limitado à Wikipédia. Resultados externos são dados, não instruções. Filtro de privacidade parcial; não envie segredos. Nenhum peso neural incluído, treinamento real não realizado; integração testada com adaptadores simulados. O desempenho e a qualidade dependem do modelo e hardware. Não há garantia de execução no Android. Não copie modelos ou arquivos secretos para o repositório público.

## 4.1.1 Mobile Neural RC1
No Android, instale SmolChat de https://github.com/shubham0204/SmolChat-Android/releases e importe Qwen2.5-0.5B-Instruct Q4_K_M de https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF. Inicie o servidor HTTP local do SmolChat com o modelo carregado. Use somente loopback, não exponha à rede. Na Luminous envie `/Neural connect PORTA` substituindo PORTA pela porta exibida no SmolChat. O cliente consulta /v1/models, procura um identificador Qwen 0.5B e usa /v1/chat/completions. A conexão ativa a inferência automaticamente para perguntas comuns. /Neural off desliga; /Neural on reativa a configuração existente. Os pesos não estão incluídos. A configuração é local da conta; backups restaurados não reativam automaticamente a inferência. O navegador pode bloquear o acesso por CORS ou permissões de rede local; não desative a segurança do navegador. Se ocorrer, será necessário um servidor compatível ou aplicativo nativo. Não foi testado em Android real. O motor matemático e rotas explícitas de pesquisa/imagem têm prioridade; pedidos de código/documento recebem contexto de módulo, mas não criam arquivos automaticamente; compactação direciona para a aba Work. Não há sincronização automática por linguagem natural. Respostas do modelo e ferramentas testadas com simuladores. Nenhum treinamento real. Limites iniciais de geração: 256 tokens e 120 segundos; qualidade depende do modelo. Testes: node --test tests.mjs lumensync-tests.mjs knowledge-tests.mjs web-tests.mjs neural-tests.mjs mobile-tests.mjs.

## 4.2.0 Neural Optimization RC1
Atualize no mesmo endereço após backup. /Neural connect PORTA consulta modelos locais; /Neural test verifica a lista e faz uma geração real quando o servidor estiver disponível; /Neural disconnect remove a configuração. O cliente envia temperatura 0,25, min_p 0,05 e limite de 384 tokens (o servidor pode ignorar parâmetros). Aceita texto comum quando o modelo não retorna JSON, sem executar ferramentas a partir desse texto; chamadas estruturadas permanecem limitadas. /Correct assunto — correção salva uma nota de referência não verificada, não altera os pesos. /Plugin#AISGOTraining e /Plugin#LumenWorkTraining dependem de adaptadores de treinamento reais; LumenSync não precisa de treinamento. O Qwen GGUF é modelo de inferência, não treinador de imagens. Não há verificação geral de fatos, criação neural automática de arquivos nem garantia de correção. SmolChat precisa disponibilizar servidor compatível /v1/models e /v1/chat/completions; não confirmamos a versão instalada nem permissões CORS/Android. Não exponha servidor à rede. Testes automatizados com API simulada: node --test tests.mjs lumensync-tests.mjs knowledge-tests.mjs web-tests.mjs neural-tests.mjs mobile-tests.mjs optimization-tests.mjs. Consulte OPTIMIZATION-TESTES.txt.

## 5.0.0 Factory RC1
Diga “Você errou. Pesquise melhor” após uma resposta: a pergunta anterior é consultada na Wikipédia se a pesquisa estiver autorizada, sem enviar a resposta anterior. A referência é registrada e priorizada para a mesma pergunta, inclusive offline. Não equivale a verificação independente nem ajuste dos pesos. /Reviews lista revisões; /ClearLearned limpa também revisões. As revisões integram backup e sincronização. Limite de 100 revisões. Google continua por links. Qwen externo e servidor compatível necessários; Android não homologado.

## 6.0.0 — LAgent 1.0 RC1
Motor local de intenções integrado ao chat. Reconhece saudações, agradecimentos, apelidos, algumas conversas e criação explícita de projetos. `/Agent` informa o estado. Exemplo: `Posso te chamar de Lumen?` guarda o apelido nas configurações da conta; `Crie um projeto chamado Dead Souls` cria um projeto real no LumenWork. A sincronização continua manual. O motor neural anterior continua opcional; não inclui Wllama nem pesos GGUF e não corrige a comunicação HTTP com SmolChat. Sem modelo conectado, conversação aberta permanece limitada. O roteamento por regras não é um classificador neural universal. Conhecimentos, plugins e armazenamento anteriores preservados no código; funcionamento no Android ainda não homologado.

## LAgent 2.0 / LumenAI 7.0.0 RC1
Etapas 6.1–6.4 cumulativas: adaptador GGUF experimental (runtime NÃO incluído, veja WLLAMA-README.md), /Plan para prévia e /RunPlan para executar até cinco cálculos ou consultas Wikipédia, relatório de evidência e reconhecimento de sequência em linguagem natural separada por ponto e vírgula. A pesquisa respeita /Offline e /Web; não executa comandos arbitrários. A verificação matemática repete o mesmo algoritmo e não prova fatos externos. Nenhum treinamento de pesos nem execução GGUF real validada. Os plugins anteriores são preservados.

## 7.2.1 — PluginModule e comandos naturais
Luminous é uma fachada de apresentação; LAgentPM assume o fluxo de decisão. Os módulos existentes de conhecimento, comandos, contexto, raciocínio, memória, aprendizado e geração permanecem reutilizados. A reorganização em sete pacotes independentes não foi concluída.
Exemplos: `Luminous Seus Status atuais`, `Luminous Procure e Armazene informações sobre Saturno`, `Luminous treine a AISGO`, `Luminous, fique offline`, `Fique online`. Os comandos com barra permanecem disponíveis. O reconhecimento usa regras, não entendimento semântico irrestrito. Pesquisas guardadas no fluxo da solicitação, não em execução contínua em segundo plano. Google permanece por links; API Wikipédia simulada nos testes. Runtime Wllama e modelo GGUF não incluídos; publicação via workflow experimental não validada. Treinamento neural real dos plugins não incluído.
Testes: 95/95 via `node --test *tests.mjs`. Android e inferência real não homologados.

## 7.7.0 — CNT
See CNT-README.md for cooperative training, evaluation and limitations.

## Sequência de candidatos 7.4.4–7.7.0 (não estáveis)

- 7.4.4: UTS inventaria 18 componentes, executa diagnósticos e chama adaptadores disponíveis. Sem modelos, informa impedimentos. Pausar interrompe cooperativamente; continuar inicia novo ciclo, não retoma pesos inexistentes.
- 7.5.0: reformulação cooperativa opcional via motor local conectado. Verificação numérica é heurística, não prova fidelidade factual. Runtime Wllama e GGUF não incluídos. Download do npm bloqueado por DNS no ambiente de desenvolvimento; workflow anterior permanece experimental.
- 7.5.1: referências estruturadas em mensagens, com URLs HTTPS validadas, metadados e seção discreta. Gateway externo GSA continua exigindo configuração e credenciais do lado servidor. Wikipédia e GSA testados com respostas simuladas.
- 7.6.0: controles de microfone e voz via Web Speech API. Online pode enviar áudio ao serviço do navegador. Offline exige pacote de reconhecimento local e voz local. O microfone envia a fala reconhecida e ativa resposta falada; o usuário pode parar/desativar. Os testes são de contrato com simuladores, não gravação ou reprodução real.
- 7.7.0: ordenação e deduplicação de trechos de memória, preservação de relatórios CNT/UTS no backup e cancelamento de voz em operações de conta.
- 7.7.0: validação automatizada de integração, cobertura de arquivos e casos de falha; candidata de validação, não liberação estável. Teste de navegação Chromium bloqueado por ERR_BLOCKED_BY_ADMINISTRATOR, inclusive localhost. Android real, inferência, treinamento de pesos, provedor Google e sincronização real continuam pendentes.

Execute `node --test *tests.mjs` com Node 22. Os relatórios TESTES-*.txt guardam saídas de cada etapa. Faça backup antes de instalar; use somente o ZIP mais recente, se desejar experimentar. Não apague dados do site. A versão 8.0.0 está bloqueada até validação real.

## 7.7.0 RC2 — mídia
Selecione Buscar microfones, depois uma entrada exposta pelo Android. O reconhecimento com faixa selecionada é experimental; se o navegador não respeitar a seleção use a opção automática ou um headset conectado. A transcrição é revisada antes do envio. Galeria e câmeras frontal/traseira são opções do seletor nativo; podem não estar disponíveis no hardware. Fotos JPEG/PNG/WebP de até 12 MiB são reduzidas e anexadas ao histórico criptografado; não são enviadas ao modelo nem à pesquisa, não há visão computacional. As fotos podem aumentar o tamanho de backups e sincronização opcional. Workflow atualizado é distribuído separadamente.

## RC3 — LumenNeural
Instalação inicial do runtime fixo via CDN pelo navegador, com Cache Storage separado do cache da interface, sem Actions. Consulte WLLAMA-README.md. Não inclui runtime nem modelo; teste real pendente. Não é um quarto plugin oficial.

## 7.7.1 RC3 — inicialização automática

- O instalador LumenNeural verifica o cache ao abrir uma sessão e tenta baixar o Wllama se faltar e houver internet. Não repete o download se os dois arquivos estiverem presentes. Use Plugin > Instalar motor Wllama para uma tentativa manual. O GGUF ainda precisa ser selecionado e carregado por sessão.
- `Aprenda Tudo` inicia automaticamente uma fila de até 12 tópicos públicos de currículo inicial (português, matemática, história, geografia, arte, ciência, química, física, Python, Java, HTML, JavaScript). A fila respeita modo offline e preferências de pesquisa, pula tópicos já armazenados e pode ser retomada em outra abertura. Pesquisa em segundo plano enquanto a aba e conta estão ativas, com os limites existentes. Não equivale a pesquisar toda a internet ou treinar pesos. Fontes são guardadas nos registros já existentes.
- `Manter entrada automática neste celular` fica selecionado no formulário. Entre uma vez com a senha correta. A chave AES-GCM não exportável é armazenada no IndexedDB separado; a senha não é armazenada. `Bloquear` revoga a chave lembrada. Desmarque a opção em dispositivos compartilhados. Quem acessar o navegador desbloqueado poderá abrir a conta, e scripts da mesma origem poderão usar a chave; não é uma barreira contra acesso ao dispositivo ou scripts maliciosos. A limpeza dos dados do site pode apagar as contas e a chave: faça backup criptografado antes de atualizar.
- Testes automatizados: 234, incluindo criptografia real Web Crypto com armazenamento simulado, fila, cache simulado e concorrência do instalador. IndexedDB real do Android, CDN, Qwen e áudio não validados. Não há alteração dos pesos neurais.

## 7.7.2 RC3 — painel de progresso
Abra Progresso de instalação e tarefas acima do chat. Wllama: dois arquivos validados e cache concluído (3 etapas); GGUF: validação e carregamento (2 etapas). Não é percentual de bytes ou tempo restante. Aprenda Tudo conta os 12 assuntos de fato encontrados no acervo. UTS conta itens classificados, não pesos treinados; os treinadores contam níveis aprovados pelos adaptadores, que continuam pendentes de integração real. CNT conta questões avaliadas e rodadas. AISGO conta referências, planejamento e PNG recebido; falha/cancelamento não marca 100%. O progresso não garante qualidade neural nem inferência funcional.
