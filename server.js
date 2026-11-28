const express = require('express');
const path = require('path');
const store = require('./lib/store');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Collections
const users = store.collection('users');
const chats = store.collection('chats');
const messages = store.collection('messages');

// Seed data
const SEED_USERS = [
  { name: 'Alice', email: 'alice@example.com', password: 'pass123', phone: '111-111-1111' },
  { name: 'Bob', email: 'bob@example.com', password: 'pass456', phone: '222-222-2222' },
  { name: 'Charlie', email: 'charlie@example.com', password: 'pass789', phone: '333-333-3333' }
];

const SEED_CHATS = [
  { title: 'General Chat', ownerEmail: 'alice@example.com' },
  { title: 'Project Discussion', ownerEmail: 'bob@example.com' },
  { title: 'Random', ownerEmail: 'charlie@example.com' }
];

const SEED_MESSAGES = [
  { chatId: 1, role: 'user', content: 'Hello!' },
  { chatId: 1, role: 'assistant', content: 'Hi there! How can I help?' },
  { chatId: 1, role: 'user', content: 'What is Node.js?' },
  { chatId: 2, role: 'user', content: 'Plan for Q3' },
  { chatId: 2, role: 'assistant', content: 'Sure, let’s outline goals.' },
  { chatId: 3, role: 'user', content: 'Tell me a joke.' }
];

// Health
app.get('/api/health', async (req, res) => {
  try {
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

// ─────────────────────────── USERS ───────────────────────────

app.get('/api/users', async (req, res) => {
  try {
    const all = await users.list();
    const safe = all.map(({ password, ...u }) => u);
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const created = await users.create({ name, email, password, phone });
    const { password: _, ...safe } = created;
    res.status(201).json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/users/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const all = await users.list();
    const user = all.find(u => u.email === email && u.password === password);
    if (!user) {
      return res.status(401).json({ error: 'invalid credentials' });
    }
    const { password: _, ...safe } = user;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await users.get(Number(req.params.id));
    if (!user) {
      return res.status(404).json({ error: 'not found' });
    }
    const { password: _, ...safe } = user;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const ok = await users.remove(Number(req.params.id));
    if (!ok) {
      return res.status(404).json({ error: 'not found' });
    }
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

// ─────────────────────────── CHATS ───────────────────────────

app.get('/api/chats', async (req, res) => {
  try {
    const all = await chats.list();
    res.json(all);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/chats', async (req, res) => {
  try {
    const { title, ownerEmail } = req.body;
    const created = await chats.create({ title, ownerEmail });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/chats/:id', async (req, res) => {
  try {
    const chat = await chats.get(Number(req.params.id));
    if (!chat) {
      return res.status(404).json({ error: 'not found' });
    }
    res.json(chat);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.delete('/api/chats/:id', async (req, res) => {
  try {
    const ok = await chats.remove(Number(req.params.id));
    if (!ok) {
      return res.status(404).json({ error: 'not found' });
    }
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

// ─────────────────────────── MESSAGES ───────────────────────────

app.get('/api/messages', async (req, res) => {
  try {
    const all = await messages.list();
    res.json(all);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/messages', async (req, res) => {
  try {
    const { chatId, role, content } = req.body;
    const created = await messages.create({ chatId, role, content });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/messages/:id', async (req, res) => {
  try {
    const msg = await messages.get(Number(req.params.id));
    if (!msg) {
      return res.status(404).json({ error: 'not found' });
    }
    res.json(msg);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.delete('/api/messages/:id', async (req, res) => {
  try {
    const ok = await messages.remove(Number(req.params.id));
    if (!ok) {
      return res.status(404).json({ error: 'not found' });
    }
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

// ─────────────────────────── ASK ───────────────────────────

app.post('/api/messages/ask', async (req, res) => {
  try {
    const { chatId, content } = req.body;
    // Save user message
    const userMsg = await messages.create({ chatId, role: 'user', content });

    // Build context from last 10 messages of this chat
    const all = await messages.list();
    const chatMessages = all.filter(m => m.chatId === chatId);
    const recent = chatMessages.slice(-10);
    const context = recent.map(m => `${m.role}: ${m.content}`).join('\n');

    // Call AI endpoint
    const url = `https://apiz.xcasper.space/api/ai/gemini?query=${encodeURIComponent(context)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('AI service error');
    }
    const data = await response.json();
    const replyText = data.reply;

    // Save assistant message
    const assistantMsg = await messages.create({ chatId, role: 'assistant', content: replyText });

    res.json({ reply: replyText });
  }catch (e) {
    res.status(500).json({ err: e.message });
  }
});

// Listen
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});

// Safety net added by Agent Bera: a throwing handler must not kill the app.
process.on('unhandledRejection', (e) => { console.error('[unhandledRejection]', e && e.message); });
