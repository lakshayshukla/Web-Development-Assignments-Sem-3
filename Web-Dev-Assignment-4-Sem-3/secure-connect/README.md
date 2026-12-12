# Secure Connect & Communication Platform (Web Dev III - Lab 4)

Node.js + Express + JWT + bcrypt + dotenv + Socket.IO + MongoDB (Mongoose) + EventEmitter.

## Setup
```bash
npm install
cp .env.example .env     # values edit karo
# MongoDB local chalu hona chahiye (ya Atlas URI MONGO_URI me daalo)
npm start
```
Server: http://localhost:5000  |  Chat test page: http://localhost:5000

## API
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/signup | - | Register (bcrypt hash) -> 201 |
| POST | /api/auth/login | - | JWT token + httpOnly cookie `token` |
| GET | /api/auth/me | JWT | Current user |
| POST | /api/auth/logout | JWT | Clear cookie |
| POST | /api/notes | JWT | Create note |
| GET | /api/notes | JWT | List own notes |
| GET/PUT/DELETE | /api/notes/:id | JWT | Own note CRUD |
| GET | /api/admin/users | JWT + admin | List users (RBAC) |
| DELETE | /api/admin/users/:id | JWT + admin | Delete user |

Token do tarah se bhej sakte ho: `Authorization: Bearer <token>` ya `Cookie: token=<token>`.
Bina token ke -> `403 {"message":"No token provided"}`.

Admin banne ke liye `.env` ke `ADMIN_EMAIL` se signup karo.

## Socket.IO events
Connect with `io({ auth: { token } })`.
Client -> server: `joinRoom(room)`, `leaveRoom(room)`, `chatMessage({room,text})`, `typing({room})`
Server -> client: `history`, `chatMessage`, `systemMessage`, `typing`

## EventEmitter
`src/events/appEvents.js` shared emitter; events: `user:registered`, `user:loggedIn`, `user:loggedOut`,
`note:created|updated|deleted`, `chat:message`. Listeners: `src/events/listeners.js`.

## Quick test (Postman)
1. POST /api/auth/signup `{"username":"victor","email":"victor@example.com","password":"123456"}`
2. POST /api/auth/login -> cookie set ho jayegi
3. POST /api/notes `{"title":"My First Note","content":"..."}`
4. GET /api/notes

## Output Screenshots

### Fig 1 - Signup and Login
**Signup (201 Created)**

![Signup](screenshots/1-signup.png)

**Login (200 OK, JWT token + cookie)**

![Login](screenshots/2-login.png)

### Fig 2 - Notes API
**Without token (403 Forbidden)**

![No token](screenshots/3-notes-no-token-403.png)

**Create note with valid JWT (201 Created)**

![Create note](screenshots/4-create-note-201.png)

**List notes with valid JWT (200 OK)**

![Get notes](screenshots/5-get-notes-200.png)

### Fig 3 - Real-Time Chat (Socket.IO)
**Two users chatting in room "general"**

![Chat in browser](screenshots/6-chat-browser.png)

**Server console (connections, room joins, messages, EventEmitter logs)**

![Chat console](screenshots/7-chat-console.png)
