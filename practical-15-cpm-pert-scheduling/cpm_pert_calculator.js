const activities = [
  { id: 'A', name: 'Scope', preds: [], to: 2, tm: 3, tp: 4 },
  { id: 'B', name: 'SRS', preds: ['A'], to: 4, tm: 6, tp: 8 },
  { id: 'C', name: 'Design', preds: ['B'], to: 5, tm: 7, tp: 9 },
  { id: 'D', name: 'Auth & Store', preds: ['C'], to: 6, tm: 8, tp: 10 },
  { id: 'E', name: 'UI Layout', preds: ['C'], to: 4, tm: 5, tp: 6 },
  { id: 'F', name: 'Rooms & WS', preds: ['D'], to: 7, tm: 9, tp: 11 },
  { id: 'G', name: 'DM & Search', preds: ['F'], to: 4, tm: 6, tp: 8 },
  { id: 'H', name: 'UI WS Sync', preds: ['E', 'F'], to: 3, tm: 5, tp: 7 },
  { id: 'I', name: 'Testing', preds: ['G', 'H'], to: 4, tm: 6, tp: 8 },
  { id: 'J', name: 'SQA & Release', preds: ['I'], to: 3, tm: 5, tp: 7 }
];

const map = new Map();
for (const act of activities) {
  const te = (act.to + 4 * act.tm + act.tp) / 6;
  const sd = (act.tp - act.to) / 6;
  const variance = sd * sd;
  map.set(act.id, { ...act, te, sd, variance, es: 0, ef: 0, ls: 0, lf: 0, slack: 0, succs: [] });
}

for (const act of map.values()) {
  for (const p of act.preds) {
    map.get(p).succs.push(act.id);
  }
}

for (const act of map.values()) {
  act.es = act.preds.length === 0 ? 0 : Math.max(...act.preds.map((p) => map.get(p).ef));
  act.ef = act.es + act.te;
}

const projectDuration = Math.max(...Array.from(map.values()).map((a) => a.ef));

for (const act of Array.from(map.values()).reverse()) {
  act.lf = act.succs.length === 0 ? projectDuration : Math.min(...act.succs.map((s) => map.get(s).ls));
  act.ls = act.lf - act.te;
  act.slack = Number((act.ls - act.es).toFixed(4));
}

const criticalPath = Array.from(map.values()).filter((a) => a.slack === 0);
const cpVariance = criticalPath.reduce((sum, a) => sum + a.variance, 0);
const cpStdDev = Math.sqrt(cpVariance);
const targetDays = 52;
const zScore = (targetDays - projectDuration) / cpStdDev;

console.table(
  Array.from(map.values()).map((a) => ({
    ID: a.id,
    Activity: a.name,
    Te: Number(a.te.toFixed(2)),
    ES: Number(a.es.toFixed(2)),
    EF: Number(a.ef.toFixed(2)),
    LS: Number(a.ls.toFixed(2)),
    LF: Number(a.lf.toFixed(2)),
    Slack: a.slack,
    Critical: a.slack === 0 ? 'YES' : 'NO'
  }))
);

console.log(`Critical Path: ${criticalPath.map((a) => a.id).join(' -> ')}`);
console.log(`Project Duration: ${projectDuration} working days`);
console.log(`CP Variance: ${cpVariance.toFixed(3)}, Std Dev: ${cpStdDev.toFixed(3)} days`);
console.log(`Z-Score for ${targetDays} days: ${zScore.toFixed(3)}`);
