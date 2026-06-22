import { PrismaClient } from "@prisma/client"
import { IAccountRepository } from "../../domain/repositories/IAccountRepository"
import { Account } from "../../domain/entities/Account"
import { Document } from "../../domain/value-objects/Document"
import { Money } from "../../domain/value-objects/Money"

export class PrismaAccountRepository implements IAccountRepository {
    constructor(private readonly prisma: PrismaClient) {}

    private toEntity(raw: { id: string; document: string; balanceCents: number }): Account {
        return new Account(
            raw.id,
            new Document(raw.document),
            Money.fromCents(raw.balanceCents)
        )
    }

    async findById(id: string): Promise<Account | null> {
        const raw = await this.prisma.account.findUnique({
            where: { id }
        })

        if (!raw) return null
        return this.toEntity(raw)
    }

    async findByDocument(document: string): Promise<Account | null> {
        const raw = await this.prisma.account.findUnique({
            where: { document }
        })

        if (!raw) return null
        return this.toEntity(raw)
    }

    async save(account: Account): Promise<void> {
        await this.prisma.account.create({
            data: {
                id: account.id,
                document: account.document.getValue(),
                balanceCents: account.getBalance().toCents()
            }
        })
    }

    async update(account: Account): Promise<void> {
        await this.prisma.account.update({
            where: { id: account.id },
            data: {
                balanceCents: account.getBalance().toCents()
            }
        })
    }
}