/**
 * Exercício 3 - Interface, Encapsulamento e Exceções
 *
 * A interface Conta define O QUE uma conta faz; ContaCorrente define
 * COMO — protegendo o saldo (private) e recusando operações inválidas
 * com exceções.
 *
 * Leitura do diagrama UML do enunciado:
 *   - «interface» Conta             → interface Conta { ... }
 *   - seta tracejada com triângulo  → ContaCorrente implements Conta
 *   - "-" (saldo, validarValor)     → private
 *   - "+" (depositar, sacar, ...)   → public
 */

// ─── Implementação (conforme o diagrama UML) ─────────────────────────
interface Conta {
  depositar(valor: number): void;
  sacar(valor: number): void;
  consultarSaldo(): number;
}

class ContaCorrente implements Conta {
  private saldo: number = 0;

  // Regra comum a depósito e saque, centralizada em um único lugar. É
  // private porque é um detalhe interno: não faz parte do contrato Conta
  // nem deve ser chamada de fora.
  private validarValor(valor: number): void {
    if (valor <= 0) {
      throw new Error("O valor deve ser maior que zero");
    }
  }

  public depositar(valor: number): void {
    this.validarValor(valor);
    this.saldo += valor;
  }

  public sacar(valor: number): void {
    // A ordem importa: 1º o valor precisa ser válido; 2º precisa haver
    // saldo suficiente.
    this.validarValor(valor);
    if (valor > this.saldo) {
      throw new Error("Saldo insuficiente");
    }
    this.saldo -= valor;
  }

  public consultarSaldo(): number {
    return this.saldo;
  }
}

// Em todos os casos o throw acontece ANTES de alterar o saldo: uma
// operação recusada nunca deixa a conta em um estado inconsistente.

// ─── Uso: depósitos e saques dentro de try/catch ─────────────────────
const conta = new ContaCorrente();

try {
  conta.depositar(1000);
  conta.depositar(500);
  conta.sacar(300);
  console.log("Saldo parcial:", conta.consultarSaldo()); // 1200
  conta.sacar(2000); // maior que o saldo → lança "Saldo insuficiente"
  console.log("Esta linha não é executada");
} catch (erro) {
  // No modo strict, erro é unknown: o instanceof confirma que é um Error
  // antes de acessar .message.
  if (erro instanceof Error) {
    console.log("Erro:", erro.message);
  }
} finally {
  // O finally roda com ou sem erro: o saldo final é sempre exibido.
  console.log("Saldo final:", conta.consultarSaldo()); // 1200
}

/**
 * Saída:
 *      Saldo parcial: 1200
 *      Erro: Saldo insuficiente
 *      Saldo final: 1200
 */

// ─── Cada regra, testada isoladamente ────────────────────────────────
function testar(descricao: string, operacao: () => void): void {
  try {
    operacao();
    console.log(`${descricao} → ok, saldo: ${conta.consultarSaldo()}`);
  } catch (erro) {
    if (erro instanceof Error) {
      console.log(`${descricao} → ${erro.message}`);
    }
  }
}

testar("depositar(0)", () => conta.depositar(0)); // O valor deve ser maior que zero
testar("depositar(-50)", () => conta.depositar(-50)); // O valor deve ser maior que zero
testar("sacar(-10)", () => conta.sacar(-10)); // valor inválido é checado ANTES do saldo
testar("sacar(1500)", () => conta.sacar(1500)); // Saldo insuficiente
testar("sacar(1200)", () => conta.sacar(1200)); // ok: sacar TODO o saldo é permitido

// Programando para a interface: a variável só enxerga o contrato Conta.
const contaGenerica: Conta = new ContaCorrente();
contaGenerica.depositar(50);
console.log("Conta via interface:", contaGenerica.consultarSaldo()); // 50

// ─── O que o encapsulamento impede ───────────────────────────────────

const outraConta = new ContaCorrente();
// @ts-expect-error saldo é private: só muda via depositar()/sacar(), que validam o valor
outraConta.saldo = -500;

// @ts-expect-error validarValor é private: detalhe interno da classe
outraConta.validarValor(10);
