window.__ModuleLoader__.load({
  id: 'dsh-host-paths-adapter',
  factory() {
    return {
      inject: [],
      apply() {
        const g = globalThis;
        // 官方未来版本若已提供，别覆盖
        if (g.__DSH_HOST_PATHS__ !== undefined) return;
        // 浏览器里没有桌面桥，静默退出
        const bridge = g.__DSH_DESKTOP_FILE_PATH__;
        if (bridge === undefined || typeof bridge.getPathForFile !== 'function') return;
        g.__DSH_HOST_PATHS__ = {
          pathFor(file) {
            try {
              return bridge.getPathForFile(file) || '';
            } catch {
              return '';
            }
          },
        };
      },
    };
  },
});
