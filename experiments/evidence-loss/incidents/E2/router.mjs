const table = (modules) => ({ paths: modules.map((m) => m.path).join(',') });

export function resolve(runtime, modules, path) {
  runtime.routes ??= table(modules);
  return runtime.routes.paths.split(',').includes(path);
}

// Runs when an editor changes the site language.
export function changeLanguage(runtime, modules) {
  runtime.routes = table(modules.filter((m) => m.translated));
}

// Runs while a module is being updated.
export function updateModule(runtime, modules, path) {
  runtime.routes = table(modules.filter((m) => m.path !== path));
}

// Runs every night.
export function removeUnused(runtime, modules) {
  runtime.routes = table(modules.filter((m) => m.visits > 0));
}
