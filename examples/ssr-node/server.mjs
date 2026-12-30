import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './dist/server/server.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const clientDir = join(root, 'dist/client');
const port = Number(process.env.PORT || 3456);

const MIME = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (url.pathname.startsWith('/assets/')) {
      const filePath = join(clientDir, url.pathname);
      const content = await readFile(filePath);
      res.writeHead(200, {
        'content-type': MIME[extname(filePath)] ?? 'application/octet-stream',
        'cache-control': 'public, max-age=31536000, immutable',
      });
      res.end(content);
      return;
    }

    if (url.pathname !== '/') {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    // Every request gets its own CSS-in-JS cache (see entry-server.tsx).
    const { html, styles, hydration } = render();
    const page = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>antd-solid SSR example</title>
    ${styles}
    ${hydration}
  </head>
  <body>
    <div id="root">${html}</div>
    <script type="module" src="/assets/app.js"></script>
  </body>
</html>`;

    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(page);
  } catch (error) {
    console.error(error);
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  }
});

server.listen(port, () => {
  console.log(`antd-solid SSR example running at http://localhost:${port}`);
});
