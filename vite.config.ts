import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Keep APK/dist slim by excluding chapter_2+ JSONs from dist/data/scriptures
 * (index.json & chapter_1.json stay local for instant start; chapter_2+ load on demand from GitHub).
 */
function pruneCloudChaptersPlugin(): Plugin {
  // Large chapter_1.json files already verified on origin/main — fetched on demand from GitHub Raw CDN & cached in IndexedDB
  const CLOUD_ONLY_CH1 = new Set([
    'mahabharata',
    'valmiki_ramayana',
    'yajurveda_complete',
    'rigveda_complete',
    'ramcharitmanas_complete',
    'purva_mimamsa'
  ]);
  // Unreferenced / byte-identical duplicate PNGs already on origin/main (logo.png & icon-512.png remain local)
  const UNUSED_ROOT_PNGS = [
    'app_logo_aastha_golden.png',
    'app_logo_aastha_satvik.png',
    'logo_high_contrast.png',
    'logo_round.png',
    'hands_cropped_test.png'
  ];

  return {
    name: 'prune-cloud-chapters',
    closeBundle() {
      const scripturesDir = path.resolve(__dirname, 'dist/data/scriptures');
      if (fs.existsSync(scripturesDir)) {
        for (const entry of fs.readdirSync(scripturesDir, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const bookDir = path.join(scripturesDir, entry.name);
          for (const f of fs.readdirSync(bookDir)) {
            if (!/^chapter_(\d+)\.json$/.test(f)) continue;
            if (f !== 'chapter_1.json' || CLOUD_ONLY_CH1.has(entry.name)) {
              fs.unlinkSync(path.join(bookDir, f));
            }
          }
        }
      }
      // Preserve the small catalog for offline chapter selection.
      // Keep only gita_complete (hi & en) + manifest.json offline in dist/data/translations/
      // Remaining 983 chapters stay in public/data/translations/ & load on-demand from GitHub with SHA-256 verification.
      const trRoot = path.resolve(__dirname, 'dist/data/translations');
      if (fs.existsSync(trRoot)) {
        for (const langEntry of fs.readdirSync(trRoot, { withFileTypes: true })) {
          if (!langEntry.isDirectory()) continue;
          const langDir = path.join(trRoot, langEntry.name);
          for (const bookEntry of fs.readdirSync(langDir, { withFileTypes: true })) {
            if (bookEntry.isDirectory() && bookEntry.name !== 'gita_complete') {
              fs.rmSync(path.join(langDir, bookEntry.name), { recursive: true, force: true });
            }
          }
        }
      }
      // Remove duplicate dist/mediapipe/ copy — canonical local runtime is dist/hands/
      const dupMediaPipe = path.resolve(__dirname, 'dist/mediapipe');
      if (fs.existsSync(dupMediaPipe)) {
        fs.rmSync(dupMediaPipe, { recursive: true, force: true });
      }
      // Remove duplicate/unused root PNGs from dist/ (keeps public/ untouched)
      for (const png of UNUSED_ROOT_PNGS) {
        const pngPath = path.resolve(__dirname, 'dist', png);
        if (fs.existsSync(pngPath)) {
          fs.unlinkSync(pngPath);
        }
      }
      // Keep only the darshan catalog assets, including the three mandirs outside wallpapers.
      for (const rel of ['dist/images/mandirs', 'dist/images/deity_vigrahas']) {
        const imgDir = path.resolve(__dirname, rel);
        if (fs.existsSync(imgDir)) {
          fs.rmSync(imgDir, { recursive: true, force: true });
        }
      }
      const catalog = fs.readFileSync(path.resolve(__dirname, 'src/data/mandirLiveDarshanData.ts'), 'utf8');
      const images = new Set(catalog.match(/images\/[a-zA-Z0-9_/-]+\.(?:jpg|png|webp)/g));
      if (!images.size) throw new Error('Empty darshan catalog');
      for (const image of images) {
        const source = path.resolve(__dirname, 'public', image);
        const output = path.resolve(__dirname, 'dist', image);
        if (!fs.existsSync(output)) {
          fs.mkdirSync(path.dirname(output), {recursive:true});
          fs.copyFileSync(source, output);
        }
        if (!fs.statSync(output).size) throw new Error('Empty darshan asset: ' + image);
      }
    }
  };
}

// Serve the exact locked package locally. Loading is deferred until a photo is selected.
function offlineHands(): Plugin {
  const folder = path.resolve(__dirname, 'node_modules/@mediapipe/hands');
  const files = fs.readdirSync(folder).filter(name => /\.(js|wasm|binarypb|data|tflite)$/.test(name) && name !== 'hand_landmark_full.tflite');
  return {
    name: 'offline-hands',
    configureServer(server) {
      server.middlewares.use('/hands', (req, res, next) => {
        const name = req.url?.slice(1).split('?')[0];
        if (!name || !files.includes(name)) return next();
        res.setHeader('Content-Type', name.endsWith('.js') ? 'text/javascript' :
          name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream');
        fs.createReadStream(path.join(folder, name)).pipe(res);
      });
    },
    generateBundle() {
      for (const name of files) {
        this.emitFile({ type: 'asset', fileName: 'hands/' + name, source: fs.readFileSync(path.join(folder, name)) });
      }
      const license = fs.readFileSync(path.resolve(__dirname,'node_modules/typescript/LICENSE.txt'),'utf8');
      this.emitFile({type:'asset', fileName:'hands/LICENSE.txt',
        source:'MediaPipe Hands 0.4.1675469240, Google LLC. Distributed unmodified.\nhttps://github.com/google-ai-edge/mediapipe\n' + license.slice(0,license.indexOf('END OF TERMS AND CONDITIONS') + 27)});
    }
  };
}

export default defineConfig({
  plugins: [react(), offlineHands(), pruneCloudChaptersPlugin(), {
    name: 'free-only-release',
    apply: 'build',
    configResolved(config) {
      const env = config.env;
      if (env.VITE_AASTHA_TRANSLATOR_URL?.trim() ||
          ['VITE_ALLOW_PAID_API', 'VITE_ALLOW_PAID_INFERENCE', 'VITE_ALLOW_AUTOMATIC_UPGRADE']
            .some(key => /^(1|true|yes)$/i.test(env[key]?.trim() || ''))) {
        throw new Error('Free-only build requires static translation packs and no paid API flags.');
      }
    }
  }],
  server: {
    port: 3000,
    host: '127.0.0.1'
  },
  esbuild: {
    drop: ['console', 'debugger'],
    legalComments: 'none',
    keepNames: false,
    minifyWhitespace: true,
    minifyIdentifiers: true,
    minifySyntax: true
  },
  build: {
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[hash].js',
        chunkFileNames: 'assets/[hash].js',
        assetFileNames: 'assets/[hash][extname]',
        manualChunks: {
          'v-r': ['react', 'react-dom'],
          'v-p': ['jspdf', 'html2canvas'],
          'v-i': ['lucide-react'],
          'v-q': ['qrcode'],
          'v-c': ['@capacitor/core', '@capacitor/app', '@capacitor/browser', '@capacitor/network', '@capacitor/local-notifications', '@capacitor-community/admob']
        }
      }
    }
  }
});
