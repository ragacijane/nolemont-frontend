const fs = require('fs');
const path = require('path');

const catalogPath = path.join(
  process.cwd(),
  'app/nolemont/data/toolCatalog.ts'
);
const originalCatalogPath = path.join(
  process.cwd(),
  'nolemont-makita-hilti-catalog/app/nolemont/data/toolCatalog.ts'
);

const getValue = (block, field) => {
  const match = block.match(new RegExp(`${field}: ['\"]([^'\"]*)['\"]`));
  return match?.[1] ?? '';
};

const result = (toolGroup, toolType, impactType = 'Nije primenljivo') => ({
  toolGroup,
  toolType,
  impactType,
});

const groupIds = {
  'Bušenje i zavrtanje': 'drilling-fastening',
  'Čekići i rušenje': 'hammer-demolition',
  'Testere i sečenje': 'sawing-cutting',
  'Brušenje i poliranje': 'grinding-polishing',
  'Obrada drveta': 'woodworking',
  'Višenamenski alati': 'multi-tools',
  'Usisavanje i otprašivanje': 'dust-extraction',
  Ostalo: 'other',
};

const typeIds = {
  Bušilica: 'drill',
  'Bušilica-odvijač': 'drill-driver',
  'Udarna bušilica': 'impact-drill',
  'Udarna bušilica-odvijač': 'impact-drill-driver',
  'Udarni odvijač': 'impact-driver',
  'Udarni ključ': 'impact-wrench',
  Odvijač: 'screwdriver',
  'Ugaona bušilica': 'angle-drill',
  'Dijamantska bušilica': 'diamond-drill',
  'SDS Plus čekić': 'sds-plus-hammer',
  'SDS Max čekić': 'sds-max-hammer',
  'Čekić za rušenje': 'demolition-hammer',
  'Kružna testera': 'circular-saw',
  'Ubodna testera': 'jigsaw',
  'Sabljasta testera': 'reciprocating-saw',
  'Potezna testera': 'mitre-saw',
  'Stona testera': 'table-saw',
  'Testera za beton': 'concrete-saw',
  'Tračna testera': 'band-saw',
  'Testera za metal': 'metal-saw',
  'Testera sa sajlom': 'wire-saw',
  'Zidna testera': 'wall-saw',
  Rezač: 'cutter',
  'Grickalica za lim': 'nibbler',
  'Makaze za metal': 'metal-shears',
  Sekač: 'power-cutter',
  'Ugaona brusilica': 'angle-grinder',
  'Ravna brusilica': 'die-grinder',
  'Ekscentrična brusilica': 'random-orbit-sander',
  'Vibraciona brusilica': 'finishing-sander',
  'Tračna brusilica': 'belt-sander',
  Polirka: 'polisher',
  Glodalica: 'router',
  Hoblerica: 'planer',
  'Multifunkcionalni alat': 'multi-tool',
  Mešač: 'mixer',
  'Fen za vrući vazduh': 'heat-gun',
  'Vibrator za beton': 'concrete-vibrator',
  Dozator: 'dispenser',
  Usisivač: 'vacuum-cleaner',
  Duvač: 'blower',
  Ekserica: 'nailer',
  Heftalica: 'stapler',
  'Alat za direktno pričvršćivanje': 'direct-fastening-tool',
  'Alat za zakivanje': 'riveting-tool',
  'Klešta za kablove': 'cable-crimper',
  Probijač: 'punching-tool',
  Ostalo: 'other-tool',
};

const impactIds = {
  'Bez udara': 'no-impact',
  Udarni: 'impact',
  Čekić: 'hammer',
  'Nije primenljivo': 'not-applicable',
};

