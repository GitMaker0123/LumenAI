# Motor GGUF no Android — instalação experimental

O ZIP não contém o runtime nem o modelo. A rede deste ambiente impediu o download npm. A publicação automatizada incluída em `.github/workflows/pages-neural.yml` baixa a versão fixa @wllama/wllama 2.3.7, verifica a presença dos arquivos e publica o site. O workflow ainda não foi executado neste ambiente.

No GitHub, envie os arquivos, incluindo o workflow (crie o arquivo manualmente no editor do GitHub se o upload do Android ignorar a pasta oculta). Em Settings > Pages, escolha GitHub Actions. Na aba Actions, selecione LumenAI Pages com motor neural e Run workflow. Quando concluir com sucesso, abra o endereço Pages, entre na conta e na aba Plugin selecione o GGUF Qwen já baixado e toque Carregar GGUF. Execute /Neural test. Não é necessário Termux ou SmolChat para esse caminho, caso o runtime funcione no aparelho. Reimporte o GGUF a cada sessão.

Se o workflow falhar, não presuma que o modelo foi instalado; consulte o log. A compatibilidade com o Android, a API efetiva do Wllama e a inferência real ainda precisam ser validadas. O modo básico continua disponível.
