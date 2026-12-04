import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import type { Plugin } from 'vite';

// Move the inlined app script to the end of <body>, so the boot screen paints
// before the browser has to read ~1.5 MB of JavaScript.
const scriptToBodyEnd = (): Plugin => ({
  name: 'script-to-body-end',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html'];
    if (!html || html.type !== 'asset' || typeof html.source !== 'string') return;
    const src = html.source;
    const start = src.indexOf('<script type="module"');
    if (start < 0) return;
    const end = src.indexOf('</script>', start) + '</script>'.length;
    const tag = src.slice(start, end);
    html.source = (src.slice(0, start) + src.slice(end)).replace('</body>', `${tag}\n</body>`);
  }
});

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), scriptToBodyEnd()],
  build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 5000 }
});
