'use strict';
// Read-only inventory of an unpacked PKMSVV game. No game code is evaluated.
const fs = require('node:fs');
const path = require('node:path');
const FORMS = /(?:^|[^a-z0-9])(mega(?:[-_ ]?[xy])?|gigantamax|gmax|dynamax|primal|ultra[-_ ]?burst|terastal(?:lization|ization)?|tera|z[-_ ]?move)(?=$|[^a-z0-9])/gi;
const TARGETS = {149:'Dragonite',212:'Scizor',260:'Swampert',445:'Garchomp'};
const IMAGE = /\.(png|gif|webp|jpg|jpeg|avif|svg)$/i;
const TEXT = /\.(js|json|xml|csv|txt)$/i;
const LIMIT = 16 * 1024 * 1024;
function tags(s) {
  return [...new Set([...String(s).matchAll(FORMS)].map(m => m[1].toLowerCase()))].sort();
}
function inventory(root) {
  root = path.resolve(root);
  for (const dir of ['assets','js']) {
    if (!fs.existsSync(path.join(root,dir)) || !fs.lstatSync(path.join(root,dir)).isDirectory()) {
      throw Error('Expected unpacked game directory with assets/ and js/: '+root);
    }
  }
  const files = [], skipped = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
      const p = path.join(dir,ent.name), rel = path.relative(root,p).split(path.sep).join('/');
      if (ent.isSymbolicLink()) { skipped.push({path:rel,reason:'symlink'}); continue; }
      if (ent.isDirectory()) walk(p);
      else if (ent.isFile()) files.push({p,rel});
    }
  }
  walk(path.join(root,'assets')); walk(path.join(root,'js'));
  const images = [], references = [];
  for (const {p,rel} of files) {
    if (IMAGE.test(rel)) {
      const forms = tags(rel);
      if (forms.length) images.push({path:rel,forms,bytes:fs.statSync(p).size});
    } else if (TEXT.test(rel)) {
      if (fs.statSync(p).size > LIMIT) { skipped.push({path:rel,reason:'text exceeds 16 MiB'}); continue; }
      const s = fs.readFileSync(p,'utf8');
      const forms = tags(s);
      if (forms.length) references.push({path:rel,forms});
    }
  }
  return {schema:1,scope:'filename and text evidence only; not visual or runtime QA',
    filesScanned:files.length,imagesScanned:files.filter(f=>IMAGE.test(f.rel)).length,
    imageCandidates:images,textCandidates:references,skipped,
    targets:Object.entries(TARGETS).map(([dex,name])=>({dex:Number(dex),name,
      namedImageCandidates:images.filter(i=>i.path.toLowerCase().includes(name.toLowerCase())).map(i=>i.path),
      status:'unverified'})),
    note:'A candidate is not a usable sprite. No candidate does not prove absence: numeric IDs, atlases and bundled metadata may hide forms.'};
}
module.exports = {inventory,tags};
if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw Error('Usage: node scripts/audit-special-sprites.cjs <unpacked-game-root>');
    console.log(JSON.stringify(inventory(process.argv[2]),null,2));
  } catch (e) { console.error(e.message); process.exitCode=1; }
}
