export function promisify(fn) {
  return (...args) => new Promise((resolve, reject) => {
    fn(...args, (err, res) => (err ? reject(err) : resolve(res)));
  });
}
export default { promisify };
