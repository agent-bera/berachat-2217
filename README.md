# BeraChat

Built with Agent Bera on BERAHOST from the prompt:

> Build BeraChat — a DeepSeek-style AI chat web app whose answers come from a live AI endpoint, with saved conversations and memory. Implement exactly these resources: (1) users — name, email, password, phone; POST /api/users to register, POST /api/users/login to log in, GET /api/users (list), GET /api/users/1 (one), DELETE /api/users/1. (2) chats — title, ownerEmail; POST /api/chats to create a chat, GET /api/chats (list), GET /api/chats/1 (one), DELETE /api/chats/1. (3) messages — chatId, role (user or assistant), content; POST /api/messages, GET /api/messages (list), GET /api/messages/1 (one), DELETE /api/messages/1. Special endpoint: POST /api/messages/ask accepts JSON {chatId, content} — the server saves the user message, builds one context prompt from that chat's last 10 saved messages (so the AI remembers the conversation), fetches https://apiz.xcasper.space/api/ai/gemini?query=<url-encoded context> from the server side, takes data.reply, saves it as an assistant message, and returns {reply}. The page looks like DeepSeek: a light-grey left sidebar listing the signed-in user's chats from the API with a prominent New Chat button and a delete button per chat; a clean white main area showing the open chat's messages (user messages right-aligned in blue bubbles, AI replies left in grey bubbles); a bottom composer with a text input and Send button that posts to api/messages/ask and appends both messages; working register and login forms; an API online/offline indicator in the header. Opening a chat loads its messages from the API. Fully responsive, sidebar collapsing on mobile.

## API

- `GET /api/health`
- `GET /api/users`
- `POST /api/users`
- `POST /api/users/login`
- `GET /api/users/1`
- `DELETE /api/users/1`
- `GET /api/chats`
- `POST /api/chats`
- `GET /api/chats/1`
- `DELETE /api/chats/1`
- `GET /api/messages`

## Run

```
npm install
npm start
```

The server listens on `process.env.PORT`. Data is stored in Postgres when DATABASE_URL is set, otherwise in memory (resetting on restart).
