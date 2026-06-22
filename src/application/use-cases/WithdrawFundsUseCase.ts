import { randomUUID } from "crypto"
import { IAccountRepository } from "../../domain/repositories/IAccountRepository"
import { ITransactionRepository } from "../../domain/repositories/ITransactionRepository"
import { Money } from "../../domain/value-objects/Money"
import { Transaction } from "../../domain/entities/Transaction"

interface WithdrawFundsInput {
    accountId: string
    ammountInReais: number
}

export class WithdrawFundsUseCase {
    constructor(
        private readonly accountRepository: IAccountRepository,
        private readonly transactionRepository: ITransactionRepository
    ) {}

    async execute({ accountId, ammountInReais }: WithdrawFundsInput): Promise<void> {
        const account = await this.accountRepository.findById(accountId)
        if (!account) throw new Error("Conta não encontrada")

        if (ammountInReais <= 0) throw new Error("O valor do saque deve ser positivo")

        const amount = Money.fromReais(ammountInReais)

        account.debit(amount)

        await this.accountRepository.update(account)
        await this.transactionRepository.save(
            new Transaction(randomUUID(), accountId, amount, "WITHDRAWAL")
        )
    }
}