'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const {inventory,tags} = require('../scripts/audit-special-sprites.cjs');
const audit = require('../scripts/audit-special-sprite-runtime.js');
test('form markers are not substrings of Meganium or Yanmega',()=>{
  assert.deepEqual(tags('Meganium Yanmega'),[]);
  assert.deepEqual(tags('Scizor-Mega.png charizard_mega-x.png gmax'),['gmax','mega','mega-x']);
});
test('read-only inventory separates image and text evidence, never certifies art',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'pkmsvv-audit-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  fs.mkdirSync(path.join(root,'assets')); fs.mkdirSync(path.join(root,'js'));
  fs.writeFileSync(path.join(root,'assets','scizor-mega.png'),'fixture, not real PNG');
  fs.writeFileSync(path.join(root,'assets','149.png'),'numeric fixture');
  fs.writeFileSync(path.join(root,'js','data.js'),'const ability="mega-launcher";');
  const r=inventory(root);
  assert.equal(r.imagesScanned,2); assert.equal(r.imageCandidates.length,1);
  assert.equal(r.textCandidates.length,1); assert.equal(r.targets[1].status,'unverified');
  assert.deepEqual(r.targets[1].namedImageCandidates,['assets/scizor-mega.png']);
  assert.equal(r.targets[0].status,'unverified');
  assert.equal(fs.readFileSync(path.join(root,'assets','scizor-mega.png'),'utf8'),'fixture, not real PNG');
});
test('missing game and missing runtime registries fail explicitly',()=>{
  assert.throws(()=>inventory(path.join(os.tmpdir(),'nonexistent-pkmsvv-audit-root')),/Expected unpacked/);
  assert.throws(()=>audit({}),/registries unavailable/);
});
test('runtime probe distinguishes base and form keys without mutating game',()=>{
  const g={DEX_BY:{149:{name:'Dragonite'},212:{name:'Scizor'},10001:{name:'Mega Scizor'},154:{name:'Meganium'}},SPRITE_META:{149:{atlas:'base'},10001:{atlas:'candidate'}}};
  const before=JSON.stringify(g), r=audit(g);
  assert.equal(r.baseTargets[0].spriteMetaRegistered,true);
  assert.equal(r.baseTargets[1].dexRegistered,true); assert.equal(r.baseTargets[1].spriteMetaRegistered,false);
  assert.deepEqual(r.formCandidates.map(x=>x.key),['10001']);
  assert.equal(r.formCandidates[0].status,'unverified'); assert.equal(JSON.stringify(g),before);
});
