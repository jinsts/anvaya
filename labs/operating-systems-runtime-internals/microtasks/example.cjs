console.log('sync 1');
setImmediate(() => {
  console.log('immediate');
});
Promise.resolve().then(() => {
  console.log('promise');
});
process.nextTick(() => {
  console.log('tick');
});
console.log('sync 2');