const classify = (name, model) => {
  const normalized = name.toLocaleLowerCase('sr');

  if (normalized.includes('čekić za rušenje')) {
    return result('Čekići i rušenje', 'Čekić za rušenje', 'Čekić');
  }
  if (normalized.includes('čekić')) {
    const isSdsMax =
      /^(TE (50|60|70)|DHR400|HR0(11|12)|HR(3541|4002|4003))/.test(model);
    return result(
      'Čekići i rušenje',
      isSdsMax ? 'SDS Max čekić' : 'SDS Plus čekić',
      'Čekić'
    );
  }

  if (normalized.includes('dijamantsk')) {
    return result('Bušenje i zavrtanje', 'Dijamantska bušilica', 'Bez udara');
  }
  if (normalized.includes('ugaona bušilica')) {
    return result('Bušenje i zavrtanje', 'Ugaona bušilica', 'Bez udara');
  }
  if (normalized.includes('udarna bušilica-odvijač')) {
    return result('Bušenje i zavrtanje', 'Udarna bušilica-odvijač', 'Udarni');
  }
  if (normalized.includes('bušilica-odvijač')) {
    const isImpact = /^DHP|^HP0|^SF .*H/.test(model);
    return result(
      'Bušenje i zavrtanje',
      isImpact ? 'Udarna bušilica-odvijač' : 'Bušilica-odvijač',
      isImpact ? 'Udarni' : 'Bez udara'
    );
  }
  if (normalized.includes('udarna bušilica')) {
    return result('Bušenje i zavrtanje', 'Udarna bušilica', 'Udarni');
  }
  if (normalized.includes('bušilica/odvijač')) {
    return result('Bušenje i zavrtanje', 'Bušilica-odvijač', 'Bez udara');
  }
  if (normalized.includes('bušilica')) {
    return result('Bušenje i zavrtanje', 'Bušilica', 'Bez udara');
  }
  if (normalized.includes('udarni ključ')) {
    return result('Bušenje i zavrtanje', 'Udarni ključ', 'Udarni');
  }
  if (normalized.includes('udarni odvijač')) {
    return result('Bušenje i zavrtanje', 'Udarni odvijač', 'Udarni');
  }
  if (normalized.includes('odvijač')) {
    return result('Bušenje i zavrtanje', 'Odvijač', 'Bez udara');
  }

  if (normalized.includes('ugaona brusilica') || /^AG /.test(model)) {
    return result('Brušenje i poliranje', 'Ugaona brusilica');
  }
  if (normalized.includes('ravna brusilica') || /^GDG /.test(model)) {
    return result('Brušenje i poliranje', 'Ravna brusilica');
  }
  if (/^(GFB|GPB|GTB) /.test(model)) {
    return result('Brušenje i poliranje', 'Tračna brusilica');
  }
  if (/^WFE /.test(model)) {
    return result('Brušenje i poliranje', 'Ekscentrična brusilica');
  }
  if (/^(WFO|DWS) /.test(model)) {
    return result('Brušenje i poliranje', 'Vibraciona brusilica');
  }
  if (normalized.includes('brusilica')) {
    return result('Brušenje i poliranje', 'Ravna brusilica');
  }
  if (normalized.includes('polirk')) {
    return result('Brušenje i poliranje', 'Polirka');
  }

  if (normalized.includes('zidna testera')) {
    return result('Testere i sečenje', 'Zidna testera');
  }
  if (normalized.includes('testera sa sajlom')) {
    return result('Testere i sečenje', 'Testera sa sajlom');
  }
  if (normalized.includes('testera za beton')) {
    return result('Testere i sečenje', 'Testera za beton');
  }
  if (normalized.includes('sabljasta')) {
    return result('Testere i sečenje', 'Sabljasta testera');
  }
  if (normalized.includes('potezna')) {
    return result('Testere i sečenje', 'Potezna testera');
  }
  if (normalized.includes('prenosna tračna')) {
    return result('Testere i sečenje', 'Tračna testera');
  }
  if (normalized.includes('testera za metal')) {
    return result('Testere i sečenje', 'Testera za metal');
  }
  if (normalized.includes('testera za šine')) {
    return result('Testere i sečenje', 'Testera za metal');
  }
  if (
    normalized.includes('kružna testera') ||
    normalized.includes('testera sa uranjanjem')
  ) {
    return result('Testere i sečenje', 'Kružna testera');
  }
  if (
    normalized.includes('testera/rezni alat') ||
    normalized === 'električna testera'
  ) {
    if (/^(SB )/.test(model))
      return result('Testere i sečenje', 'Tračna testera');
    if (/^(SJD|SJT)/.test(model))
      return result('Testere i sečenje', 'Ubodna testera');
    if (/^(SR |WSR)/.test(model))
      return result('Testere i sečenje', 'Sabljasta testera');
    if (/^(SMT)/.test(model))
      return result('Testere i sečenje', 'Testera za metal');
    if (/^(SM )/.test(model))
      return result('Testere i sečenje', 'Potezna testera');
    if (/^(SCO)/.test(model)) return result('Testere i sečenje', 'Rezač');
    if (/^(SC|WSC)/.test(model))
      return result('Testere i sečenje', 'Kružna testera');
  }
  if (normalized.includes('grickalica')) {
    return result('Testere i sečenje', 'Grickalica za lim');
  }
  if (normalized.includes('makaze za metal')) {
    return result('Testere i sečenje', 'Makaze za metal');
  }
  if (normalized.includes('sekač') || normalized.includes('rezač')) {
    return result(
      'Testere i sečenje',
      normalized.includes('rezač') ? 'Rezač' : 'Sekač'
    );
  }

  if (normalized.includes('glodalica'))
    return result('Obrada drveta', 'Glodalica');
  if (normalized.includes('hoblerica'))
    return result('Obrada drveta', 'Hoblerica');
  if (normalized.includes('višenamenski'))
    return result('Višenamenski alati', 'Multifunkcionalni alat');
  if (normalized.includes('mešač'))
    return result('Višenamenski alati', 'Mešač');
  if (normalized.includes('fen za vrući'))
    return result('Višenamenski alati', 'Fen za vrući vazduh');
  if (normalized.includes('vibrator za beton'))
    return result('Višenamenski alati', 'Vibrator za beton');
  if (normalized.includes('dozator'))
    return result('Višenamenski alati', 'Dozator');
  if (normalized.includes('usisivač'))
    return result('Usisavanje i otprašivanje', 'Usisivač');
  if (normalized.includes('duva'))
    return result('Usisavanje i otprašivanje', 'Duvač');

  if (normalized.includes('zabijač eksera'))
    return result('Ostalo', 'Ekserica');
  if (normalized.includes('heftalica')) return result('Ostalo', 'Heftalica');
  if (normalized.includes('direktno pričvršćivanje'))
    return result('Ostalo', 'Alat za direktno pričvršćivanje');
  if (normalized.includes('zakivanje'))
    return result('Ostalo', 'Alat za zakivanje');
  if (normalized.includes('klešta za presovanje'))
    return result('Ostalo', 'Klešta za kablove');
  if (normalized.includes('probijač') || normalized.includes('probijanje'))
    return result('Ostalo', 'Probijač');

  return result('Ostalo', 'Ostalo');
};

