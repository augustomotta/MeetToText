# Google Meet Transcriber (Free & Local) 🎙️

Uma extensão *Open Source* para Google Chrome que transcreve reuniões do Google Meet de forma **100% gratuita**, ilimitada e local.

Diferente da maioria das ferramentas do mercado que exigem assinaturas pesadas ou enviam o áudio da sua reunião para servidores de Inteligência Artificial de terceiros, esta extensão resolve o problema de maneira nativa: ela faz o *scraping* (leitura em tempo real) das legendas geradas automaticamente pelo próprio Google Meet, organizando tudo em um arquivo de texto organizado para você baixar.

## 🌟 Funcionalidades Principais

- **💸 100% Gratuito:** Nenhuma API externa ou assinatura necessária. Funciona para sempre.
- **⚡ Leve e Rápido:** Todo o processamento acontece localmente no seu navegador. Privacidade total.
- **🛡️ Segurança Anti-Perda (Duplo Auto-Save):** 
  - A extensão salva a transcrição automaticamente a cada **30 segundos** na sua pasta de *Downloads* do computador (`Meet_Transcript_AutoSave.txt`).
  - Além disso, um backup invisível é feito no cache do navegador (`localStorage`) a cada 10 segundos. Se a aba fechar acidentalmente, basta entrar em qualquer link do Meet no mesmo dia para **recuperar toda a transcrição** de onde parou.
- **🖱️ Interface Flutuante e Customizável:** Painel elegante (*Glassmorphism*) embutido na tela do Meet. Ele é **arrastável** (segure o topo para mover) e **redimensionável** (puxe o canto inferior direito para ajustar o tamanho).
- **🤖 Ativação de Legendas:** Ao clicar no botão *Start*, a extensão tenta ligar as legendas do Meet automaticamente para você e seleciona o idioma Português (Brasil).
- **🧹 Filtro Anti-Lixo:** A extensão possui uma heurística inteligente que ignora menus do sistema e caixas de seleção, transcrevendo única e exclusivamente as falas.

---

## 🚀 Como Instalar (Modo Desenvolvedor)

A instalação é super rápida via Modo de Desenvolvedor do seu Chrome:

1. Baixe o código fonte deste repositório (clone o repositório com o git ou baixe o arquivo `.zip` e extraia em uma pasta).
2. Abra o Google Chrome.
3. Na barra de endereços, digite `chrome://extensions/` e aperte **Enter**.
4. No canto superior direito da página de extensões, ative a chave **Modo do desenvolvedor**.
5. No canto superior esquerdo, clique no botão **Carregar sem compactação** (ou *Load unpacked*).
6. Selecione a pasta onde você baixou/extraiu os arquivos do projeto.
7. Pronto! A extensão "Google Meet Transcriber (Free)" aparecerá na sua lista.

---

## 📖 Como Usar no Dia a Dia

A usabilidade foi pensada para não atrapalhar o foco na sua reunião:

1. Acesse o [Google Meet](https://meet.google.com) e entre em uma reunião (você pode testar criando uma sala sozinho).
2. Você notará uma **janelinha flutuante e transparente** no canto inferior esquerdo da tela.
   - *Dica:* Clique no cabeçalho escuro dela para arrastar para onde quiser, ou ajuste o tamanho pelo canto inferior direito.
3. Clique no botão azul **Start** na janela da extensão. A extensão ativará as legendas da reunião sozinha.
4. Conforme as pessoas falam, tudo aparecerá em tempo real no painel da extensão, formatado com o nome do orador e a hora.
5. Em paralelo, a cada 30 segundos, a extensão forçará silenciosamente um download parcial de segurança para a sua pasta do computador.
6. Quando a reunião terminar, clique no botão **Download**. Um arquivo `.txt` com todo o diálogo organizado (`Meet_Transcript_Final.txt`) será gerado imediatamente.

### 🚑 Como recuperar uma transcrição se eu esqueci de salvar?
Se a reunião fechou e você não apertou o botão "Download" final, sem pânico:
- **Opção 1:** Vá na sua pasta de *Downloads* do Windows/Mac. O último arquivo `Meet_Transcript_AutoSave` terá tudo salvo até os últimos 30 segundos da reunião.
- **Opção 2:** Abra novamente o site do Google Meet (pode ser uma sala vazia) no mesmo dia. A extensão vai carregar o backup automático da memória do navegador direto na caixinha, e você pode clicar no botão "Download" normalmente!

---

## 🛠️ Tecnologias Utilizadas

- **Manifest V3** (Arquitetura moderna de extensões Chrome)
- **Vanilla JavaScript** (Leve, sem uso de React/Vue ou NPM)
- **MutationObserver API** (Para leitura reativa e extração de dados do DOM)
- **CSS3 com Backdrop-filter** (Para a interface Glassmorphism moderna)

---

### 📝 Licença
Sinta-se à vontade para realizar um *Fork*, abrir *Issues* ou enviar *Pull Requests*. Toda contribuição é muito bem-vinda!
