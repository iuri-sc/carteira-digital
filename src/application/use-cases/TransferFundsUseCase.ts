import { randomUUID } from "crypto"
import { IAccountRepository } from "../../domain/repositories/IAccountRepository"
import { ITransactionRepository } from "../../domain/repositories/ITransactionRepository"
import { Money } from "../../domain/value-objects/Money"
import { Transaction } from "../../domain/entities/Transaction"

interface TransferFundsInput {
    senderId: string
    receiverId: string
    ammountInReais: number
}

export class TransferFundsUseCase {
    constructor(
        private readonly accountRepository: IAccountRepository,
        private readonly transactionRepository: ITransactionRepository
    ) {}

    async execute({ senderId, receiverId, ammountInReais }: TransferFundsInput): Promise<void> {
        const sender = await this.accountRepository.findById(senderId)
        if (!sender) throw new Error("Conta de origem não encontrada")

        const receiver = await this.accountRepository.findById(receiverId)
        if (!receiver) throw new Error("Conta de destino não encontrada")

        if (senderId === receiverId) throw new Error("Não é possível transferir para a mesma conta")
        
        if (ammountInReais <= 0) throw new Error("O valor da transferência deve ser positivo")

        const amount = Money.fromReais(ammountInReais)

        sender.debit(amount)
        receiver.credit(amount)

        await this.accountRepository.update(sender)
        await this.accountRepository.update(receiver)

        await this.transactionRepository.save(
            new Transaction(randomUUID(), senderId, amount, "TRANSFER_OUT", receiverId)
        )
        await this.transactionRepository.save(
            new Transaction(randomUUID(), receiverId, amount, "TRANSFER_IN", senderId)
        )
    }
}