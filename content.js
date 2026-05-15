let isRecording = false;
let transcriptData = []; // Array of { speaker: string, text: string, timestamp: string }
let currentSpeaker = "Unknown";
let currentTextBuffer = "";
let lastUpdateTime = 0;
let observer = null;
let meetingId = null;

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
        <button class="gt-btn gt-btn-secondary" id="gt-download-btn">Histórico</button>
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
    
    // Inicia uma nova reunião se não houver
    if (!meetingId) {
        meetingId = Date.now().toString();
    }
    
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

// Salva o progresso a cada 5 segundos no chrome.storage.local silenciosamente
setInterval(() => {
  if (isRecording && meetingId && (transcriptData.length > 0 || currentTextBuffer.trim() !== "")) {
    let dataToSave = [...transcriptData];
    if (currentTextBuffer.trim() !== "") {
        dataToSave.push({
            speaker: currentSpeaker,
            text: currentTextBuffer.trim(),
            timestamp: getTimestamp()
        });
    }

    const meetingData = {
        id: meetingId,
        title: document.title || "Reunião do Meet",
        date: new Date().toISOString(),
        url: window.location.pathname,
        transcript: dataToSave
    };

    chrome.storage.local.set({ [`meet_transcriber_${meetingId}`]: meetingData });
  }
}, 5000);

function loadBackup() {
  chrome.storage.local.get(null, (items) => {
      let latest = null;
      for (let k in items) {
          if (k.startsWith('meet_transcriber_')) {
              let m = items[k];
              if (!latest || new Date(m.date) > new Date(latest.date)) {
                  latest = m;
              }
          }
      }
      
      // Restaura o backup apenas se for recente E a URL for a mesma (mesma reunião)
      if (latest && (new Date() - new Date(latest.date)) < 2 * 60 * 60 * 1000) {
          if (latest.url === window.location.pathname) {
              meetingId = latest.id;
              transcriptData = latest.transcript;
              updateTranscriptUI();
          }
      }
  });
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

let pollTimeout = null;
let lastProcessedBlockId = null;

// Function to process mutations and extract text
function processMutations(mutations) {
  if (!isRecording) return;
  
  const captionContainer = getCaptionContainer();
  if (!captionContainer) return;

  if (pollTimeout) clearTimeout(pollTimeout);
  pollTimeout = setTimeout(() => {
      extractCaptionsState(captionContainer);
  }, 250);
}

function extractCaptionsState(captionContainer) {
    let rawText = captionContainer.innerText || "";
    if (rawText.trim() === "") return;
    
    // Tenta encontrar avatares (img ou svg com classe de avatar do meet)
    const avatars = captionContainer.querySelectorAll('img, svg');
    let lastAvatar = avatars.length > 0 ? avatars[avatars.length - 1] : null;
    
    let activeSpeaker = currentSpeaker; 
    // Removemos isMenuText do rawText inteiro pois se o Meet injetar o botão "language" no contêiner, ele travava tudo.
    // Agora o filtro ocorre linha por linha.
    let lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0 && !isMenuText(l));
    if (lines.length === 0) return;
    
    // Extrai o nome do speaker com alta precisão
    if (lastAvatar) {
        let baseNode = lastAvatar.parentElement?.parentElement || lastAvatar.parentElement || lastAvatar;
        let walker = document.createTreeWalker(baseNode, NodeFilter.SHOW_TEXT, null, false);
        let textNode;
        while (textNode = walker.nextNode()) {
            let val = textNode.nodeValue.trim();
            if (val.length > 0 && val.length < 40 && !isMenuText(val) && !/[.!?]$/.test(val)) {
                activeSpeaker = val;
                break;
            }
        }
    } else {
        // Fallback robusto caso não ache imagem: pega a última linha que pareça um nome
        for (let i = lines.length - 1; i >= 0; i--) {
            let line = lines[i];
            if (line.length < 40 && !/[.!?]$/.test(line)) {
                activeSpeaker = line;
                break;
            }
        }
    }
    
    if (isMenuText(activeSpeaker)) return;
    
    let speakerLineIndex = -1;
    let activeText = "";
    
    // Busca a linha exata do locutor atual
    for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i] === activeSpeaker) {
            speakerLineIndex = i;
            activeText = lines.slice(i + 1).join(' ');
            break;
        }
    }
    
    // Fallback: se o nome e o texto grudaram na mesma linha
    if (speakerLineIndex === -1) {
        for (let i = lines.length - 1; i >= 0; i--) {
            if (lines[i].startsWith(activeSpeaker)) {
                speakerLineIndex = i;
                activeText = lines[i].substring(activeSpeaker.length).trim();
                if (i + 1 < lines.length) {
                    activeText += " " + lines.slice(i + 1).join(' ');
                }
                break;
            }
        }
    }
    
    if (speakerLineIndex === -1) {
        activeText = lines[lines.length - 1]; 
    }
    
    if (activeText.trim() === "") return;
    
    // Gera uma ID única para o bloco atual de fala para evitar gagueira ou truncamento
    let currentBlockId;
    if (lastAvatar) {
        if (!lastAvatar.dataset.mtId) {
            lastAvatar.dataset.mtId = Date.now().toString() + Math.random().toString();
        }
        currentBlockId = lastAvatar.dataset.mtId;
    } else {
        // Conta quantas vezes este speaker apareceu na tela para saber se é um bloco novo
        let occurrenceCount = lines.filter(l => l === activeSpeaker || l.startsWith(activeSpeaker)).length;
        currentBlockId = activeSpeaker + "_" + occurrenceCount;
    }
    
    // Lógica de Salvar / Atualizar
    if (currentBlockId !== lastProcessedBlockId) {
        if (currentTextBuffer.trim() !== "") {
             transcriptData.push({
                 speaker: currentSpeaker,
                 text: currentTextBuffer.trim(),
                 timestamp: getTimestamp()
             });
        }
        lastProcessedBlockId = currentBlockId;
        currentSpeaker = activeSpeaker;
        currentTextBuffer = activeText;
    } else {
        // Sobrescreve para matar a gagueira ("Oi som" -> "Oi, som teste.")
        currentSpeaker = activeSpeaker;
        currentTextBuffer = activeText;
    }
    
    updateTranscriptUI();
}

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
}

function stopObserving() {
  if (observer) {
    observer.disconnect();
  }
  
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

function downloadTranscript() {
  // Salva o estado atual antes de abrir a página
  if (currentTextBuffer.trim() !== "") {
     transcriptData.push({
         speaker: currentSpeaker,
         text: currentTextBuffer.trim(),
         timestamp: getTimestamp()
     });
     currentTextBuffer = "";
     updateTranscriptUI();
  }
  
  if (meetingId && transcriptData.length > 0) {
      const meetingData = {
          id: meetingId,
          title: document.title || "Reunião do Meet",
          date: new Date().toISOString(),
          url: window.location.pathname,
          transcript: transcriptData
      };
      chrome.storage.local.set({ [`meet_transcriber_${meetingId}`]: meetingData });
  }

  // Abre a página de opções para visualizar e baixar
  chrome.runtime.sendMessage({ action: "openOptionsPage" }, response => {
      // Se o content script não conseguir abrir (ex: sendMessage falhar por ausência do background.js), tentamos via runtime.
      if (chrome.runtime.lastError) {
          window.open(chrome.runtime.getURL("options.html"));
      }
  });
}

// Initialize when the script loads
setTimeout(injectUI, 2000); // Wait for the page to load
