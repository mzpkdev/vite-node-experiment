import { ScriptTarget, ModuleKind, ModuleResolutionKind } from "typescript"
import type { Options } from "@swc/core"


export const tsconfig = (root: string, output: string) => {
    return {
        emitDeclarationOnly: true,
        rootDir: root,
        outDir: output,
        target: ScriptTarget.ES2020,
        module: ModuleKind.ESNext,
        moduleResolution: ModuleResolutionKind.NodeJs,
        noEmitOnError: true,
        declaration: true,
        declarationMap: true,
        skipLibCheck: true,
        esModuleInterop: true,
        experimentalDecorators: true,
        emitDecoratorMetadata: true
    }
}

export const swcconfig = (filename: string, module: "commonjs" | "es6"): Options => {
    const isTsx = filename.endsWith(".tsx")
    return {
        filename,
        sourceMaps: true,
        module: { type: module },
        jsc: {
            parser: {
                syntax: "typescript",
                tsx: isTsx,
                decorators: true,
                dynamicImport: true
            },
            transform: {
                legacyDecorator: true,
                decoratorMetadata: true
            },
            target: "es2020",
            loose: false,
            externalHelpers: true,
            keepClassNames: true
        },
        minify: false
    }
}

export const viteconfig = (root: string) => {
    return {
        build: {
            ssr: root,
            rollupOptions: {
                input: root,
                output: {
                    format: "cjs",
                },
            },
        },
        server: {
            hmr: false,
        },
        optimizeDeps: {
            noDiscovery: true,
            // Vite does not work well with optional dependencies,
            // mark them as ignored for now
            exclude: [
                '@swc/core',
            ],
        }
    }
}
