  /* ---------- search ---------- */
    const searchInput = document.getElementById('searchInput');
    const results = document.getElementById('results');

    searchInput.addEventListener('input', async () => {
      const q = searchInput.value.trim();
      results.innerHTML = '';
      if (!q) return;
      
      const res = await fetch(`/chat/search?q=${encodeURIComponent(q)}`);
      const users = await res.json();

     searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          results.querySelector('.user-box')?.click();
        }
      });
      
      users.forEach(user => {
        const div = document.createElement('div');
        div.className = 'user-box';
        div.textContent = user.name;
        div.addEventListener('click', () => { 
          window.location.href = `/chat/${user.name}`;
        });
        results.appendChild(div);
      });
    });
    

       /* ---------- chat ---------- */
    const chatBox = document.getElementById('chatBox');
    const msgInput = document.getElementById('msgInput');
    const sendBtn = document.getElementById('sendBtn');

    // receiver id comes from the URL: /chat/:id
    const currentReceiverId = window.location.pathname.split('/')[2] || null;

    function addMessage(msg) {
      const div = document.createElement('div');
      // a message I sent has the other person as its receiver
      div.className = 'msg ' + (msg.receiver === currentReceiverId ? 'mine' : 'theirs');
      div.textContent = msg.text;
      chatBox.appendChild(div);
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function loadChat() {
      if (!currentReceiverId) return;
      const res = await fetch(`/messages/chat/${currentReceiverId}`);
      const msgs = await res.json();
      msgs.forEach(addMessage);
    }

    async function sendMessage(receiverId, text) {
      const res = await fetch(`/messages/send/${receiverId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      return res.json();
    }

    sendBtn.addEventListener('click', async () => {
      const text = msgInput.value.trim();
      if (!currentReceiverId || !text) return;
      const saved = await sendMessage(currentReceiverId, text);
      addMessage(saved);
      msgInput.value = '';
    });

    loadChat();

