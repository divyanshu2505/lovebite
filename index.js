// DOM Elements
const editorView = document.getElementById('editor-view');
const previewView = document.getElementById('preview-view');
const successView = document.getElementById('success-view');

const inputTheirName = document.getElementById('input-their-name');
const inputYourName = document.getElementById('input-your-name');
const inputSuccessMessage = document.getElementById('input-success-message');
const inputCustomQuestion = document.getElementById('input-custom-question');
const customQuestionContainer = document.getElementById('custom-question-container');

const previewBtn = document.getElementById('preview-btn');
const backBtn = document.getElementById('back-btn');
const muteBtn = document.getElementById('mute-btn');
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const generateLinkBtn = document.getElementById('generate-link-btn');
const copyLinkBtn = document.getElementById('copy-link-btn');
const shareLinkInput = document.getElementById('share-link-input');

const recipientHeading = document.getElementById('recipient-heading');
const questionHeading = document.getElementById('question-heading');
const senderSignature = document.getElementById('sender-signature');
const successMessageDisplay = document.getElementById('success-message-display');
const senderSignatureSuccess = document.getElementById('sender-signature-success');

const shareControls = document.getElementById('share-controls');
const linkOutputContainer = document.getElementById('link-output-container');
const createOwnControls = document.getElementById('create-own-controls');

const bgMusic = document.getElementById('bg-music');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const toast = document.getElementById('toast');

// Global state
let isSharedLink = false;
let isAudioPlaying = false;
let proposalData = {
  theirName: 'RiyaNoir',
  yourName: 'divyanshu mishra',
  question: 'kal ghumne chale? 🚗',
  successMessage: 'JEE tumhara sapna hai aur tum meri dua. Mujhe poora yakeen hai ki tum dono zaroor jeetogi—apna exam bhi aur apni zindagi bhi. Bas kabhi khud par bharosa mat khona, kyunki mujhe tum par hamesha rahega. ❤️🌹'
};

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  // Generate floating emojis in background
  createFloatingBgElements(35);

  // Check URL parameters for pre-loaded/shared content
  checkUrlParams();

  // Set up event listeners for editor controls
  setupEditorListeners();

  // Set up preview page controls
  setupPreviewListeners();

  // Try to play music on first user interaction (safari/chrome policy)
  document.body.addEventListener('click', startMusicOnFirstClick, { once: true });
});

