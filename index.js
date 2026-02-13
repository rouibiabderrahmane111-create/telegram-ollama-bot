import 'dotenv/config';
import './telegram.js';
import http from 'http';

// Render needs a port to be open to keep the service "Live"
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
    res.writeHead(200);
    res.end('Bot is running');
}).listen(PORT);

console.log(`🤖 Bot running with AI and listening on port ${PORT}...`);
