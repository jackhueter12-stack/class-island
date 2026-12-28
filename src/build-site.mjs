// Packs the site for the web: one small script instead of forty, and a new version number so browsers never mix old and new.
// Run: node build-site.mjs <folder>. The readable files go in <folder>/src.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync, cpSync } from 'fs';
import { createHash } from 'crypto';
import esbuild from 'esbuild';
const out = process.argv[2]; if (!out) throw new Error('Say where to put it.');
const html = readFileSync('index.html', 'utf8'), names = [...html.matchAll(/<script src="([^"]+)"><\/script>\n?/g)].map(m => m[1]);
const lib = names.filter(n => n.startsWith('vendor/')), own = names.filter(n => !n.startsWith('vendor/'));
const small = async (t, loader) => (await esbuild.transform(t, { minify: true, loader, target: 'es2020', legalComments: 'none' })).code;
const site = '/* Class Island. The readable version is in src/. */\n' + lib.map(n => readFileSync(n, 'utf8').replace(/\/\/# sourceMappingURL.*$/m, '')).join('\n;\n') + '\n;\n' + (await Promise.all(own.map(n => small(readFileSync(n, 'utf8'), 'js')))).join('\n;\n');
const css = readFileSync('app.css', 'utf8'), v = createHash('sha256').update(site + css).digest('hex').slice(0, 10);
mkdirSync(out + '/vendor', { recursive: true });
writeFileSync(out + '/site.js', site); writeFileSync(out + '/app.css', css);
let page = html, first = true; for (const n of names) { page = page.replace(new RegExp(`<script src="${n.replace(/[.\/]/g, '\\$&')}"></script>\\n?`), first ? `<script defer src="site.js?v=${v}"></script>\n` : ''); first = false; }
page = page.replace('href="app.css"', `href="app.css?v=${v}"`);
writeFileSync(out + '/index.html', page);
writeFileSync(out + '/404.html', `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Class Island: page not found</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFD65C;color:#2B2A3A;font:700 22px/1.4 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}a{display:inline-block;background:#18808A;color:#fff;border:4px solid #2B2A3A;border-radius:16px 13px 18px 12px;padding:12px 24px;text-decoration:none}</style><div><h1>Nothing on this island</h1><p>That page doesn't exist, or it moved.</p><a href="/class-island/">Go to Class Island</a></div></html>`);
for (const f of ['peerjs.min.js', 'qrcode.min.js']) copyFileSync('vendor/' + f, out + '/vendor/' + f);   // loaded only when a game needs them
for (const f of ['favicon.svg', 'share.png', 'icon-180.png', 'icon-512.png', 'site.webmanifest', 'sounds.mp3', 'music.mp3', 'LICENSES.txt', 'README.md']) copyFileSync(f, out + '/' + f);
cpSync('fonts', out + '/fonts', { recursive: true });
rmSync(out + '/src', { recursive: true, force: true }); mkdirSync(out + '/src/vendor', { recursive: true });
for (const f of [...own, 'app.src.css', 'app.css', 'index.html', 'favicon.svg', 'tailwind.config.js', 'build-icons.mjs', 'build-site.mjs', 'package.json']) copyFileSync(f, out + '/src/' + f);
for (const f of readdirSync('vendor')) copyFileSync('vendor/' + f, out + '/src/vendor/' + f);
cpSync('fonts', out + '/src/fonts', { recursive: true }); mkdirSync(out + '/src/tools', { recursive: true }); copyFileSync('tools/make-sounds.py', out + '/src/tools/make-sounds.py');
console.log('site.js', Math.round(site.length / 1024), 'KB, version', v);
