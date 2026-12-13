const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const port = Number(process.env.PORT || 4173);
http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const type = types[path.extname(name)];
    if (!type || !/^(assets\/)?[\w.-]+$/.test(name)) return res.writeHead(404).end();
    fs.readFile(path.join(__dirname, name), (error, data) => {
      if (error) return res.writeHead(404).end();
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(data);
    });
  })
  .listen(port, '127.0.0.1', () => console.log('Cyber Rush at http://127.0.0.1:' + port));
