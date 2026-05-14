let isRecording = false;
let transcriptData = []; // Array of { speaker: string, text: string, timestamp: string }
let currentSpeaker = "Unknown";
let currentTextBuffer = "";
let lastUpdateTime = 0;
let observer = null;

// Helper to format time
function getTimestamp() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function makeDraggable(element) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  const header = element.querySelector('.gt-header');
  if (header) {
    header.onmousedown = dragMouseDown;
  }

  function dragMouseDown(e) {
    if (e.target.tagName === 'BUTTON') return; // não arrasta se clicar nos botões
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    element.style.top = (element.offsetTop - pos2) + "px";
    element.style.left = (element.offsetLeft - pos1) + "px";
    element.style.bottom = "auto";
    element.style.right = "auto";
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
  }
}

// Injects the UI
function injectUI() {
  if (document.getElementById('gmeet-transcriber-ui')) return;

  const ui = document.createElement('div');
  ui.id = 'gmeet-transcriber-ui';
  ui.innerHTML = `
    <div class="gt-header">
      <div class="gt-header-title">
        <div class="gt-status-dot" id="gt-status"></div>
        <span>Meet Transcriber</span>
      </div>
      <button class="gt-minimize-btn" id="gt-minimize">−</button>
    </div>
    <div class="gt-content">
      <div class="gt-warning">A extensão tentará ativar as legendas (CC) do Meet automaticamente.</div>
      <div class="gt-transcript-box" id="gt-transcript"></div>
      <div class="gt-controls">
        <button class="gt-btn gt-btn-primary" id="gt-toggle-btn">Start</button>
        <button class="gt-btn gt-btn-secondary" id="gt-download-btn">Download</button>
      </div>
    </div>
    <div class="gt-icon-minimized">📝</div>
  `;
  document.body.appendChild(ui);
  
  makeDraggable(ui);
  loadBackup();

  // Event Listeners
  document.getElementById('gt-toggle-btn').addEventListener('click', toggleRecording);
  document.getElementById('gt-download-btn').addEventListener('click', downloadTranscript);
  document.getElementById('gt-minimize').addEventListener('click', (e) => {
    e.stopPropagation();
    ui.classList.add('minimized');
  });
  ui.addEventListener('click', () => {
    if (ui.classList.contains('minimized')) {
      ui.classList.remove('minimized');
    }
  });
}

function autoEnableCaptions(callback) {
  const ccButton = document.querySelector('button[aria-label*="caption" i], button[aria-label*="legenda" i]');
  if (ccButton) {
    const isPressed = ccButton.getAttribute('aria-pressed') === 'true';
    if (!isPressed) {
      ccButton.click();
      console.log("Meet Transcriber: Legendas ativadas automaticamente.");
      
      setTimeout(() => {
        const langSettingsBtn = document.querySelector('button[aria-label*="idioma" i], button[aria-label*="language" i], button[aria-label*="configurações" i]');
        if (langSettingsBtn) langSettingsBtn.click();
        
        setTimeout(() => {
          const menuItems = document.querySelectorAll('li, span, div[role="menuitem"], div[role="option"]');
          for (let item of menuItems) {
            if (item.innerText && item.innerText.includes('Português (Brasil)')) {
              item.click();
              console.log("Meet Transcriber: Idioma Português selecionado.");
              document.body.click();
              break;
            }
          }
          // Aguarda o menu sumir antes de começar a gravar
          setTimeout(callback, 500);
        }, 800);
      }, 1000);
      return; // O callback será chamado no timeout
    }
  }
  // Se já estava ativado ou não achou o botão, inicia imediatamente
  callback();
}

function toggleRecording() {
  isRecording = !isRecording;
  const btn = document.getElementById('gt-toggle-btn');
  const status = document.getElementById('gt-status');
  
  if (isRecording) {
    btn.textContent = 'Stop';
    btn.style.background = '#ff4444';
    status.classList.add('recording');
    
    // Liga legendas e só depois inicia a observação
    autoEnableCaptions(() => {
      currentTextBuffer = ""; // Limpa lixos
      currentSpeaker = "Unknown";
      startObserving();
    });
  } else {
    btn.textContent = 'Start';
    btn.style.background = '#4da6ff';
    status.classList.remove('recording');
    stopObserving();
  }
}

