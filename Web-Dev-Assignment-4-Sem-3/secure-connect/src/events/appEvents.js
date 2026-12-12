const EventEmitter = require('events');

// Single shared emitter poori app ke liye
module.exports = new EventEmitter();
