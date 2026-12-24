const messagesDiv = document.querySelector('.msgs');
const msgInput = document.querySelector('.inputmsg');
const sendBtn = document.querySelector('.send-btn');
const replyPreview = document.querySelector('.reply-preview');
const replyPreviewText = document.querySelector('.reply-preview-text');
const cancelReplyBtn = document.querySelector('.cancel-reply');

let replyingTo = null;

cancelReplyBtn.addEventListener('click', () => {
  replyingTo = null;
  replyPreview.style.display = 'none';
});

msgInput.addEventListener('keydown', (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    msgInput.style.height = 'auto' ;
    sendBtn.click();
  }
});

msgInput.addEventListener('input', () => {
  msgInput.style.height = 'auto';
  msgInput.style.height = Math.min(msgInput.scrollHeight, 80) + 'px';
});

sendBtn.addEventListener('click', () => {
  const text = msgInput.value.trim();
  if (!text) return;

  socket.emit('private_message', {
    to: recievername,
    text,
    from: sendername,
    replyTo: replyingTo
  });

  msgInput.value = '';
  replyingTo = null;
  replyPreview.style.display = 'none';
});

socket.on('new_message', (msg) => {
  if (msg.from === sendername || msg.from === recievername) {
    const bubble = document.createElement('div');
    bubble.className = msg.from === sendername ? 'msg sent' : 'msg received';

    if (msg.replyTo) {
      const quote = document.createElement('div');
      quote.className = 'reply-quote';
      quote.textContent = `${msg.replyTo.sender}: ${msg.replyTo.text}`;
      bubble.appendChild(quote);
    }

    const body = document.createElement('div');
    body.textContent = msg.text;
    bubble.appendChild(body);

    bubble.addEventListener('click', () => {
      replyingTo = { sender: msg.from, text: msg.text };
      replyPreviewText.textContent = `${msg.from}: ${msg.text}`;
      replyPreview.style.display = 'flex';
      msgInput.focus();
    });

    messagesDiv.appendChild(bubble);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }
});