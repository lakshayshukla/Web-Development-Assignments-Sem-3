const appEvents = require('./appEvents');

appEvents.on('user:registered', (user) => console.log(`[event] user:registered -> ${user.username} (${user.email})`));
appEvents.on('user:loggedIn', (user) => console.log(`[event] user:loggedIn -> ${user.username}`));
appEvents.on('user:loggedOut', (user) => console.log(`[event] user:loggedOut -> ${user.username}`));
appEvents.on('note:created', (note) => console.log(`[event] note:created -> "${note.title}" by ${note.owner}`));
appEvents.on('note:updated', (note) => console.log(`[event] note:updated -> "${note.title}"`));
appEvents.on('note:deleted', (note) => console.log(`[event] note:deleted -> "${note.title}"`));
appEvents.on('chat:message', (msg) => console.log(`[event] chat:message in ${msg.room} from ${msg.username}`));
