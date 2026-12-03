// Optional local preview. Double-clicking index.html also works without Node.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
};
const files = new Set([
  'index.html',
  'style.css',
  'lab-panels.css',
  'app.js',
  'core.js',
  'models.js',
  'learning-labs.js',
  'language-labs.js',
  'systems-labs.js',
  'data/field-guide.js',
  'data/mission-hints.js',
  'assets/mark.svg',
  'assets/workstation.svg',
  ...Array.from({ length: 9 }, (_, i) => 'assets/lab-' + (i + 1) + '.svg'),
]);
const server = http.createServer((req, res) => {
  let name;
  try {
    name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
  } catch {
    res.writeHead(400);
    return res.end();
  }
  if (!files.has(name)) {
    res.writeHead(404);
    return res.end();
  }
  fs.readFile(path.join(root, name), (err, data) => {
    res.writeHead(err ? 404 : 200, {
      'Content-Type': types[path.extname(name)] + '; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    res.end(err ? 'Missing' : data);
  });
});
server.listen(4874, '127.0.0.1', () => console.log('AIQuest: http://127.0.0.1:4874/'));
