const count = v => Number.isInteger(v) && v >= 0 ? v : null;
export const blank = () => ({
  runs: 0,
  fewest: null,
  reboots: null,
  splits: []
});
// Saved data can be edited or come from an older version. Keep only what is usable.
export function clean(value) {
  const splits = Array.isArray(value?.splits) ? value.splits : [];
  const ordered = splits.length <= 50 && splits.every((v, i) => Number.isFinite(v) && v > 0 && (!i || v >= splits[i - 1]));
  return {
    runs: count(value?.runs) || 0,
    fewest: count(value?.fewest),
    reboots: count(value?.reboots),
    splits: ordered ? [...splits] : []
  };
}
// best is the fastest time in seconds, or 0. reboots and splits describe that same run.
export function add(best, record, run) {
  const faster = !best || run.time < best;
  const cleaner = record.fewest === null || run.reboots < record.fewest;
  return {
    best: faster ? run.time : best,
    record: {
      runs: record.runs + 1,
      fewest: cleaner ? run.reboots : record.fewest,
      reboots: faster ? run.reboots : record.reboots,
      splits: faster ? [...run.splits] : record.splits
    },
    faster,
    cleaner
  };
}
// A room can change between versions, so its crystals must match the saved splits.
export const target = (best, record, crystals) => best && record.splits.length === crystals ? record.splits : [];
export const signed = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2) + ' s';
export function compare(best, run, result) {
  const lines = [];
  if (!best) lines.push('First clear of this room');
  else lines.push((result.faster ? 'New best time' : 'Best time ' + best.toFixed(2) + ' s') + ' (' + signed(run.time - best) + ')');
  if (best && result.cleaner) lines.push('Fewest reboots so far: ' + run.reboots);
  return lines.join('\n');
}
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
export function describe(name, best, record) {
  if (!best) return name + '\nNot cleared yet';
  const parts = ['Best ' + best.toFixed(2) + ' s' + (record.reboots === null ? '' : ' with ' + plural(record.reboots, 'reboot'))];
  if (record.fewest !== null) parts.push('Fewest reboots ' + record.fewest);
  if (record.runs) parts.push(plural(record.runs, 'clear'));
  return name + '\n' + parts.join(' · ');
}
