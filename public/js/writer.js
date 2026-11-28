// public/js/writer.js

document.addEventListener('DOMContentLoaded', () => {
  const socket = io({ reconnection: true });
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token') || 'writer_default';
  const writerId = urlParams.get('writerId') || 'human_1';
  const writerName = urlParams.get('name') || 'Eboard Writer 1';

  const writerNameDisplay = document.getElementById('writerNameDisplay');
  const writerTextarea = document.getElementById('writerTextarea');
  const wordCountDisplay = document.getElementById('wordCountDisplay');
  const writerForm = document.getElementById('writerForm');
  const submitTextBtn = document.getElementById('submitTextBtn');
  const writerSubmittedBanner = document.getElementById('writerSubmittedBanner');

  writerNameDisplay.textContent = writerName;

  socket.emit('writer_join', { token, writerId, writerName }, (res) => {
    if (res && res.success) {
      if (res.prompt) {
        document.getElementById('promptText').textContent = res.prompt;
      }
    }
  });

  writerTextarea.addEventListener('input', () => {
    const words = writerTextarea.value.trim().split(/\s+/).filter(Boolean);
    const count = words.length;
    wordCountDisplay.textContent = `${count} / 60 words`;

    if (count > 60) {
      wordCountDisplay.style.color = 'var(--accent-red)';
      submitTextBtn.disabled = true;
    } else {
      wordCountDisplay.style.color = 'var(--text-muted)';
      submitTextBtn.disabled = false;
    }
  });

  writerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = writerTextarea.value.trim();
    if (!text) return;

    submitTextBtn.disabled = true;
    submitTextBtn.textContent = 'Submitting...';

    socket.emit('writer_submit', { text }, (res) => {
      if (res && res.success) {
        writerForm.style.display = 'none';
        writerSubmittedBanner.style.display = 'flex';
      } else {
        submitTextBtn.disabled = false;
        submitTextBtn.textContent = 'Submit Response to Stage';
        alert(res?.error || 'Failed to submit.');
      }
    });
  });
});
