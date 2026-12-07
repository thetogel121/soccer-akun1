// Tiny static server for playtesting DERBY DAY locally: node serve.ts [port]
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameRoot = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const port = Number(process.argv[2] ?? 8137);
const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.json': 'application/json',
};

createServer((request, response) => {
  const urlPath = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  const relative = normalize(urlPath === '/' ? 'index.html' : urlPath.slice(1));
  const filePath = join(gameRoot, relative);
  if (!filePath.startsWith(gameRoot + sep) && filePath !== gameRoot) {
    response.writeHead(403).end('forbidden'); return;
  }
  try {
    if (!statSync(filePath).isFile()) throw new Error('not a file');
  } catch { response.writeHead(404).end('not found'); return; }
  response.writeHead(200, { 'content-type': mimeTypes[extname(filePath)] ?? 'application/octet-stream' });
  createReadStream(filePath).pipe(response);
}).listen(port, () => console.log(`DERBY DAY at http://localhost:${port}/`));
