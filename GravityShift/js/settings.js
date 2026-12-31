export const info = {
  "title": "GravityShift",
  "story": "Gravity has failed at Helix Research Station. Guide maintenance bot G-17 across the reactor and recover the crystals that power the emergency exit.",
  "rules": "Collect every mint crystal, then enter the green portal. Spikes reboot G-17 at the entrance. Collected energy stays banked. Violet platforms move vertically.",
  "controls": "A / D or ← / → move. Space reverses gravity.",
  "pad": [["a", "←"], ["d", "→"], ["space", "Flip"]],
  "pitch": 430,
  "tag": "HELIX   /   G-17",
  "start": "Play Game",
  "select": "Level Selection",
  "help": "How to Play",
  "extra": "",
  "detail": "Gravity has failed at Helix Research Station. Guide maintenance bot G-17 across the reactor and recover the crystals that power the emergency exit.\n\nCollect every mint crystal, then enter the green portal. Spikes reboot G-17 at the entrance. Collected energy stays banked. Violet platforms move vertically.",
  "wave": false,
  "win": "Chamber clear",
  "loss": "Reboot"
};
export const files = {
  "world": "backgrounds/world.webp",
  "hero": "characters/hero.svg",
  "gem": "objects/gem.svg",
  "spike": "objects/spike.svg"
};
const paths = ["levels/level1", "levels/level2", "levels/level3" , "levels/level4"];
export async function load() {
  const parts = await Promise.all(paths.map(async path => {
    const response = await fetch(new URL('../' + path + '.json', import.meta.url));
    if (!response.ok) throw Error(path);
    return response.json();
  }));
  const levels = parts;
  for (const level of levels) {
    if (!level.name || !["crystals", "spikes", "ledges", "lifts"].every(key => Array.isArray(level[key]))) throw Error('Invalid map');
    if (!(level.crystals.length && level.spikes.every(row => row.length === 3))) throw Error('Invalid game data');
  }
  return levels;
}
