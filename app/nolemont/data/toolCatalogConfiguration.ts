import { ToolCatalogConfig, ToolFilterOption } from '@/app/nolemont/types';

const option = (
  id: string,
  name: string,
  description = ''
): ToolFilterOption => ({
  id,
  code: id.replace(/-/g, '_').toUpperCase(),
  name,
  description,
});

export const defaultToolCatalogConfiguration: ToolCatalogConfig = {
  groups: [
    option(
      'drilling-fastening',
      'Bušenje i zavrtanje',
      'Alati za bušenje, zavrtanje i odvrtanje.'
    ),
    option(
      'hammer-demolition',
      'Čekići i rušenje',
      'Alati za udarno bušenje, štemovanje i rušenje.'
    ),
    option(
      'sawing-cutting',
      'Testere i sečenje',
      'Alati za rezanje različitih materijala.'
    ),
    option(
      'grinding-polishing',
      'Brušenje i poliranje',
      'Alati za brušenje, završnu obradu i poliranje.'
    ),
    option('woodworking', 'Obrada drveta', 'Alati namenjeni obradi drveta.'),
    option('multi-tools', 'Višenamenski alati'),
    option('dust-extraction', 'Usisavanje i otprašivanje'),
    option('other', 'Ostalo'),
  ],
  types: [
    ['drill', 'drilling-fastening', 'Bušilica'],
    ['drill-driver', 'drilling-fastening', 'Bušilica-odvijač'],
    ['impact-drill', 'drilling-fastening', 'Udarna bušilica'],
    ['impact-drill-driver', 'drilling-fastening', 'Udarna bušilica-odvijač'],
    ['impact-driver', 'drilling-fastening', 'Udarni odvijač'],
    ['impact-wrench', 'drilling-fastening', 'Udarni ključ'],
    ['screwdriver', 'drilling-fastening', 'Odvijač'],
    ['angle-drill', 'drilling-fastening', 'Ugaona bušilica'],
    ['diamond-drill', 'drilling-fastening', 'Dijamantska bušilica'],
    ['sds-plus-hammer', 'hammer-demolition', 'SDS Plus čekić'],
    ['sds-max-hammer', 'hammer-demolition', 'SDS Max čekić'],
    ['demolition-hammer', 'hammer-demolition', 'Čekić za rušenje'],
    ['circular-saw', 'sawing-cutting', 'Kružna testera'],
    ['jigsaw', 'sawing-cutting', 'Ubodna testera'],
    ['reciprocating-saw', 'sawing-cutting', 'Sabljasta testera'],
    ['mitre-saw', 'sawing-cutting', 'Potezna testera'],
    ['table-saw', 'sawing-cutting', 'Stona testera'],
    ['concrete-saw', 'sawing-cutting', 'Testera za beton'],
    ['band-saw', 'sawing-cutting', 'Tračna testera'],
    ['metal-saw', 'sawing-cutting', 'Testera za metal'],
    ['wire-saw', 'sawing-cutting', 'Testera sa sajlom'],
    ['wall-saw', 'sawing-cutting', 'Zidna testera'],
    ['cutter', 'sawing-cutting', 'Rezač'],
    ['nibbler', 'sawing-cutting', 'Grickalica za lim'],
    ['metal-shears', 'sawing-cutting', 'Makaze za metal'],
    ['power-cutter', 'sawing-cutting', 'Sekač'],
    ['angle-grinder', 'grinding-polishing', 'Ugaona brusilica'],
    ['die-grinder', 'grinding-polishing', 'Ravna brusilica'],
    ['random-orbit-sander', 'grinding-polishing', 'Ekscentrična brusilica'],
    ['finishing-sander', 'grinding-polishing', 'Vibraciona brusilica'],
    ['belt-sander', 'grinding-polishing', 'Tračna brusilica'],
    ['polisher', 'grinding-polishing', 'Polirka'],
    ['router', 'woodworking', 'Glodalica'],
    ['planer', 'woodworking', 'Hoblerica'],
    ['multi-tool', 'multi-tools', 'Multifunkcionalni alat'],
    ['mixer', 'multi-tools', 'Mešač'],
    ['heat-gun', 'multi-tools', 'Fen za vrući vazduh'],
    ['concrete-vibrator', 'multi-tools', 'Vibrator za beton'],
    ['dispenser', 'multi-tools', 'Dozator'],
    ['vacuum-cleaner', 'dust-extraction', 'Usisivač'],
    ['blower', 'dust-extraction', 'Duvač'],
    ['nailer', 'other', 'Ekserica'],
    ['stapler', 'other', 'Heftalica'],
    ['direct-fastening-tool', 'other', 'Alat za direktno pričvršćivanje'],
    ['riveting-tool', 'other', 'Alat za zakivanje'],
    ['cable-crimper', 'other', 'Klešta za kablove'],
    ['punching-tool', 'other', 'Probijač'],
    ['other-tool', 'other', 'Ostalo'],
  ].map(([id, groupId, name]) => ({
    id,
    code: id.replace(/-/g, '_').toUpperCase(),
    groupId,
    name,
    description: '',
  })),
  impactTypes: [
    option('no-impact', 'Bez udara'),
    option('impact', 'Udarni'),
    option('hammer', 'Čekić'),
    option('not-applicable', 'Nije primenljivo'),
  ],
  powerSources: [
    option('battery', 'Akumulatorski'),
    option('corded', 'Električni'),
  ],
};

export const sortToolOptions = <T extends ToolFilterOption>(items: T[]) =>
  [...items].sort((first, second) =>
    first.name.localeCompare(second.name, 'sr')
  );

export const getToolOptionName = (options: ToolFilterOption[], id: string) =>
  options.find(item => item.id === id)?.name ?? id;

export const createStableToolOptionId = (
  name: string,
  existingIds: string[]
) => {
  const base =
    name
      .trim()
      .toLocaleLowerCase('sr')
      .replace(/[čć]/g, 'c')
      .replace(/[š]/g, 's')
      .replace(/[ž]/g, 'z')
      .replace(/[đ]/g, 'dj')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'option';
  const ids = new Set(existingIds);
  if (!ids.has(base)) return base;
  let suffix = 2;
  while (ids.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
};
