import { randomUUID } from "crypto"
import { IAccountRepository } from "../../domain/repositories/IAccountRepository"
import { Account } from "../../domain/entities/Account"
import { Document } from "../../domain/value-objects/Document"

interface OpenAccountInput {
    cpf: string
}

export class OpenAccountUseCase {
    constructor(private readonly accountRepository: IAccountRepository) {}

    async execute({ cpf }: OpenAccountInput): Promise<Account> {
        const document = new Document(cpf)

        const existing = await this.accountRepository.findByDocument(document.getValue())
        if (existing) throw new Error("CPF já possui uma conta")

        const account = new Account(randomUUID(), document)
        await this.accountRepository.save(account)
        return account
    }
}