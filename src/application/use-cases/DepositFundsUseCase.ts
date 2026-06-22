import { randomUUID } from "crypto"
import { IAccountRepository } from "../../domain/repositories/IAccountRepository"
import { ITransactionRepository } from "../../domain/repositories/ITransactionRepository"
import { Money } from "../../domain/value-objects/Money"
import { Transaction } from "../../domain/entities/Transaction"

interface DepositFundsInput {
    accountId: string
    ammountInReais: number
}

export class DepositFundsUseCase {
    constructor(
        private readonly accountRepository: IAccountRepository,
        private readonly TransactionRepository: ITransactionRepository
    ) {}

    async execute({ accountId, ammountInReais }: DepositFundsInput): Promise<void> {
        const account = await this.accountRepository.findById(accountId)
        if (!account) throw new Error("Conta não encontrada")

        if (ammountInReais <= 0) throw new Error("O valor do depósito deve ser positivo")

        const amount = Money.fromReais(ammountInReais)
        account.credit(amount)

        await this.accountRepository.update(account)
        await this.TransactionRepository.save(
            new Transaction(randomUUID(), accountId, amount, "DEPOSIT")
        )
    }
}