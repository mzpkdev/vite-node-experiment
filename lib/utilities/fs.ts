import path from "node:path"
import * as fs from "node:fs"


export const scan = (pathname: string): string[] => {
    return fs.readdirSync(pathname, { withFileTypes: true })
        .flatMap(file => {
            if (file.isDirectory()) {
                return scan(path.join(pathname, file.name))
            }
            return path.join(pathname, file.name)
        })
}
