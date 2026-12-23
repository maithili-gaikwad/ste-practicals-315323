const components = [
  { name: 'External Inputs (EI)', counts: [4, 6, 1], weights: [3, 4, 6] },
  { name: 'External Outputs (EO)', counts: [2, 4, 1], weights: [4, 5, 7] },
  { name: 'External Inquiries (EQ)', counts: [2, 3, 0], weights: [3, 4, 6] },
  { name: 'Internal Logical Files (ILF)', counts: [1, 3, 0], weights: [7, 10, 15] },
  { name: 'External Interface Files (EIF)', counts: [1, 1, 0], weights: [5, 7, 10] }
];

const gscRatings = [5, 2, 4, 2, 4, 5, 4, 5, 2, 3, 4, 3, 2, 3];
const locPerFp = 20;

let ufp = 0;
const rows = components.map((item) => {
  const low = item.counts[0] * item.weights[0];
  const avg = item.counts[1] * item.weights[1];
  const high = item.counts[2] * item.weights[2];
  const subtotal = low + avg + high;
  ufp += subtotal;
  return {
    Component: item.name,
    Low: `${item.counts[0]}x${item.weights[0]}=${low}`,
    Average: `${item.counts[1]}x${item.weights[1]}=${avg}`,
    High: `${item.counts[2]}x${item.weights[2]}=${high}`,
    Subtotal: subtotal
  };
});

const tdi = gscRatings.reduce((acc, v) => acc + v, 0);
const vaf = Number((0.65 + 0.01 * tdi).toFixed(4));
const fp = Number((ufp * vaf).toFixed(2));
const estimatedLoc = Math.round(fp * locPerFp);
const estimatedKloc = Number((estimatedLoc / 1000).toFixed(2));

console.table(rows);
console.log(`Unadjusted Function Points (UFP): ${ufp}`);
console.log(`Total Degree of Influence (TDI):  ${tdi}`);
console.log(`Value Adjustment Factor (VAF):    ${vaf}`);
console.log(`Adjusted Function Points (FP):    ${fp}`);
console.log(`Estimated Size (at ${locPerFp} LOC/FP): ${estimatedLoc} LOC (${estimatedKloc} KLOC)`);
