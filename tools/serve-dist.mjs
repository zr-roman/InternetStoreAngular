import { createServer } from 'node:http';
import { open } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('dist/internet-store/browser');
const types = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

async function readRegularFile(file) {
  const handle = await open(file, 'r');
  try {
    if (!(await handle.stat()).isFile()) throw new Error('Not a file');
    return await handle.readFile();
  } finally {
    await handle.close();
  }
}

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    const requested = resolve(root, '.' + pathname);
    if (requested !== root && !requested.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }

    let file = requested;
    let contents;
    try {
      contents = await readRegularFile(file);
    } catch {
      if (extname(requested)) {
        response.writeHead(404).end();
        return;
      }
      file = resolve(root, 'index.html');
      contents = await readRegularFile(file);
    }

    response.writeHead(200, {
      'content-type': types[extname(file)] ?? 'application/octet-stream',
    });
    response.end(contents);
  } catch {
    response.writeHead(500).end();
  }
}).listen(4318, '127.0.0.1');
