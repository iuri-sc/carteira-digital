import { PrismaClient } from "@prisma/client"
import { ITransactionRepository } from "../../domain/repositories/ITransactionRepository"
import { Transaction, TransactionType } from "../../domain/entities/Transaction"
import { Money } from "../../domain/value-objects/Money"

export class PrismaTransactionRepository implements ITransactionRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async save(transaction: Transaction): Promise<void> {
        await this.prisma.transaction.create({
            data: {
                id: transaction.id,
                accountId: transaction.accountId,
                amountCents: transaction.amount.toCents(),
                type: transaction.type,
                relatedAccountId: transaction.relatedAccountId ?? null,
            }
        })
    }

    async findByAccountId(accountId: string): Promise<Transaction[]> {
        const rows = await this.prisma.transaction.findMany({
            where: { accountId },
            orderBy: { createdAt: "desc" }
        })

        return rows.map(
            (row) =>
                new Transaction(
                    row.id,
                    row.accountId,
                    Money.fromCents(row.amountCents),
                    row.type as TransactionType,
                    row.relatedAccountId ?? undefined
                )
        )
    }
}