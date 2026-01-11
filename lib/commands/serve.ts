import { defineCommand } from "cmdore"
import { input } from "../options"
import * as path from "node:path"
import { swcconfig, viteconfig } from "../configuration"
import { createFilter } from "@rollup/pluginutils"
import type { ViteDevServer } from "vite" with { "resolution-mode": "import" }
import type { IncomingMessage, ServerResponse } from "http"


const filter = createFilter(/\.(tsx?|jsx)$/, /\.js$/)

export default defineCommand({
    name: "serve",
    options: [
        input
    ],
    run: async ({ input }) => {
        const extension = path.extname(input)
        switch (extension) {
            case ".html":
                await serveBrowser(input)
                break
            default:
                await serveServer(input)
                break
        }
    }
})

const serveBrowser = async (input: string): Promise<void> => {
    const { createServer } = require("vite")
    const server = await createServer({
        root: path.dirname(input),
        server: { host: "localhost", port: 3000 },
        plugins: [
            plugins.swc()
        ]
    })
    console.log(`Starting browser development server...`)
    console.log(`File: ${input}`)
    console.log(`Press Ctrl+C to stop the server`)
    await server.listen()
    server.printUrls()
}

const serveServer = async (input: string): Promise<void> => {
    const { createServer } = require("vite")
    console.log("###", input)
    const server = await createServer({
        root: path.dirname(input),
        server: { host: "localhost", port: 3000 },
        plugins: [
            plugins.swc(),
            plugins.node(input)
            // webanvil({ input })
        ]
    })
    console.log(`Starting browser development server...`)
    console.log(`File: ${input}`)
    console.log(`Press Ctrl+C to stop the server`)
    await server.listen()
    server.printUrls()
}

const plugins = {
    swc: () => {
        const swc = require("@swc/core")
        const compiler = new swc.Compiler()
        return {
            name: "rollup-plugin-swc",
            transform: async (source: string, filename: string) => {
                if (filter(filename)) {
                    try {
                        return compiler.transform(source, swcconfig(filename, "es6"))
                    } catch (error) {
                        if (error instanceof Error) {
                            console.error(error.message)
                        }
                    }
                }
            }
        }
    },
    node: (input: string) => {
        return {
            name: "vite-plugin-node",
            config: () => {
                return viteconfig(input)
            },
            configureServer: async (server: ViteDevServer) => {
                server.middlewares.use(await middleware(server, input))
            }
        }
    }
}

export const middleware = async (server: ViteDevServer, input: string) => {
    const reload = async (): Promise<Function | undefined> => {
        const module = await server.ssrLoadModule(path.basename(input))
        return await module.default
    }
    server.httpServer!.once("listening", async () => {
        await reload()
    })
    // if (config.reloadAppOnFileChange) {
    //     server.watcher.on("change", async () => {
    //         await _loadApp()
    //     })
    // }
    return async function (
        req: IncomingMessage,
        res: ServerResponse
    ): Promise<void> {
        const callback = await reload()
        if (callback) {
            await callback(req, res)
        }
    }
}
