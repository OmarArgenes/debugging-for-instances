export const active = (runtime) => Boolean(runtime.maintenance);
const start = (runtime) => { runtime.maintenance = { active: true }; };

export function deploy(runtime, { failed }) { start(runtime); if (!failed) delete runtime.maintenance; }
export function backup(runtime, { diskFull }) { start(runtime); if (!diskFull) delete runtime.maintenance; }
export function admin(runtime, { on }) { if (on) start(runtime); else delete runtime.maintenance; }
