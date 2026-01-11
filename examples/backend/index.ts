import express, { Request, Response } from "express"
import cors from "cors"
import type { IncomingMessage, ServerResponse } from 'node:http';

console.log(">>> Backend app module loaded at", new Date().toISOString())


const app = express()

app.use(cors())
app.use(express.json())

type DataRequest = {
    name?: string
}


// const x: string = 1

app.get("/api/message", (_: Request, res: Response) => {
    res.json({ message: "Hello from Express backend!" })
})

app.post("/api/data", (req: Request<{}, {}, DataRequest>, res: Response) => {
    const { name } = req.body
    res.json({ received: true, message: `Hello ${name || "stranger"}!` })
})

// app.listen(3001, () => {
//     console.log(`Server running on http://localhost:${3001}`)
// })


// export default ({req, res, server, nextType}: { req: IncomingMessage, res: ServerResponse, server: any, nextType: any }) => {
//     // Add error handling middleware to fix stack traces
//     app.use((err: unknown, _req: typeof req, _res: typeof res, next: typeof nextType) => {
//         if (err instanceof Error)
//             server.ssrFixStacktrace(err);
//
//         next(err);
//     });
//
//     app(req, res);
// };

export default (request: IncomingMessage, response: ServerResponse) => {
    app(request, response)
}