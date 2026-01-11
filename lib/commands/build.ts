import path from "node:path"
import * as fs from "node:fs"
import { createFilter } from "@rollup/pluginutils"
import { defineCommand } from "cmdore"
import { scan } from "../utilities/fs"
import { input, output } from "../options"
import { swcconfig, tsconfig } from "../configuration"


const filter = createFilter(/\.(tsx?|jsx)$/, /\.js$/)

export default defineCommand({
    name: "build",
    options: [
        input,
        output
    ],
    run: async ({ input, output }) => {
        const source = scan(input)
            .filter(filename => filter(filename))
        await compileTypeDefinitions(input, source, output)
        await compile(input, source, output)
    }
})


const compile = async (root: string, source: string[], output: string): Promise<void> => {
    const swc = require("@swc/core")
    const compiler = new swc.Compiler()
    for (const filename of source) {
        const content = fs.readFileSync(filename, "utf-8")
        const relative = path.relative(root, filename)
        const base = path.join(output, relative.replace(/\.tsx?$/, ""))
        try {
            const { code: esmCode, map: esmMap } = await compiler.transform(content, swcconfig(filename, "es6"))
            const { code: cjsCode, map: cjsMap } = await compiler.transform(content, swcconfig(filename, "commonjs"))
            fs.mkdirSync(path.dirname(base), { recursive: true })
            const mjs = `${base}.mjs`
            fs.writeFileSync(mjs, esmCode)
            fs.writeFileSync(`${mjs}.map`, JSON.stringify(esmMap))
            const cjs = `${base}.js`
            fs.writeFileSync(cjs, cjsCode)
            fs.writeFileSync(`${cjs}.map`, JSON.stringify(cjsMap))
            console.log(`Compiled ${filename}`)
        } catch (error) {
            if (error instanceof Error) {
                console.error(error.message)
            }
        }
    }
}

const compileTypeDefinitions = async (root: string, source: string[], output: string): Promise<void> => {
    const ts = require("typescript")
    const program = ts.createProgram(source, tsconfig(root, output))
    const results = program.emit(undefined, undefined, undefined, true)
    void results
    // Report any errors
    const diagnostics = ts.getPreEmitDiagnostics(program).concat(results.diagnostics)
    if (diagnostics.length > 0) {
        for (const diagnostic of diagnostics) {
            if (diagnostic.file) {
                const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start!)
                const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")
                console.log(`${diagnostic.file.fileName} (${line + 1},${character + 1}): ${message}`)
            } else {
                console.log(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"))
            }
        }
    } else {
        console.log("Type definitions generated successfully")
    }
}
