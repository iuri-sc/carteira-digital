import Fastify from "fastify"
import { accountRoutes } from "./presentation/routes/accountRoutes"

const app = Fastify({ logger: true })

app.register(accountRoutes)

app.listen({ port: 3000 }, (err) => {
    if (err) throw (err)
})