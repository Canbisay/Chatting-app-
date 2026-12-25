// load friends in home page
let myFriends = [];

async function loadFriends() {
  const res = await fetch('/chat/friends', { cache: 'no-store' });
  const friends = await res.json();
  const friendlist = document.querySelector('#chatBox');

  if (!friends || friends.length === 0) return;

  const welcome = document.querySelector('.welcomeText');
  if (welcome) welcome.style.display = "none";

  myFriends = friends;
  friendlist.innerHTML = '';

  friends.forEach((friend) => {
    const div = document.createElement('div');
    div.className = 'friend-box';
    div.textContent = friend;

    // open friend chat from home page 

    div.addEventListener('click', () => {
      window.location.href = `/chat/${friend}`;
    });

    friendlist.appendChild(div);
  });
}

loadFriends();

/* ---------- search ---------- */
const searchInput = document.getElementById('searchInput');
const results = document.getElementById('results');
const chatarea = document.getElementById('chatBox');

// to see lists of users available while searching 
let searchRequestId = 0;

searchInput.addEventListener('input', async () => {
  const q = searchInput.value.trim();
  const currentRequest = ++searchRequestId;

  if (!q) {
    results.innerHTML = '';
    return;
  }

  const res = await fetch(`/chat/search?q=${encodeURIComponent(q)}`);
  const users = await res.json();

  // Ignore if the user has already typed something newer
  if (currentRequest !== searchRequestId) return;

  results.innerHTML = '';

  // Also prevent duplicates if the database itself returns the same name twice
  const seen = new Set();

  users.forEach(user => {
    if (
      !user ||
      !user.name ||
      user.name === sendername ||
      myFriends.includes(user.name) ||
      seen.has(user.name)
    ) return;

    seen.add(user.name);

    const div = document.createElement('div');
    div.className = 'user-box';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = user.name;

    const btn = document.createElement('button');
    btn.textContent = 'Add';
    btn.className = 'user-box-btn';

    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const addRes = await fetch('/chat/addfriends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friends: user.name })
      });

      if (addRes.ok) {
        btn.remove();
        myFriends.push(user.name);
        await loadFriends();
      }
    });

    div.appendChild(nameSpan);
    div.appendChild(btn);

    div.addEventListener('click', () => {
      window.location.href = `/chat/${encodeURIComponent(user.name)}`;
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

