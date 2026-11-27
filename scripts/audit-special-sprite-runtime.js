/* Read-only registry probe for the unminified game. No save or gameplay changes. */
(function (root) {
  'use strict';
  const target = {149:'Dragonite',212:'Scizor',260:'Swampert',445:'Garchomp'};
  const form = /(?:^|[^a-z0-9])(mega(?:[-_ ]?[xy])?|gigantamax|gmax|dynamax|primal|ultra[-_ ]?burst|terastal(?:lization|ization)?|tera|z[-_ ]?move)(?=$|[^a-z0-9])/i;
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  function audit(game) {
    if (!game || !game.DEX_BY || !game.SPRITE_META) throw Error('Game registries unavailable; use an initialized unminified game.');
    const dex = game.DEX_BY, sprites = game.SPRITE_META;
    function evidence(key) {
      const mon = own(dex,key) && dex[key], meta = own(sprites,key) && sprites[key];
      return {key:String(key),name:mon && typeof mon.name==='string'?mon.name:null,
        dexRegistered:!!mon,spriteMetaRegistered:!!meta,
        spriteMetaKeys:meta && typeof meta==='object'?Object.keys(meta).sort():[],
        status:'unverified'};
    }
    const keys = [...new Set([...Object.keys(dex),...Object.keys(sprites)])].sort();
    const candidates = keys.filter(k=>{
      const mon = own(dex,k) && dex[k];
      const values = [k,mon && mon.name,mon && mon.form,mon && mon.formName,mon && mon.slug];
      return values.some(v=>typeof v==='string' && form.test(v));
    }).map(evidence);
    return {schema:1,scope:'runtime registry evidence only',dexEntries:Object.keys(dex).length,
      spriteEntries:Object.keys(sprites).length,
      baseTargets:Object.keys(target).map(k=>({...evidence(k),expectedSpecies:target[k]})),
      formCandidates:candidates,
      note:'Registration is not proof of usable art, eight directions, animation, normal/shiny completeness, or redistribution permission. No match does not prove absence.'};
  }
  if (typeof module==='object' && module.exports) module.exports=audit;
  else root.PKMSVVSpriteAudit=audit;
})(typeof globalThis==='object'?globalThis:this);
