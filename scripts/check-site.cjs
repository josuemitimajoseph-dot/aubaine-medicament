/* Aubaine du Kivu — vérifications statiques sans dépendance externe. */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

let failed = 0;
const ok = (condition, label) => {
  if (condition) {
    console.log('OK ' + label);
  } else {
    failed += 1;
    console.error('FAIL ' + label);
  }
};

// 1. Syntaxe JS
try {
  execFileSync(process.execPath, ['--check', path.join(root, 'js', 'app.js')], { stdio: 'pipe' });
  ok(true, 'js/app.js syntaxe');
} catch {
  ok(false, 'js/app.js syntaxe');
}

// 2. Pages principales
ok(fs.existsSync(path.join(root, 'index.html')), 'index.html');
ok(fs.existsSync(path.join(root, 'medicament.html')), 'medicament.html');

// 3. Assets & liens locaux
const linkRe = /(?:href|src|poster)="([^"]+)"/g;
const pages = ['index.html', 'medicament.html'];
let broken = [];
for (const page of pages) {
  const html = read(page);
  let m;
  while ((m = linkRe.exec(html))) {
    const v = m[1];
    if (!v || v.startsWith('#') || /^(https?:|data:|mailto:|tel:|javascript:)/.test(v)) continue;
    const p = v.split('#')[0].split('?')[0];
    if (!p) continue;
    const resolved = path.resolve(root, p);
    if (!fs.existsSync(resolved)) broken.push(page + ' -> ' + v);
  }
}
ok(broken.length === 0, broken.length ? 'liens cassés: ' + broken.join(', ') : 'liens locaux & assets');

// 4. Vidéos
const videoDir = path.join(root, 'assets', 'video');
const clips = [1, 2, 3, 4, 5, 6].map((n) => 'aubaine-kivu-0' + n + '.mp4');
ok(clips.every((c) => fs.existsSync(path.join(videoDir, c)) && fs.statSync(path.join(videoDir, c)).size > 0), '6 séquences vidéo');
ok(fs.existsSync(path.join(videoDir, 'aubaine-kivu-pub-audiovizuel.mp4')), 'spot secours');

// 5. Image d’accueil
ok(fs.existsSync(path.join(root, 'assets', 'img', 'Rituel du Kivu, Aubaine et Zira.png')), 'Rituel du Kivu, Aubaine et Zira.png');

// 6. Contact + WhatsApp (les deux numéros)
const index = read('index.html');
const medicament = read('medicament.html');
const app = read('js/app.js');
const bothPages = index + '\n' + medicament + '\n' + app;
ok(bothPages.includes('0851306600'), 'numéro 0851306600');
ok(bothPages.includes('0899858093'), 'numéro 0899858093');
ok(bothPages.includes('wa.me/243851306600') && bothPages.includes('wa.me/243899858093'), 'WhatsApp les deux numéros');
ok(app.includes("'243851306600'") && app.includes("'243899858093'"), 'CONFIG.whatsapp deux numéros');
ok(bothPages.includes('josuemitimajoseph@gmail.com'), 'e-mail');

// 7. Hidden global
const css = read('css/style.css');
ok(/\[hidden\]\s*\{\s*display:\s*none\s*!important/.test(css), '[hidden] global');

if (failed) {
  console.error('\nAubaine du Kivu : ' + failed + ' contrôle(s) en échec.');
  process.exit(1);
}

console.log('\nAubaine du Kivu : tous les contrôles OK.');