const source = fs.readFileSync(catalogPath, 'utf8');
const originalSource = fs.readFileSync(originalCatalogPath, 'utf8');
const originalPowerByModel = new Map();
originalSource.replace(/  \{\n[\s\S]*?\n  \},/g, block => {
  originalPowerByModel.set(
    getValue(block, 'modelNumber'),
    getValue(block, 'powerSource')
  );
  return block;
});
const counts = new Map();
const unresolved = [];
let records = 0;

const updated = source.replace(/  \{\n[\s\S]*?\n  \},/g, block => {
  const name = getValue(block, 'name');
  const model = getValue(block, 'modelNumber');
  if (!name || !model) return block;

  records += 1;
  const classification = classify(name, model);
  counts.set(
    classification.toolGroup,
    (counts.get(classification.toolGroup) ?? 0) + 1
  );
  if (classification.toolType === 'Ostalo') unresolved.push(model);

  const powerSourceId =
    (getValue(block, 'powerSource') || originalPowerByModel.get(model)) ===
    'Električni'
      ? 'corded'
      : 'battery';
  const withoutExisting = block.replace(
    /\n    (powerSource|toolGroup|toolType|impactType|powerSourceId|toolGroupId|toolTypeId|impactTypeId): '[^']+',/g,
    ''
  );
  return withoutExisting.replace(
    /(    defaultLocationId: '[^']*',)/,
    `$1\n    powerSourceId: '${powerSourceId}',\n    toolGroupId: '${groupIds[classification.toolGroup]}',\n    toolTypeId: '${typeIds[classification.toolType]}',\n    impactTypeId: '${impactIds[classification.impactType]}',`
  );
});

if (records !== 348) {
  throw new Error(`Očekivano 348 zapisa, pronađeno ${records}.`);
}

fs.writeFileSync(catalogPath, updated);
console.log(
  JSON.stringify(
    { records, groups: Object.fromEntries(counts), unresolved },
    null,
    2
  )
);
