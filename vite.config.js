import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import viteCompression from 'vite-plugin-compression';

const SITE_URL = 'https://sanjay-nesan-j.web.app';

// The site is a single-page app, so every route is served the same index.html
// (whose canonical points at the home page). For each extra public route we
// emit a copy of the built page with its own title / description / canonical,
// and firebase.json rewrites the clean URL to that file. Keep these routes in
// sync with src/App.jsx and public/sitemap.xml.
const ROUTE_PAGES = [
  {
    path: '/designs/gallery',
    file: 'designs/gallery.html',
    title: 'Design Gallery | Sanjay Nesan J | Portfolio',
    description:
      'Browse the full design gallery of Sanjay Nesan J: posters, logos, thumbnails and social media creatives.',
  },
];

const escapeAttr = (v) =>
  v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function routePages() {
  let outDir = 'dist';
  return {
    name: 'seo-route-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, 'index.html'), 'utf-8');
      for (const page of ROUTE_PAGES) {
        const url = `${SITE_URL}${page.path}`;
        const title = escapeAttr(page.title);
        const desc = escapeAttr(page.description);
        const replacements = [
          [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
          [/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${desc}$2`],
          [/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`],
          [/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`],
          [/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`],
          [/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${desc}$2`],
          [/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`],
          [/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${desc}$2`],
        ];
        let html = base;
        for (const [re, to] of replacements) {
          if (!re.test(html)) throw new Error(`[seo-route-pages] pattern not found: ${re}`);
          html = html.replace(re, to);
        }
        const target = path.join(outDir, page.file);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, html);
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    routePages(),
    viteCompression({
      algorithm: 'brotliCompress',
      ext: '.br',
      threshold: 102400, // Compress only if file > 100KB
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    target: 'es2015',
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    cssCodeSplit: true,
    assetsInlineLimit: 0, // Avoid base64 inlining
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'react';
            if (id.includes('framer-motion')) return 'motion';
            if (id.includes('gsap')) return 'gsap';
            return 'vendor';
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
});
