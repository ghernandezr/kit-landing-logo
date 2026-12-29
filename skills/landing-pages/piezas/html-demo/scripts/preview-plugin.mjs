/* A Vite plugin that previews one demo window alone:
   /preview?entry=<absolute path to an entry .jsx> mounts that file in a
   bare page, so each window (and each helper agent's work) is checked
   without the site around it.

   // vite.config.js (or a scratch config that extends it)
   import { htmlDemoPreview } from './skills/html-demo/scripts/preview-plugin.mjs';
   export default {
     plugins: [react(), htmlDemoPreview()],
     server: { host: '127.0.0.1', fs: { allow: ['.', '<this skill folder>', '<scratch folder>'] } },
   };
   Keep fs.strict on: only files inside the project root or fs.allow are served.

   An entry imports the page's styles and renders the window at the width
   the page will show it:

   import { createRoot } from 'react-dom/client';
   import '/src/styles.css';
   import StepWindow from '/skills/html-demo/scripts/StepWindow.jsx';
   import { STEPS } from '/src/demos/import.jsx';
   createRoot(document.getElementById('root')).render(
     <div style={{ width: 820, padding: 40 }}><StepWindow steps={STEPS} /></div>,
   );

   Run it with its own cache folder and port, so it never fights the
   project's own dev server:
   npx vite --config scratch/vite.preview.mjs  (cacheDir: 'scratch/cache') */
import { realpathSync, statSync } from 'node:fs';
import { extname, isAbsolute, relative, resolve } from 'node:path';

const ENTRY_TYPES = ['.jsx', '.tsx', '.js', '.ts'];

function isInside(folder, file) {
  const path = relative(folder, file);
  return path !== '' && !path.startsWith('..') && !isAbsolute(path);
}

/**
 * The real path of an entry inside an allowed folder, or null.
 * The text is checked before touching the disk: on Windows, just looking up a
 * network path (\\host\share) sends the user's credentials to that host.
 */
function resolveEntry(entry, folders) {
  if (/^[\\/]{2}/.test(entry) || !isAbsolute(entry) || !ENTRY_TYPES.includes(extname(entry))) return null;
  if (!folders.some(folder => isInside(resolve(folder), resolve(entry)))) return null;
  try {
    // Again on the real path, so a symlink cannot lead outside.
    const file = realpathSync(entry);
    if (!statSync(file).isFile() || !ENTRY_TYPES.includes(extname(file))) return null;
    return folders.some(folder => isInside(realpathSync(folder), file)) ? file : null;
  } catch {
    return null;
  }
}

/** A file path as a /@fs URL, safe inside an HTML attribute. */
function toFsUrl(file) {
  const parts = file.replaceAll('\\', '/').split('/').filter(Boolean);
  return `/@fs/${parts.map(part => encodeURIComponent(part).replace(/^([A-Za-z])%3A$/, '$1:')).join('/')}`;
}

export function htmlDemoPreview({ theme = 'dark' } = {}) {
  return {
    name: 'html-demo-preview',
    configureServer(server) {
      server.middlewares.use('/preview', async (req, res) => {
        const entry = new URL(req.url, 'http://x').searchParams.get('entry');
        const { root, server: options } = server.config;
        const file = entry && resolveEntry(entry, [root, ...options.fs.allow]);
        if (!file) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'text/plain');
          return res.end('Add ?entry=<absolute path to a .jsx inside the project or server.fs.allow>');
        }
        const html = await server.transformIndexHtml(
          '/preview',
          `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>preview</title></head><body style="margin:0;background:#060607"><div id="root"></div><script type="module" src="${toFsUrl(file)}"></script></body></html>`,
        );
        res.setHeader('Content-Type', 'text/html');
        res.end(html);
      });
    },
  };
}
