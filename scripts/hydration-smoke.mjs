#!/usr/bin/env node
/**
 * End-to-end SSR hydration smoke test for examples/ssr-node.
 *
 * 1. Starts the built Node SSR server (`examples/ssr-node/server.mjs`).
 * 2. Fetches the SSR HTML (includes extractStyle output + hydration bootstrap).
 * 3. Loads the client bundle inside jsdom and hydrates the server markup.
 * 4. Asserts: no errors/warnings, click + input interactivity works,
 *    hydrated style tags are reused without duplicates.
 *
 * Requires `pnpm --filter @antd-solid/example-ssr-node build` first.
 */
import { spawn } from 'node:child_process';
import { access, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const exampleDir = resolve(root, 'examples/ssr-node');
const serverEntry = resolve(exampleDir, 'server.mjs');
const clientAssets = resolve(exampleDir, 'dist/client/assets');

async function main() {
  try {
    await access(serverEntry);
    await access(clientAssets);
  } catch {
    console.error('SSR example is not built. Run: pnpm --filter @antd-solid/example-ssr-node build');
    process.exit(1);
  }

  const port = 3500 + Math.floor(Math.random() * 500);
  const server = spawn(process.execPath, ['server.mjs'], {
    cwd: exampleDir,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverOutput = '';
  server.stdout.on('data', (chunk) => (serverOutput += chunk));
  server.stderr.on('data', (chunk) => (serverOutput += chunk));

  const started = Date.now();
  while (!serverOutput.includes(`localhost:${port}`)) {
    if (server.exitCode !== null) {
      console.error('SSR server exited early:\n' + serverOutput);
      process.exit(1);
    }
    if (Date.now() - started > 8000) {
      server.kill();
      console.error('Timed out waiting for SSR server:\n' + serverOutput);
      process.exit(1);
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 50));
  }

  let html;
  try {
    const response = await fetch(`http://127.0.0.1:${port}/`);
    if (!response.ok) throw new Error(`Unexpected status ${response.status}`);
    html = await response.text();
  } finally {
    server.kill();
  }

  const clientFile = (await readdir(clientAssets)).find((name) => name.endsWith('.js'));
  if (!clientFile) throw new Error('No client JS bundle found in ' + clientAssets);
  const clientPath = resolve(clientAssets, clientFile);

  const errors = [];
  const dom = new JSDOM(html, {
    url: `http://127.0.0.1:${port}/`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.addEventListener('error', (event) => errors.push(String(event.error ?? event.message)));
  const origError = console.error;
  const origWarn = console.warn;
  console.error = (...args) => errors.push(args.map(String).join(' '));
  console.warn = (...args) => errors.push('warn: ' + args.map(String).join(' '));

  for (const key of [
    'window', 'document', 'navigator', 'location', 'history', 'Node', 'Element', 'HTMLElement',
    'HTMLInputElement', 'SVGElement', 'Text', 'Comment', 'DocumentFragment', 'Event', 'CustomEvent',
    'MouseEvent', 'KeyboardEvent', 'InputEvent', 'MutationObserver', 'requestAnimationFrame',
    'cancelAnimationFrame', 'getComputedStyle', 'matchMedia',
  ]) {
    if (key in window) {
      Object.defineProperty(globalThis, key, { value: window[key], writable: true, configurable: true });
    }
  }
  globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
  globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);

  try {
    // Execute inline bootstrap scripts (Solid 2 hydration script from SSR output).
    for (const script of window.document.querySelectorAll('script')) {
      if (script.textContent) window.eval(script.textContent);
    }
    globalThis._$HY = window._$HY;
    await import(pathToFileURL(clientPath).href + '?t=' + Date.now());
  } catch (error) {
    console.log('IMPORT ERROR:', error?.name, error?.message);
    console.log(String(error?.stack ?? '').split('\n').slice(0, 6).join('\n'));
    process.exit(1);
  }
  await new Promise((resolveWait) => setTimeout(resolveWait, 100));

  const rootEl = window.document.getElementById('root');
  const button = rootEl.querySelector('button');
  const input = rootEl.querySelector('input');
  const styleCountBefore = window.document.querySelectorAll('head style').length;

  const before = rootEl.textContent;
  button.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await new Promise((resolveWait) => setTimeout(resolveWait, 50));
  const after = rootEl.textContent;

  input.value = '小明';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  await new Promise((resolveWait) => setTimeout(resolveWait, 50));
  const afterInput = rootEl.textContent;
  const styleCountAfter = window.document.querySelectorAll('head style').length;

  console.error = origError;
  console.warn = origWarn;

  const checks = [
    ['no hydration errors or warnings', errors.length === 0, errors],
    ['initial SSR button shows 0', before.includes('服务端渲染按钮：0'), before],
    ['click increments count to 1', after.includes('服务端渲染按钮：1'), after],
    ['SSR input rendered', Boolean(input), input?.outerHTML],
    ['input event updates greeting', afterInput.includes('你好，小明！'), afterInput],
    ['style tags present from SSR', styleCountBefore > 0, styleCountBefore],
    ['hydration reuses styles without duplicates', styleCountAfter === styleCountBefore, { styleCountBefore, styleCountAfter }],
  ];

  let failed = false;
  for (const [label, ok, detail] of checks) {
    if (!ok) {
      failed = true;
      console.log(`✗ ${label}`);
      console.log('  detail:', detail);
    } else {
      console.log(`✓ ${label}`);
    }
  }
  if (failed) process.exit(1);
  console.log(`\nHydration smoke passed (${styleCountAfter} SSR style tags, no duplicates).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
