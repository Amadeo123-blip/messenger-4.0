const chatBox = document.getElementById('chat-box');
const messageInput = document.getElementById('message-input');
const chatForm = document.getElementById('chat-form');
const recordBtn = document.getElementById('record-btn');

let mediaRecorder = null;
let audioChunks = [];

// Formatowanie czasu w mm:ss
function formatDuration(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

// Dodawanie wiadomości do czatu
function appendMessage(content, type = 'text', duration = null) {
  const message = document.createElement('div');
  message.classList.add('message', type);

  if (type === 'text') {
    message.textContent = content;
  } else if (type === 'audio') {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = content;
    message.appendChild(audio);

    if (duration !== null) {
      const dur = document.createElement('div');
      dur.classList.add('audio-duration');
      dur.textContent = `Długość: ${formatDuration(duration)}`;
      message.appendChild(dur);
    }
  }

  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Obsługa wysłania wiadomości tekstowej
chatForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  appendMessage(text, 'text');
  messageInput.value = '';
});

// Obsługa nagrywania głosówki
recordBtn.addEventListener('pointerdown', async () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') return; // już nagrywa

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = e => {
      if (e.data.size > 0) audioChunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(audioBlob);

      const audioElem = new Audio(audioUrl);
      audioElem.addEventListener('loadedmetadata', () => {
        appendMessage(audioUrl, 'audio', audioElem.duration);
      });
    };

    mediaRecorder.start();
    recordBtn.classList.add('recording');
  } catch (e) {
    alert('Brak dostępu do mikrofonu lub inny błąd.');
    console.error(e);
  }
});

recordBtn.addEventListener('pointerup', () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    recordBtn.classList.remove('recording');
  }
});

recordBtn.addEventListener('pointerleave', () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    recordBtn.classList.remove('recording');
  }
});