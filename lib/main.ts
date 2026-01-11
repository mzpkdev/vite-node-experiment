import { Program } from "cmdore"
import build from "./commands/build"
import serve from "./commands/serve"


async function main(...varargs: string[]): Promise<void> {
    const program = new Program()
    program
        .register(build as any)
        .register(serve as any)
        .execute(varargs)
}

main(...process.argv.slice(2))
    .catch(console.error.bind(console))
