const pad2 = (n) => String(n).padStart(2, '0');
const toClientDateTimeLocal = (date) => {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
};

const now = new Date();
const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
const threeHoursLater = new Date(now.getTime() + 3 * 60 * 60 * 1000);

console.log('Now:', now.toISOString());
console.log('2 hours later:', twoHoursLater.toISOString(), '->', toClientDateTimeLocal(twoHoursLater));
console.log('3 hours later:', threeHoursLater.toISOString(), '->', toClientDateTimeLocal(threeHoursLater));
console.log('Test appointment:', '2026-04-23T06:37:20.890Z');