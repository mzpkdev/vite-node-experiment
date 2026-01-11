import type { IncomingMessage, ServerResponse } from 'http';
import type { Options } from '@swc/core';
import type { Connect, UserConfig, ViteDevServer } from "vite" with { "resolution-mode": "import" }
import { VitePluginNode } from './vite-plugin-node';
import path from "node:path"

export { RollupPluginSwc } from './rollup-plugin-swc';
export { VitePluginNode } from './vite-plugin-node';

export const PLUGIN_NAME = 'vite-plugin-node';

export declare type SupportedFrameworks =
  | 'express'

export declare interface RequestAdapterParams<App> {
  app: App
  server: ViteDevServer
  req: IncomingMessage
  res: ServerResponse
  next: Connect.NextFunction
}

export declare type RequestAdapter<App = any> = (params: RequestAdapterParams<App>) => void | Promise<void>;

export declare type RequestAdapterOption = SupportedFrameworks | RequestAdapter;

export declare type SupportedTSCompiler = 'esbuild' | 'swc';

export type InternalModuleFormat = 'amd' | 'cjs' | 'es' | 'iife' | 'system' | 'umd';
export type ModuleFormat = InternalModuleFormat | 'commonjs' | 'esm' | 'module' | 'systemjs';
export interface VitePluginNodeConfig {
  appPath: string
  adapter: RequestAdapterOption
  appName?: string
  initAppOnBoot?: boolean
  reloadAppOnFileChange?: boolean
  exportName?: string
  tsCompiler?: SupportedTSCompiler
  swcOptions?: Options
  outputFormat?: ModuleFormat
}

export declare interface ViteConfig extends UserConfig {
  VitePluginNodeConfig: VitePluginNodeConfig
}

export default ({ input }: { input: string }) => {
  return VitePluginNode({
    // Nodejs native Request adapter
    // currently this plugin support 'express', 'nest', 'koa' and 'fastify' out of box,
    // you can also pass a function if you are using other frameworks, see Custom Adapter section
    adapter: "express",

    // tell the plugin where is your project entry
    appPath: path.basename(input),

    // Optional, default: 'viteNodeApp'
    // the name of named export of you app from the appPath file
    exportName: "default",

    // Optional, default: false
    // if you want to reload your app on file changes, set this to true, rebounce delay is 500ms
    reloadAppOnFileChange: true
  })
}