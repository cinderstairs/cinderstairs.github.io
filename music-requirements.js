'use strict';

const FILE_MUSIC_PACKS = {
  kawaii: 'Kawaii Future Bass',
  complextro: 'Complextro',
  hitech: 'Hi-Tech Full-On'
};
const LOCAL_MUSIC_AUDIO = typeof location !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

function musicFileSlot(pack, zone, index) {
  if (!Object.hasOwn(FILE_MUSIC_PACKS, pack)) return null;
  return musicRequirements().find(slot => slot.zone === zone && slot.index === index) || null;
}
// Add an entry for a location that needs its own music (id, run predicate, English brief).
const SPECIAL_MUSIC_SCENES = [];
const MUSIC_BRIEFS = {
  fight: 'High-energy dungeon combat; a short distinct hook, immediate momentum, punchy drums and controlled rhythmic gaps.',
  camp: 'Sheltered campfire rest; mellow, warm textures and a restrained pulse with space for dialogue.',
  explore: 'Uneasy subterranean exploration; spacious evolving textures, light percussion and a sense of discovery.',
  market: 'Candlelit market; nimble, friendly mid-energy groove with clear space for menu sounds.',
  fallen: 'Defeat and reflection; a subdued elegy, sparse beat and a gentle repeating phrase.',
  'boss-warden': 'The Gravewarden strikes in heavy, deliberate swings; use iron-bell tones and a relentless processional motif.',
  'boss-matriarch': 'The Silk Matriarch weaves a trap; use quick interlocking phrases and a dangerous dance rhythm.',
  'boss-reaver': 'The Astral Reaver attacks from the void; use cold orbital motifs and unsettling rhythmic changes.',
  'boss-cantor': 'Ivara, the Brass Cantor, alternates protective chants and destructive bell ruptures; echo that contrast instrumentally.',
  'boss-hart': 'Morrow, the Rootbound Hart, roots its prey before charging; alternate creeping tension and surging antler-charge motifs.'
};

function musicRequirements() {
  const zones = new Set([...Object.keys(MUSIC_BRIEFS).filter(zone => !zone.startsWith('boss-')), ...Object.keys(MUSIC_TRACKS).filter(zone => !zone.startsWith('boss-')), ...SPECIAL_MUSIC_SCENES.map(scene => scene.id)]);
  const scenes = [...zones].flatMap(zone => {
    const tracks = MUSIC_TRACKS[zone]?.length ? MUSIC_TRACKS[zone] : [{id: zone}];
    const brief = SPECIAL_MUSIC_SCENES.find(scene => scene.id === zone)?.brief || MUSIC_BRIEFS[zone] || zone;
    return tracks.map((track, index) => ({
      id: track.id, zone, index, name: track.name || zone, brief
    }));
  });
  return scenes.concat(MINIBOSSES.map(boss => ({
    id: 'boss-' + boss.id, zone: 'boss-' + boss.id, index: 0, name: boss.name,
    brief: MUSIC_BRIEFS['boss-' + boss.id] || `${boss.name}; reflect the boss's combat moves: ${boss.moves.map(([name]) => name).join(', ')}.`
  })));
}

function gameMusicZone(run) {
  if (run.phase === 'fight' && run.enemy?.mini) return 'boss-' + run.enemy.id;
  const special = SPECIAL_MUSIC_SCENES.find(scene => scene.matches(run));
  if (special) return special.id;
  if (run.phase === 'fight' || run.phase === 'camp') return run.phase;
  if (['shop', 'trader'].includes(run.phase)) return 'market';
  return run.phase === 'dead' ? 'fallen' : 'explore';
}
