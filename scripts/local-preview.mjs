// After npm run build, create a browser-openable entry point inside dist.
// Opening via file: cannot fetch relative binary URLs. Embed the data that
// the renderer requests and leave ordinary images, fonts and credits local.
import { build } from 'vite';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const { output } = await build({
  plugins: [
    {
      name: 'preview-entry',
      transform(code, id) {
        if (id.endsWith('/app/page.tsx'))
          return code.replace(
            'new URLSearchParams(location.search)',
            "new URLSearchParams(location.search || '?body=male&region=thorax&layout=explode')",
          );
      },
    },
  ],
  configFile: false,
  root: resolve(root, 'web'),
  base: './',
  build: {
    write: false,
    copyPublicDir: false,
    modulePreload: false,
    rolldownOptions: {
      output: { codeSplitting: false },
    },
  },
});
const scripts = output.filter((item) => item.type === 'chunk');
if (scripts.length !== 1 || scripts[0].imports.length) throw new Error('Expected one independent script');
const payload = {};
for (const dir of ['models', 'ct']) {
  for (const file of readdirSync(resolve(dist, dir), { recursive: true })) {
    if (!/\.(json|gz)$/.test(file)) continue;
    const path = resolve(dist, dir, file);
    payload[relative(dist, path)] = readFileSync(path).toString('base64');
  }
}
for (const name of ['atlas', 'atlas-female', 'bonehub', 'study-male', 'study-female']) {
  const manifest = JSON.parse(readFileSync(resolve(dist, 'models', name + '.json')));
  for (const chunk of manifest.chunks) {
    const key = (chunk.gzip || chunk.url).replace(/^\.?\//, '');
    if (!payload[key]) payload[key] = readFileSync(resolve(dist, key)).toString('base64');
  }
}
const html = readFileSync(resolve(dist, 'index.html'), 'utf8')
  .replace(/<script type="module".*?<\/script>|<link rel="modulepreload"[^>]*>/g, '')
  .replace('rel="stylesheet" crossorigin', 'rel="stylesheet"');
const setup = `<script>
const data = ${JSON.stringify(payload)};
const originalFetch = window.fetch.bind(window);
window.fetch = async (url,options)=>{
  const key=String(url).replace(/^\\.?\\//,'');
  if(!Object.hasOwn(data,key))return originalFetch(url,options);
  options?.signal?.throwIfAborted();
  const bytes=Uint8Array.from(atob(data[key]),c=>c.charCodeAt(0));
  return new Response(bytes);
};
if(location.protocol==='file:'){
  const replace=history.replaceState.bind(history);
  history.replaceState=(...args)=>{try{return replace(...args)}catch(e){if(e.name!=='SecurityError')throw e}};
}
</script>`;
writeFileSync(
  resolve(dist, 'preview.html'),
  html.replace(
    '</body>',
    () =>
      setup +
      '<script type="module">' +
      scripts[0].code.replace(/<\/script/gi, '<\\/script') +
      '</script></body>',
  ),
);
console.log('Preview ready:', resolve(dist, 'preview.html'));
