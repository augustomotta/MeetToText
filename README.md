# Google Meet Transcriber (Free & Local)

Uma extensão Open Source para Google Chrome que transcreve reuniões do Google Meet de forma 100% gratuita, ilimitada e local.

Diferente da maioria das ferramentas do mercado que exigem assinaturas pesadas ou enviam o áudio da sua reunião para servidores de Inteligência Artificial de terceiros, esta extensão resolve o problema de maneira nativa: ela faz o scraping (leitura em tempo real) das legendas geradas automaticamente pelo próprio Google Meet, armazenando tudo com segurança diretamente no seu navegador para você gerenciar e baixar.

## Funcionalidades e Características

- **100% Gratuito:** Nenhuma API externa ou assinatura necessária. Sem limites de tempo ou de uso. Funciona para sempre.
- **Processamento Local (Privacidade Total):** Todo o processo acontece localmente no seu navegador. O áudio ou texto da sua reunião não é enviado para nenhum servidor externo.
- **Armazenamento Seguro e Auto-Save:** A extensão salva a transcrição automaticamente a cada 5 segundos no armazenamento local do seu navegador (chrome.storage.local). Se a aba fechar acidentalmente, nenhum dado é perdido.
- **Recuperação de Sessão:** Se você fechar a aba do Meet por engano, ao abrir o Google Meet novamente, a extensão recupera automaticamente o texto e o estado da última gravação para você continuar de onde parou.
- **Painel de Histórico (Dashboard):** Gerencie todas as suas reuniões passadas em uma página de opções dedicada. Visualize as estatísticas completas (número de falas e contagem de palavras), baixe a reunião em formato de texto (.txt) ou exclua o histórico.
- **Interface Injetada e Customizável:** Painel moderno e elegante (Glassmorphism) embutido nativamente na tela do Meet. Ele é arrastável (segure o topo para mover), redimensionável (puxe o canto inferior direito para ajustar o tamanho) e minimizável.
- **Ativação Automática de Legendas:** Ao clicar no botão Start na interface, a extensão tenta ligar as legendas (CC) do Meet automaticamente e configura o idioma para Português (Brasil).
- **Filtro Anti-Lixo:** A extensão possui uma heurística inteligente alimentada pelo MutationObserver que ignora menus do sistema, botões de UI e caixas de seleção, transcrevendo única e exclusivamente os nomes dos oradores e suas falas reais.
- **Organização da Transcrição:** O download final formata de forma limpa o diálogo, associando a fala correta ao orador correto com a marcação de tempo (timestamp) de quando a frase foi dita. O arquivo baixa automaticamente nomeado como `Meet_[nome_da_sala]_[data].txt`.

---

## Como Instalar (Modo Desenvolvedor)

A instalação é super rápida via Modo de Desenvolvedor do seu Chrome:

1. Baixe o código fonte deste repositório (clone o repositório com o git ou baixe o arquivo .zip e extraia em uma pasta de sua preferência).
2. Abra o Google Chrome.
3. Na barra de endereços, digite `chrome://extensions/` e aperte Enter.
4. No canto superior direito da página de extensões, ative a chave **Modo do desenvolvedor**.
5. No canto superior esquerdo, clique no botão **Carregar sem compactação** (ou Load unpacked).
6. Selecione a pasta onde você baixou/extraiu os arquivos do projeto.
7. Pronto! A extensão "Google Meet Transcriber (Free)" aparecerá na sua lista.

---

## Como Usar no Dia a Dia

A usabilidade foi pensada para não atrapalhar o foco na sua reunião:

1. Acesse o [Google Meet](https://meet.google.com) e entre em uma reunião (você pode testar criando uma sala sozinho).
2. Você notará uma janelinha flutuante e transparente no canto inferior esquerdo da tela da reunião.
   - Dica: Clique no cabeçalho escuro dela para arrastar para onde quiser, ajuste o tamanho pelo canto inferior direito, ou minimize-a se precisar de espaço.
3. Clique no botão azul **Start** na janela da extensão. A extensão ativará as legendas da reunião sozinha e começará a gravar.
4. Conforme as pessoas falam, tudo aparecerá em tempo real no painel da extensão, formatado com o nome do orador e a hora. Em paralelo, a extensão salva os dados silenciosamente a cada 5 segundos.
5. Durante ou após a reunião, clique no botão **Histórico**. Isso abrirá o painel de gerenciamento da extensão em uma nova aba.
6. No painel de Histórico, você verá a lista de todas as suas reuniões gravadas, exibidas da mais recente para a mais antiga. Clique em **Baixar .txt** na reunião desejada para gerar o arquivo final.

### Como recuperar uma transcrição se a aba fechou?

Se a reunião fechou acidentalmente ou a internet caiu, fique tranquilo. O salvamento é contínuo e local. 
Você tem duas opções:
- **Opção 1:** Clique no ícone da extensão no topo direito do seu Chrome e clique em **Ver Histórico de Gravações** (ou clique com o botão direito no ícone da extensão e vá em Opções).
- **Opção 2:** Simplesmente abra o Google Meet de novo (pode ser em uma sala vazia). A extensão recarregará as últimas frases que foram ditas.

---

## Tecnologias Utilizadas

- **Manifest V3** (Arquitetura moderna e segura de extensões Chrome)
- **Vanilla JavaScript** (Leve e performático, sem uso de React, Vue ou dependências NPM)
- **MutationObserver API** (Para leitura reativa, de alta performance e extração de dados do DOM em tempo real)
- **CSS3 com Backdrop-filter** (Para a interface Glassmorphism moderna)
- **Chrome Storage API** (Para persistência local e confiável dos dados do histórico)

---

### Licença

Sinta-se à vontade para realizar um Fork, abrir Issues ou enviar Pull Requests. Toda contribuição é muito bem-vinda!

---

## Desenvolvedor

**Augusto Motta**  
www.amotta.eti.br
