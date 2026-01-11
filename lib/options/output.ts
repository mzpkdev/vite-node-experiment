import { defineOption } from "cmdore"


export default defineOption({
    name: "output",
    alias: "o",
    required: true,
    parse: (output: string): string => {
        return output
    }
})