// Setup background floating elements
function createFloatingBgElements(count) {
  const container = document.getElementById('floating-bg');
  const emojis = ['💖', '🌸', '✨', '💝', '❤️', '💕', '🌹', '🎈'];
  
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'floating-element';
    el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${Math.random() * 100}%`;
    
    // Random animations to make it look organic
    const duration = 6 + Math.random() * 10;
    const delay = Math.random() * 8;
    const size = 0.8 + Math.random() * 1.5;
    
    el.style.animationDuration = `${duration}s`;
    el.style.animationDelay = `${delay}s`;
    el.style.fontSize = `${size}rem`;
    
    container.appendChild(el);
  }
}

// Setup Event Listeners for Editor
function setupEditorListeners() {
  // Question Choice card selection logic
  const choiceCards = document.querySelectorAll('.choice-card');
  choiceCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Find the radio inside
      const radio = card.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        
        // Update active class styles
        choiceCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        // Toggle custom question field input visibility
        if (radio.value === 'custom') {
          customQuestionContainer.classList.remove('hidden');
          inputCustomQuestion.focus();
        } else {
          customQuestionContainer.classList.add('hidden');
        }
      }
    });
  });

  // Preview button click
  if (previewBtn) {
    previewBtn.addEventListener('click', () => {
      // Gather inputs
      const selectedRadio = document.querySelector('input[name="question-opt"]:checked');
      let questionText = 'kal ghumne chale? 🚗';
      
      if (selectedRadio) {
        if (selectedRadio.value === 'custom') {
          questionText = inputCustomQuestion.value.trim() || 'Will you answer me?';
        } else {
          questionText = selectedRadio.value;
        }
      }

      proposalData.theirName = inputTheirName.value.trim() || 'Someone Special';
      proposalData.yourName = inputYourName.value.trim() || 'Someone';
      proposalData.question = questionText;
      proposalData.successMessage = inputSuccessMessage.value.trim() || 'I love you!';

      // Enter preview mode
      openPreview();
    });
  }
}

// Setup Event Listeners for Recipient/Preview Page
function setupPreviewListeners() {
  // Dodging button events: mouseenter (desktop), touchstart (mobile)
  noBtn.addEventListener('mouseenter', dodgeNoButton);
  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevents triggers twice on touch
    dodgeNoButton();
  });
  
  // Back door: if they somehow click it
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeNoButton();
  });

  // YES button click triggers confetti & success panel
  yesBtn.addEventListener('click', () => {
    triggerCelebration();
  });

  // Back to editor button
  backBtn.addEventListener('click', () => {
    previewView.classList.add('hidden');
    editorView.classList.remove('hidden');
    // Stop music when returning to editor
    pauseMusic();
  });

  // Mute/Unmute audio button
  muteBtn.addEventListener('click', toggleMusic);

  // Generate shareable link
  generateLinkBtn.addEventListener('click', generateShareableLink);

  // Copy shareable link
  copyLinkBtn.addEventListener('click', copyLinkToClipboard);
}

// Dodge action for the No button
function dodgeNoButton() {
  // Ensure the No button has absolute/fixed positioning relative to screen
  if (noBtn.style.position !== 'fixed') {
    noBtn.style.position = 'fixed';
  }

  const pad = 35;
  // Bounding rect calculations
  const maxX = window.innerWidth - noBtn.offsetWidth - pad;
  const maxY = window.innerHeight - noBtn.offsetHeight - pad;

  // Make sure it teleports somewhere visible and random
  let newX = Math.max(pad, Math.floor(Math.random() * maxX));
  let newY = Math.max(pad, Math.floor(Math.random() * maxY));

  // Let's ensure it doesn't overlap the YES button (which is around the middle of screen)
  const yesRect = yesBtn.getBoundingClientRect();
  const threshold = 100;
  
  // If it's too close to the YES button, adjust it
  if (Math.abs(newX - yesRect.left) < threshold && Math.abs(newY - yesRect.top) < threshold) {
    newX = (newX + 150) % maxX;
    newY = (newY + 150) % maxY;
  }

  noBtn.style.left = `${newX}px`;
  noBtn.style.top = `${newY}px`;
}

// Open Preview Mode
function openPreview() {
  // Populate labels
  recipientHeading.innerText = `For ${proposalData.theirName} 💖`;
  questionHeading.innerText = proposalData.question;
  senderSignature.innerText = `From: ${proposalData.yourName} 💌`;

  // Update layout visibility
  editorView.classList.add('hidden');
  previewView.classList.remove('hidden');

  // Reset the No button positioning back to normal layout
  noBtn.style.position = '';
  noBtn.style.left = '';
  noBtn.style.top = '';

  // Show back button since we are in local preview
  if (!isSharedLink) {
    backBtn.classList.remove('hidden');
  } else {
    backBtn.classList.add('hidden');
  }

  // Play music on preview open
  playMusic();
}

// Confetti blast & Success view trigger
function triggerCelebration() {
  previewView.classList.add('hidden');
  successView.classList.remove('hidden');

  // Populate custom success card text
  successMessageDisplay.innerText = proposalData.successMessage;
  senderSignatureSuccess.innerText = `~ ${proposalData.yourName}`;

  // Configure action panel buttons depending on mode
  if (isSharedLink) {
    shareControls.classList.add('hidden');
    createOwnControls.classList.remove('hidden');
  } else {
    shareControls.classList.remove('hidden');
    createOwnControls.classList.add('hidden');
  }

  // Fire multi-stage canvas-confetti bursts for premium feedback
  const duration = 4 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // Left burst
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
    // Right burst
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
  }, 250);
}

// Generate shareable link encoded via base64 JSON payload
function generateShareableLink() {
  const payload = {
    t: proposalData.theirName,
    y: proposalData.yourName,
    q: proposalData.question,
    m: proposalData.successMessage
  };

  try {
    // Encodes UTF-8 string to base64 correctly
    const jsonString = JSON.stringify(payload);
    const utf8Bytes = new TextEncoder().encode(jsonString);
    const binaryString = Array.from(utf8Bytes).map(b => String.fromCharCode(b)).join('');
    const base64String = btoa(binaryString);

    const shareUrl = `${window.location.origin}${window.location.pathname}?p=${encodeURIComponent(base64String)}`;
    
    // Set value in readonly output box
    shareLinkInput.value = shareUrl;
    linkOutputContainer.classList.remove('hidden');

    // Auto copy
    copyLinkToClipboard();
  } catch (error) {
    console.error('Failed to encode share link:', error);
    showToast('Error generating link! 😢');
  }
}

// Copy sharing link text
function copyLinkToClipboard() {
  const linkText = shareLinkInput.value;
  if (!linkText) return;

  navigator.clipboard.writeText(linkText)
    .then(() => {
      showToast('Link copied to clipboard! 📋');
    })
    .catch(err => {
      console.error('Could not copy text: ', err);
      // Fallback manual selection
      shareLinkInput.select();
      showToast('Select text manually to copy! 📎');
    });
}

// Toast notification helper
function showToast(message) {
  toast.innerText = message;
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 3500);
}

// Check and parse URL search parameters for shared proposal data
function checkUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const base64Payload = urlParams.get('p');

  if (base64Payload) {
    try {
      // Decode base64 payload to UTF-8
      const binaryString = atob(decodeURIComponent(base64Payload));
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const jsonString = new TextDecoder().decode(bytes);
      const data = JSON.parse(jsonString);

      if (data.t && data.y && data.q && data.m) {
        proposalData = {
          theirName: data.t,
          yourName: data.y,
          question: data.q,
          successMessage: data.m
        };
        isSharedLink = true;

        // Skip editor entirely and jump to custom proposal preview page!
        openPreview();
      }
    } catch (e) {
      console.error('Failed to parse URL payload:', e);
      showToast('Could not load custom love page. 😢');
    }
  }
}

// Music Playback Controls
function playMusic() {
  bgMusic.play()
    .then(() => {
      isAudioPlaying = true;
      iconSoundOn.classList.remove('hidden');
      iconSoundOff.classList.add('hidden');
    })
    .catch(err => {
      console.log('Audio autoplay blocked by browser policy. Interaction needed.');
      isAudioPlaying = false;
      iconSoundOn.classList.add('hidden');
      iconSoundOff.classList.remove('hidden');
    });
}

function pauseMusic() {
  bgMusic.pause();
  isAudioPlaying = false;
  iconSoundOn.classList.add('hidden');
  iconSoundOff.classList.remove('hidden');
}

function toggleMusic() {
  if (isAudioPlaying) {
    pauseMusic();
  } else {
    playMusic();
  }
}

function startMusicOnFirstClick() {
  // If preview is active, trigger music load/play
  if (!previewView.classList.contains('hidden') || !successView.classList.contains('hidden')) {
    playMusic();
  }
}
