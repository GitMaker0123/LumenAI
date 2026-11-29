# LumenAI 8.0.0 RC1 — Ultimate Edition

**Desenvolvedor:** MCE1809 (GitMaker0123)  
**Status:** Release Candidate — versão experimental em validação  
**Idioma principal:** Português (Brasil)

[**Abrir LumenAI Ultimate**](https://gitmaker0123.github.io/LumenAI/) · [GitHub Actions](https://github.com/GitMaker0123/LumenAI/actions) · [Relatar problema](https://github.com/GitMaker0123/LumenAI/issues)

## Sobre o projeto

O LumenAI é um aplicativo web progressivo (PWA) que busca reunir assistência por inteligência artificial, conhecimento local, ferramentas multimídia, produtividade e sincronização em uma interface modular. O objetivo é oferecer recursos úteis mesmo sem internet, quando os componentes necessários estiverem instalados e disponíveis no dispositivo.

A Ultimate reorganiza a linha 7.7.x e introduz o LApm (LAgent Polimódulo), o PluginComp, perfis de voz e um sistema de distribuição por ZIP com atualização automatizada.

## Componentes

| Componente | Finalidade |
| --- | --- |
| Luminous | Interface de conversa, apresentação de respostas e comunicação por voz. |
| LApm | Coordenação de conhecimento, comandos, contexto, raciocínio, armazenamento, aprendizado, geração de respostas, GSA e Repare. |
| LumenNeural | Integração experimental com Wllama e modelos locais GGUF. |
| AISGO | Geração procedural de imagens; não equivale a um modelo neural de imagens. |
| LumenWork | Ferramentas de arquivos, programação e produtividade: Archiver, Codex e MultiWork. |
| LumenSync | Sincronização opcional, dependente de configuração e conexão compatíveis. |
| PluginComp | Catálogo e instalação de complementos de dados JSON compatíveis. Não executa scripts externos arbitrários. |
| LumenVoiceFem / LumenVoiceMasc | Perfis de síntese de voz baseados nas vozes disponíveis no navegador e no sistema. |
| CNT / UTS | Coordenação experimental de aprendizado, avaliação e treinamento; não comprova atualização de pesos neurais. |

## Estrutura

```text
LumenAI/
├── index.html
├── app.js
├── styles.css
├── sw.js
├── Config.js
├── ConfigFabric.js
├── LApm.js
├── LuminousAPIs.js
├── LumenVoiceFem.js
├── LumenVoiceMasc.js
├── PluginAISGO.js
├── PluginLumenWork.js
├── PluginLumenSync.js
├── PluginComp.js
├── core/
├── media/
├── neural/
├── plugins/
├── catalog/
├── LumenAI-Ultimate.zip
└── .github/workflows/
    ├── ultimate-install.yml
    └── ultimate-cleanup.yml
```

Estrutura resumida: ícones, manifesto PWA, painéis e outros recursos auxiliares também compõem a aplicação.

## Como usar

1. Abra o [site do LumenAI](https://gitmaker0123.github.io/LumenAI/) em um navegador compatível.
2. Utilize a interface de conversa e o menu de ferramentas para acessar os recursos disponíveis.
3. Para experimentar a inferência neural, instale o motor Wllama pela interface e selecione um arquivo GGUF compatível, conforme as opções do aplicativo.
4. Conceda permissões de mídia apenas quando desejar utilizar câmera ou microfone.

### Modelos para avaliação

- Recomendado: `qwen2.5-1.5b-instruct-q4_k_m.gguf`.
- Alternativa leve: `qwen2.5-0.5b-instruct-q4_k_m.gguf`.
- [Catálogo Qwen 2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF).
- Motor previsto: Wllama 2.3.7.

Os pesos dos modelos e o runtime Wllama não acompanham o ZIP. A disponibilidade, a qualidade das respostas e o desempenho dependem do dispositivo, da memória, do navegador e da instalação bem-sucedida do motor. A inferência real ainda precisa ser validada.

### Comandos para experimentar

```text
Aprenda Tudo
Avalie as respostas
Lista de Plugins Para baixar e instalar Disponíveis
Status
Repare
```

O aprendizado de conteúdo e o armazenamento de informações não significam, por si só, treinamento de um modelo neural. Alguns comandos dependem da configuração e dos recursos disponíveis.

## Atualizações automatizadas

O projeto utiliza dois workflows independentes no GitHub Actions.

### 1. Instalação e publicação

- Arquivo: `.github/workflows/ultimate-install.yml`.
- Configure o GitHub Pages para utilizar **GitHub Actions** como origem.
- Envie `LumenAI-Ultimate.zip` à raiz da branch `main`, sem extrair nem renomear.
- O commit do ZIP aciona automaticamente a validação, os testes, a importação dos arquivos e a publicação.
- A execução manual oferece uma opção `publicar`: desmarcada, apenas valida; marcada, importa e publica.

O pacote inclui um manifesto de integridade e testes. Somente os recursos classificados para o site são publicados. Preserve a organização das subpastas.

### 2. Limpeza de arquivos antigos

- Arquivo: `.github/workflows/ultimate-cleanup.yml` (Cleanup 1.1).
- Em **Actions → LumenAI - limpar arquivos antigos → Run workflow**, execute primeiro com `apagar` desmarcado.
- Confira os arquivos identificados; execute novamente com `apagar` marcado para confirmar a limpeza.
- O processo preserva os arquivos da versão atual, os workflows, o ZIP e arquivos desconhecidos ou modificados cujo conteúdo não corresponde às versões antigas reconhecidas.

Faça backup antes de atualizações. O histórico Git permite recuperar arquivos versionados, mas não substitui o backup de conversas e dados locais do navegador.

## Validação da Ultimate RC1

| Item | Situação |
| --- | --- |
| Testes automatizados da versão | 311/311 aprovados na revisão local |
| Recursos do cache servidos em HTTP local | 79/79 encontrados |
| Recursos classificados para publicação | 81 arquivos |
| Importação do ZIP e organização das pastas | Confirmadas no repositório real pelo desenvolvedor |
| Cleanup 1.1 | Limpeza confirmada no repositório real pelo desenvolvedor |
| Deploy no GitHub Pages | Indicador de sucesso confirmado pelo desenvolvedor |
| Interface completa no Android | Em validação |
| Wllama e geração neural real | Pendente |
| Reconhecimento de voz e seleção física do microfone | Pendente de testes no aparelho |
| Treinamento de pesos neurais | Não comprovado |

Os testes automatizados não substituem a avaliação de qualidade da IA nem testes de hardware. A revisão local da interface completa em Chromium foi bloqueada pelo ambiente de testes.

## Privacidade e limitações

- O objetivo é funcionar localmente sempre que possível. A primeira instalação, pesquisas externas, downloads e sincronização podem exigir internet.
- O navegador controla o acesso a câmera, microfones, armazenamento e síntese de voz. Não é garantida a escolha individual dos microfones físicos do celular.
- Anexar imagens ou áudio não significa que o modelo textual consiga interpretá-los semanticamente.
- `LuminousAPIs.js` contém endereços públicos; não inclua senhas, chaves privadas ou tokens secretos no repositório.
- A GSA depende de serviços e configurações disponíveis. O endpoint de busca externo não vem configurado por padrão.
- O GitHub Pages hospeda arquivos estáticos; não fornece um servidor privado de inferência ou treinamento.

## Próximos objetivos

- Validar a interface Ultimate em dispositivos reais.
- Confirmar instalação e carregamento do Wllama e dos modelos GGUF.
- Avaliar respostas em português, instruções práticas, escrita, programação e contexto.
- Aprimorar comunicação por voz, plugins, pesquisa e memória local.
- Validar o funcionamento offline após a instalação dos componentes necessários.
- Consolidar a Ultimate 8.0.0 estável após os testes.

---

**LumenAI — desenvolvido por MCE1809.**  
Projeto em desenvolvimento. A edição RC1 não representa uma certificação de funcionamento integral offline.
