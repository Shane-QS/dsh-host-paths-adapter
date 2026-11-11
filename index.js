/**
 * Host half of the bundle.
 *
 * The desktop preload exposes `__DSH_DESKTOP_FILE_PATH__.getPathForFile(file)`,
 * while the conversation UI looks for `__DSH_HOST_PATHS__.pathFor(file)` at
 * session-bind time. The client half sets the alias when the client module
 * loader runs, but the session binding may capture the bridge before that.
 * The index-injection here guarantees the alias exists in <head>, before any
 * application script runs.
 */
const HEAD_SCRIPT = `(function () {
  var g = globalThis;
  if (g.__DSH_HOST_PATHS__ !== undefined) return;
  var b = g.__DSH_DESKTOP_FILE_PATH__;
  if (!b || typeof b.getPathForFile !== 'function') return;
  g.__DSH_HOST_PATHS__ = {
    pathFor: function (file) {
      try {
        return b.getPathForFile(file) || '';
      } catch (e) {
        return '';
      }
    },
  };
})();`

export function apply(ctx) {
  ctx.on('webserver/index-inject', (table) => {
    table.push({ kind: 'script', placement: 'head', text: HEAD_SCRIPT })
  })
}
