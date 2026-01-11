import { defineOption } from "cmdore"


export default defineOption({
    name: "input",
    alias: "i",
    required: true,
    parse: (input: string): string => {
        return input
    }
})
