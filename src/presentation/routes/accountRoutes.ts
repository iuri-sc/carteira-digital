import { FastifyInstance } from "fastify"
import { prisma } from "../../infrastructure/database/PrismaClient"
import { PrismaAccountRepository } from "../../infrastructure/repositories/PrismaAccountRepository"
import { PrismaTransactionRepository } from "../../infrastructure/repositories/PrismaTransactionRepository"
import { OpenAccountUseCase } from "../../application/use-cases/OpenAccountUseCase"
import { DepositFundsUseCase } from "../../application/use-cases/DepositFundsUseCase"
import { WithdrawFundsUseCase } from "../../application/use-cases/WithdrawFundsUseCase"
import { TransferFundsUseCase } from "../../application/use-cases/TransferFundsUseCase"

const accountRepo = new PrismaAccountRepository(prisma)
const transactionRepo = new PrismaTransactionRepository(prisma)

export async function accountRoutes(fastify: FastifyInstance) {
    // POST /accounts - abre uma nova conta
    fastify.post("/accounts", async (request, reply) => {
        const { cpf } = request.body as { cpf: string }
        const useCase = new OpenAccountUseCase(accountRepo)
        const account = await useCase.execute({ cpf })
        return reply.status(201).send({
            id: account.id,
            document: account.document.getFormatted(),
            balance: account.getBalance().toReais()
        })
    })

    // GET /accounts/:id/balance - consulta saldo
    fastify.get("/accounts/:id/balance", async (request, reply) => {
        const { id } = request.params as { id: string }
        const account = await accountRepo.findById(id)
        if (!account) throw new Error("Conta não encontrada")
        return reply.send({
            id: account.id,
            balance: account.getBalance().toReais()
        })
    })

    //GET /accounts/:id/statement - extrato
    fastify.get("/accounts/:id/statement", async (request, reply) => {
        const { id } = request.params as { id: string }
        const account = await accountRepo.findById(id)
        if (!account) throw new Error("Conta não encontrada")
        const transactions = await transactionRepo.findByAccountId(id)
        return reply.send({
            balance: account.getBalance().toReais(),
            transactions: transactions.map((t) => ({
                id: t.id,
                type: t.type,
                amount: t.amount.toReais(),
                relatedAccountId: t.relatedAccountId ?? null,
                createdAt: t.createdAt
            }))
        })
    })

    // POST /accounts/:id/deposit - depositar valor
    fastify.post("/accounts/:id/deposit", async (request, reply) => {
        const { id } = request.params as { id: string }
        const { amount } = request.body as { amount: number }
        const useCase = new DepositFundsUseCase(accountRepo, transactionRepo)
        await useCase.execute({ accountId: id, ammountInReais: amount })
        return reply.send({ message: "Depósito realizado com sucesso" })
    })

    // POST /accounts/:id/withdraw - saca valor
    fastify.post("/accounts/:id/withdraw", async (request, reply) => {
        const { id } = request.params as { id: string }
        const { amount } = request.body as { amount: number }
        const useCase = new WithdrawFundsUseCase(accountRepo, transactionRepo)
        await useCase.execute({ accountId: id, ammountInReais: amount })
        return reply.send({ message: "Saque realizado com sucesso" })
    })

    // POST /transfer - transfêrencia entre contas
    fastify.post("/transfer", async (request, reply) => {
        const { senderId, receiverId, amount } = request.body as {
            senderId: string
            receiverId: string
            amount: number
        }
        const useCase = new TransferFundsUseCase(accountRepo, transactionRepo)
        await useCase.execute({ senderId, receiverId, ammountInReais: amount })
        return reply.send({ message: "Transferência realizada com sucesso" })
    })
}