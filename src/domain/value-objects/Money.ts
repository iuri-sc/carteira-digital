export class Money {
    // armazenamento em centavos (int) para evitar float
    private readonly cents: number

    private constructor(cents:number) {
        if (!Number.isInteger(cents)) {
            throw new Error("Money deve ser criado em centavos inteiros")
        }
        if (cents < 0) {
            throw new Error("Money não pode ser negativo")
        }
        this.cents = cents
    }

    // factory method: recebe reais e converte
    static fromReais(amount: number): Money {
        const cents = Math.round(amount * 100)
        return new Money(cents)
    }

    static fromCents(cents: number): Money {
        return new Money(cents)
    }

    add(other: Money): Money {
        return new Money(this.cents + other.cents)
    }

    subtract(other: Money): Money {
        if (other.cents > this.cents) {
            throw new Error("Resultado seria negativo")
        }
        return new Money(this.cents - other.cents)
    }

    isGreaterThan(other: Money): boolean {
        return this.cents === other.cents
    }

    toCents(): number {
        return this.cents
    }

    toReais(): number {
        return this.cents / 100
    }
}