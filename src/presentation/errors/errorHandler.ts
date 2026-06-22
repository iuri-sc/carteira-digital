import { FastifyError, FastifyReply, FastifyRequest } from "fastify";

export function errorHandler(
    error: FastifyError | Error,
    request: FastifyRequest,
    reply: FastifyReply
) {
    // erros de domínio = 400 bad request
    const domainErrors = [
        "Saldo insuficiente",
        "CPF inválido",
        "CPF já possui conta",
        "O valor do depósito deve ser positivo",
        "O valor do saque deve ser positivo"
    ]

    const isDomainError = domainErrors.some((msg) => error.message.startsWith(msg))

    if (isDomainError) {
        return reply.status(400).send({ error: error.message })
    }

    // erros de "não encontrado" = 404
    if (error.message.includes("não encontrada")) {
        return reply.status(404).send({ error: error.message })
    }

    // qualquer outro erro = 500
    request.log.error(error)
    return reply.status(500).send({ error: "Erro interno do servidor" })
}