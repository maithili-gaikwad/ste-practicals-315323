const kloc = 3.25;
const costPerPm = 35000;

const basicEffort = 2.4 * Math.pow(kloc, 1.05);
const basicTime = 2.5 * Math.pow(basicEffort, 0.38);
const basicStaff = basicEffort / basicTime;

const drivers = [1.0, 0.94, 1.0, 1.0, 1.0, 0.87, 0.87, 0.86, 1.0, 0.86, 1.0, 0.95, 0.91, 0.91, 1.0];
const eaf = drivers.reduce((acc, v) => acc * v, 1);
const interEffort = 3.2 * Math.pow(kloc, 1.05) * eaf;
const interTime = 2.5 * Math.pow(interEffort, 0.38);
const interStaff = interEffort / interTime;

const scaleFactors = [2.48, 2.03, 2.83, 1.10, 4.68];
const sumSf = scaleFactors.reduce((acc, v) => acc + v, 0);
const exponentB = 0.91 + 0.01 * sumSf;
const emValues = [1.0, 1.0, 0.87, 0.83, 1.0, 0.87, 1.0];
const emProduct = emValues.reduce((acc, v) => acc * v, 1);
const c2Effort = 2.94 * Math.pow(kloc, exponentB) * emProduct;
const c2Time = 3.67 * Math.pow(c2Effort, 0.28 + 0.2 * (exponentB - 0.91));
const c2Staff = c2Effort / c2Time;

console.table([
  {
    Model: 'Basic COCOMO (Organic)',
    Effort_PM: Number(basicEffort.toFixed(2)),
    Duration_Months: Number(basicTime.toFixed(2)),
    Avg_Staff: Number(basicStaff.toFixed(2)),
    Est_Cost_INR: Math.round(basicEffort * costPerPm)
  },
  {
    Model: 'Intermediate COCOMO (Organic)',
    Effort_PM: Number(interEffort.toFixed(2)),
    Duration_Months: Number(interTime.toFixed(2)),
    Avg_Staff: Number(interStaff.toFixed(2)),
    Est_Cost_INR: Math.round(interEffort * costPerPm)
  },
  {
    Model: 'COCOMO II (Early Design)',
    Effort_PM: Number(c2Effort.toFixed(2)),
    Duration_Months: Number(c2Time.toFixed(2)),
    Avg_Staff: Number(c2Staff.toFixed(2)),
    Est_Cost_INR: Math.round(c2Effort * costPerPm)
  }
]);
console.log(`Intermediate EAF: ${eaf.toFixed(4)}`);
console.log(`COCOMO II Scale Sum: ${sumSf.toFixed(2)}, B: ${exponentB.toFixed(4)}, EM Product: ${emProduct.toFixed(4)}`);
