import type { IncomingMessage, ServerResponse } from 'http';
import type {
  Connect,
  ViteDevServer
} from "vite" with { "resolution-mode": "import" }
import debounce from 'debounce';
import type {
  VitePluginNodeConfig,
} from '..';

export const createMiddleware = async (
  server: ViteDevServer,
  config: VitePluginNodeConfig,
): Promise<Connect.HandleFunction> => {
  const logger = server.config.logger;

  async function _loadApp(config: VitePluginNodeConfig) {
    const appModule = await server.ssrLoadModule(config.appPath);
    let app = appModule[config.exportName!];
    if (!app) {
      logger.error(
        `Failed to find a named export ${config.exportName} from ${config.appPath}`,
      );
      process.exit(1);
    } else {
      // some app may be created with a function returning a promise
      app = await app;
      return app;
    }
  }

  if (config.initAppOnBoot) {
    server.httpServer!.once('listening', async () => {
      await _loadApp(config);
    });
  }

  if (config.reloadAppOnFileChange) {
    const debounceDelayMs = 500;

    server.watcher.on('change', debounce(async () => {
      await _loadApp(config);
    }, debounceDelayMs));
  }

  return async function (
    req: IncomingMessage,
    res: ServerResponse,
    _next: Connect.NextFunction,
  ): Promise<void> {
    const app = await _loadApp(config);
    if (app)
      await app(req, res);
  };
};
