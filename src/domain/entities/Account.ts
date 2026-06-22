import { Money } from "../value-objects/Money"
import { Document } from "../value-objects/Document"

export class Account {
    readonly id: string
    readonly document: Document
    private balance: Money
    readonly createdAt: Date

    constructor(id: string, document: Document, balance?: Money) {
        this.id = id
        this.document = document
        this.balance = balance ?? Money.fromCents(0) // conta nasce zerada
        this.createdAt = new Date()
    }

    // regra de negócio
    debit(amount: Money): void {
        if (amount.isGreaterThan(this.balance)) {
            throw new Error(
                `Saldo insuficiente. Disponível: R$${this.balance.toReais().toFixed(2)}`
            )
        }
        this.balance = this.balance.subtract(amount)
    }

    credit(amount: Money): void {
        this.balance = this.balance.add(amount)
    }

    getBalance(): Money {
        return this.balance
    }
}