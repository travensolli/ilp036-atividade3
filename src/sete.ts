/**
 * Exercício 7 - Exceção Personalizada
 *
 * Estender Error cria um TIPO de erro próprio do domínio: ele pode ser
 * identificado com instanceof e carregar dados extras sobre a falha.
 */

// ─── Código do enunciado ─────────────────────────────────────────────
class SaldoInsuficienteError extends Error {
  constructor(
    message: string,
    public saldoAtual: number,
    public valorSaque: number,
  ) {
    super(message);
  }
}

class ContaBancaria {
  private saldo: number = 0;

  public depositar(valor: number): void {
    this.saldo += valor;
  }

  public sacar(valor: number): void {
    if (valor > this.saldo) {
      throw new SaldoInsuficienteError("Saldo insuficiente", this.saldo, valor);
    }

    this.saldo -= valor;
  }
}

const conta = new ContaBancaria();

conta.depositar(100);

try {
  conta.sacar(150);
} catch (erro: any) {
  console.log(erro.message);
  console.log("Saldo atual:", erro.saldoAtual);
  console.log("Valor do saque:", erro.valorSaque);
}

/**
 * Saída:
 *      Saldo insuficiente
 *      Saldo atual: 100
 *      Valor do saque: 150
 */

/**
 * 1) Qual é a finalidade da classe SaldoInsuficienteError?
 *
 * Representar um erro ESPECÍFICO do domínio — "tentativa de sacar mais
 * do que o saldo" — em vez de um Error genérico. Isso traz duas
 * vantagens:
 *
 *   - identificação: quem captura consegue distinguir esse erro dos
 *     demais com instanceof e dar a ele um tratamento próprio;
 *   - contexto: o erro carrega os dados da situação que o causou, e não
 *     apenas um texto.
 */

/**
 * 2) Por que ela estende a classe Error?
 *
 * Para SER um erro de verdade (herança = relação "é um"):
 *
 *   - herda message, name e stack (o rastro de onde o erro ocorreu),
 *     além do comportamento padrão de exibição;
 *   - continua reconhecida por qualquer código que trate erros
 *     genéricos: erro instanceof Error é true — o polimorfismo também
 *     vale para exceções;
 *   - super(message) repassa a mensagem ao construtor de Error, que é
 *     quem inicializa a propriedade message.
 *
 * O JavaScript até permite lançar qualquer valor (throw "texto"), mas aí
 * não há stack, nem message padronizada, nem como usar instanceof Error.
 */

/**
 * 3) Quais informações adicionais essa exceção armazena?
 *
 *      saldoAtual  → o saldo no momento da tentativa  (100)
 *      valorSaque  → o valor que se tentou sacar      (150)
 *
 * As duas são parameter properties public: declaradas e inicializadas
 * direto na lista de parâmetros do construtor. Elas se somam ao que já
 * vem de Error (message, name e stack). Uma melhoria possível seria
 * declará-las readonly: os dados de um erro descrevem o que aconteceu e
 * não deveriam ser alterados depois.
 */

/**
 * 4) Por que o saque de 150 gera erro?
 *
 * Porque a conta começa com saldo 0 e recebe só um depósito de 100. Em
 * sacar(150), a condição valor > this.saldo (150 > 100) é verdadeira,
 * então a exceção é lançada com os dados do momento:
 *
 *      new SaldoInsuficienteError("Saldo insuficiente", 100, 150)
 *
 * O throw interrompe o método ANTES de this.saldo -= valor; logo, o
 * saldo continua 100 — a operação inválida não deixa a conta em estado
 * inconsistente.
 */

// ─── Tratamento tipado, sem any ──────────────────────────────────────
// Com instanceof, o TypeScript estreita o tipo de erro (unknown →
// SaldoInsuficienteError) e passa a conhecer saldoAtual e valorSaque.
try {
  conta.sacar(150);
} catch (erro) {
  if (erro instanceof SaldoInsuficienteError) {
    const falta = erro.valorSaque - erro.saldoAtual;
    console.log(`Faltam ${falta} para sacar ${erro.valorSaque}`); // Faltam 50 para sacar 150
    console.log("Saldo continua:", erro.saldoAtual); // 100: nada foi descontado
    console.log("Também é um Error?", erro instanceof Error); // true
    console.log("name:", erro.name); // Error (ver abaixo)
  } else {
    throw erro; // outro tipo de erro: não é responsabilidade deste catch
  }
}

// Como SaldoInsuficienteError não redefine name, o nome do erro continua
// "Error" (herdado de Error) — no stack aparece "Error: Saldo
// insuficiente". Definir this.name no construtor deixa o erro
// autoexplicativo em logs, e é o que o Exercício 10 pede para a
// PilhaVaziaError.
