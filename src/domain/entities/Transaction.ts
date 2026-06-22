import { Money } from "../value-objects/Money";

export type TransactionType = "DEPOSIT" | "WITHDRAWAL" | "TRANSFER_IN" | "TRANSFER_OUT"

export class Transaction {
    readonly id: string
    readonly accountId: string
    readonly amount: Money
    readonly type: TransactionType
    readonly relatedAccountId?: string // usado em transferências
    readonly createdAt: Date

    constructor(
        id: string,
        accountId: string,
        amount: Money,
        type: TransactionType,
        relatedAccountId?: string
    ) {
        this.id = id
        this.accountId = accountId
        this.amount = amount
        this.type = type
        this.relatedAccountId = relatedAccountId
        this.createdAt = new Date()
    }
}