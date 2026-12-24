const messagesDiv = document.querySelector('.msgs');
const msgInput = document.querySelector('.inputmsg');
const sendBtn = document.querySelector('.send-btn');

// 1. Send message when clicking Send
msgInput.addEventListener('keydown', (e) => {
  if (e.key === "Enter") {
    e.preventDefault(); 
    sendBtn.click();
  }
});

sendBtn.addEventListener('click', () => {
  const text = msgInput.value.trim();
  console.log(text);
  if (!text) return;

  socket.emit('private_message', { to: recievername , text  , from : sendername});
  msgInput.value = '';
});


socket.on('new_message', (msg) => {
  if (msg.from === sendername || msg.from === recievername) {
    const bubble = document.createElement('div');
    bubble.className = msg.from === sendername ? 'msg sent' : 'msg received';
    bubble.textContent = msg.text;
    messagesDiv.appendChild(bubble);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }
});