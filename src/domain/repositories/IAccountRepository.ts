import { Account } from "../entities/Account";

export interface IAccountRepository {
    findById(id: string): Promise<Account | null>
    findByDocument(document: string): Promise<Account | null>
    save(account: Account): Promise<void>
    update(account: Account): Promise<void>
}