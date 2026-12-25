const SIZE = 4;
export function connect(runtime, statement) {
  for (let i = 1; i <= SIZE; i += 1) {
    if (!runtime[`connection ${i}`]) { runtime[`connection ${i}`] = { statement }; return i; }
  }
  return null;
}
export const release = (runtime, i) => { delete runtime[`connection ${i}`]; };