// Auto-save: Dispara um download real do arquivo .txt a cada 30 segundos
setInterval(() => {
  if (isRecording && (transcriptData.length > 0 || currentTextBuffer.trim() !== "")) {
    downloadTranscript(true);
  }
}, 30000);

// Salva o progresso a cada 10 segundos no navegador para não perder
setInterval(() => {
  if (isRecording && transcriptData.length > 0) {
    localStorage.setItem('meet_transcriber_backup', JSON.stringify({
      data: transcriptData,
      date: new Date().toLocaleDateString()
    }));
  }
}, 10000);

// Tenta recuperar backup ao carregar
function loadBackup() {
  try {
    const backup = localStorage.getItem('meet_transcriber_backup');
    if (backup) {
      const parsed = JSON.parse(backup);
      if (parsed.date === new Date().toLocaleDateString()) {
        transcriptData = parsed.data;
        updateTranscriptUI();
      } else {
        localStorage.removeItem('meet_transcriber_backup');
      }
    }
  } catch (e) {}
}

function updateTranscriptUI() {
  const box = document.getElementById('gt-transcript');
  if (!box) return;

  let html = '';
  transcriptData.forEach(item => {
    html += `<div class="gt-speaker">${item.speaker} [${item.timestamp}]</div>`;
    html += `<div class="gt-text">${item.text}</div>`;
  });

  // Add the current buffer if any
  if (currentTextBuffer.trim() !== "") {
    html += `<div class="gt-speaker">${currentSpeaker} [${getTimestamp()}] *</div>`;
    html += `<div class="gt-text">${currentTextBuffer}</div>`;
  }

  box.innerHTML = html;
  box.scrollTop = box.scrollHeight;
}

function isMenuText(text) {
  if (!text) return true;
  const invalidStrings = [
    'Tamanho da fonte', 'BETA', 'Desativar', 'language', 'format_size', 
    'arrow_downward', 'Ir para o fim', 'closed_caption', 'Africâner', 'Albanês'
  ];
  return invalidStrings.some(s => text.includes(s));
}

function getCaptionContainer() {
  // Tenta encontrar o contêiner de legendas usando seletores conhecidos do Meet
  return document.querySelector('.a4cQT') || 
         document.querySelector('div[jsname="tgaKEf"]') ||
         document.querySelector('div[jsname="dsSS6e"]') ||
         document.querySelector('div[class*="a4cQT"]');
}

// Function to process mutations and extract text
function processMutations(mutations) {
  if (!isRecording) return;
  let newTextFound = false;
  
  const captionContainer = getCaptionContainer();
  if (!captionContainer) return; // Só processa se o contêiner de legendas existir

  mutations.forEach(mutation => {
    // Verifica se a mutação ocorreu DENTRO do contêiner de legendas
    if (!captionContainer.contains(mutation.target)) return;

    if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          
          // Busca imagens que possam ser os avatares de quem está falando
          const imgs = node.querySelectorAll('img');
          imgs.forEach(img => {
             let possibleNameEl = img.parentElement?.nextElementSibling || img.parentElement?.parentElement?.nextElementSibling;
             if (possibleNameEl && possibleNameEl.innerText && possibleNameEl.innerText.length < 50) {
                 let name = possibleNameEl.innerText.trim();
                 if (name && name !== currentSpeaker && !isMenuText(name)) {
                     if (currentTextBuffer.trim() !== "") {
                         transcriptData.push({
                             speaker: currentSpeaker,
                             text: currentTextBuffer.trim(),
                             timestamp: getTimestamp()
                         });
                         currentTextBuffer = "";
                     }
                     currentSpeaker = name;
                 }
             }
          });

          if (node.tagName === 'SPAN' && node.innerText) {
             let text = node.innerText.trim();
             // Filtro anti-menu
             if (isMenuText(text)) return;

             if (text && !currentTextBuffer.endsWith(text) && text.length > 1) {
                 if (text.startsWith(currentTextBuffer)) {
                     currentTextBuffer = text;
                 } else if (currentTextBuffer.startsWith(text)) {
                     // Do nothing, old text
                 } else {
                     currentTextBuffer += " " + text;
                 }
                 newTextFound = true;
                 lastUpdateTime = Date.now();
             }
          }
        }
      });
    }
    
    if (mutation.type === 'characterData') {
       let text = mutation.target.textContent.trim();
       // Filtro anti-menu
       if (isMenuText(text)) return;

       if (text && text.length > 1) {
           if (text.startsWith(currentTextBuffer)) {
               currentTextBuffer = text;
               newTextFound = true;
               lastUpdateTime = Date.now();
           } else if (!currentTextBuffer.includes(text)) {
               currentTextBuffer += " " + text;
               newTextFound = true;
               lastUpdateTime = Date.now();
           }
       }
    }
  });

  if (newTextFound) {
    updateTranscriptUI();
  }
}

// A more robust scraper specific to Google Meet's DOM
function startObserving() {
  if (observer) observer.disconnect();
  
  observer = new MutationObserver((mutations) => {
     if (!isRecording) return;
     processMutations(mutations);
  });

  observer.observe(document.body, { 
    childList: true, 
    subtree: true,
    characterData: true
  });
  
  window.transcriberInterval = setInterval(pollCaptions, 1000);
}

let lastPolledText = "";

function pollCaptions() {
    if (!isRecording) return;
    
    const captionContainer = getCaptionContainer();
                             
    if (captionContainer) {
        let textFound = false;
        let rawText = captionContainer.innerText || "";
        
        // Filtro agressivo para evitar capturar menus de configuração do Meet
        if (isMenuText(rawText)) {
            return;
        }
        
        if (rawText && rawText !== lastPolledText) {
            let lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
            
            if (lines.length >= 2) {
                let possibleSpeaker = lines[0];
                let possibleText = lines.slice(1).join(' ');
                
                // Evita capturar botões ou menus perdidos no meio (se for muito curto não é fala)
                if (possibleSpeaker !== currentSpeaker && !isMenuText(possibleSpeaker)) {
                    if (currentTextBuffer.trim() !== "") {
                         transcriptData.push({
                             speaker: currentSpeaker,
                             text: currentTextBuffer.trim(),
                             timestamp: getTimestamp()
                         });
                    }
                    currentSpeaker = possibleSpeaker;
                    currentTextBuffer = possibleText;
                } else {
                    currentTextBuffer = possibleText;
                }
                textFound = true;
            }
            
            lastPolledText = rawText;
            updateTranscriptUI();
        }
    }
}

function stopObserving() {
  if (observer) {
    observer.disconnect();
  }
  if (window.transcriberInterval) {
    clearInterval(window.transcriberInterval);
  }
  
  // Push the final buffer
  if (currentTextBuffer.trim() !== "") {
     transcriptData.push({
         speaker: currentSpeaker,
         text: currentTextBuffer.trim(),
         timestamp: getTimestamp()
     });
     currentTextBuffer = "";
     updateTranscriptUI();
  }
}

function downloadTranscript(isAutoSave = false) {
  if (transcriptData.length === 0 && currentTextBuffer.trim() === "") {
    if (isAutoSave !== true) alert("Nenhuma transcrição para baixar.");
    return;
  }
  
  // Se for clique manual (botão Download), fecha o buffer atual
  if (isAutoSave !== true && currentTextBuffer.trim() !== "") {
     transcriptData.push({
         speaker: currentSpeaker,
         text: currentTextBuffer.trim(),
         timestamp: getTimestamp()
     });
     currentTextBuffer = "";
     updateTranscriptUI();
  }

  let textContent = "Google Meet Transcript\n";
  textContent += "Gerado por Google Meet Transcriber (Free)\n";
  textContent += "Data: " + new Date().toLocaleDateString() + "\n\n";

  transcriptData.forEach(item => {
    textContent += `[${item.timestamp}] ${item.speaker}:\n${item.text}\n\n`;
  });
  
  // Adiciona o buffer atual se for autosave
  if (isAutoSave === true && currentTextBuffer.trim() !== "") {
    textContent += `[${getTimestamp()}] ${currentSpeaker}:\n${currentTextBuffer.trim()}\n\n`;
  }

  const blob = new Blob([textContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  
  if (isAutoSave === true) {
    a.download = `Meet_Transcript_AutoSave_${new Date().getHours()}h${new Date().getMinutes()}m.txt`;
  } else {
    a.download = `Meet_Transcript_Final_${new Date().getTime()}.txt`;
  }
  
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Initialize when the script loads
setTimeout(injectUI, 2000); // Wait for the page to load
