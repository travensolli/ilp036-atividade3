/**
 * Exercício 8 - Integração: Polimorfismo, Exceções e Tipos
 *
 * calcular() depende só do contrato Operacao: recebe qualquer operação,
 * executa sem saber qual é e trata, em um único ponto, o erro que
 * qualquer uma delas possa lançar.
 */

// ─── Código do enunciado ─────────────────────────────────────────────
interface Operacao {
  executar(a: number, b: number): number;
}

class Soma implements Operacao {
  public executar(a: number, b: number): number {
    return a + b;
  }
}

class Divisao implements Operacao {
  public executar(a: number, b: number): number {
    if (b === 0) {
      throw new Error("Não é possível dividir por zero");
    }

    return a / b;
  }
}

function calcular(operacao: Operacao, a: number, b: number): void {
  try {
    console.log("Resultado:", operacao.executar(a, b));
  } catch (erro: any) {
    console.log("Erro:", erro.message);
  }
}

const soma = new Soma();
const divisao = new Divisao();

calcular(soma, 10, 5);
calcular(divisao, 10, 0);

/**
 * Saída:
 *      Resultado: 15
 *      Erro: Não é possível dividir por zero
 */

/**
 * 1) Qual conceito permite que a função calcular receba tanto Soma
 *    quanto Divisao?
 *
 * POLIMORFISMO por interface. O parâmetro operacao é do tipo Operacao,
 * e tanto Soma quanto Divisao implementam essa interface — ambas são
 * subtipos de Operacao e podem ser passadas no lugar dela. Dentro de
 * calcular, operacao.executar(a, b) executa a versão do objeto recebido
 * (ligação dinâmica).
 */

/**
 * 2) Por que a interface Operacao é importante nesse exemplo?
 *
 * Porque é o CONTRATO que separa quem usa de quem implementa:
 *
 *   - calcular depende da abstração, e não das classes concretas: não
 *     sabe (nem precisa saber) se está somando ou dividindo;
 *   - o compilador garante que toda classe com implements Operacao tenha
 *     executar(a: number, b: number): number, com essa assinatura;
 *   - novas operações entram sem alterar calcular (item 5): o código fica
 *     aberto para extensão e fechado para modificação.
 */

/**
 * 3) Em qual classe ocorre o lançamento da exceção?
 *
 * Em Divisao, dentro de executar(), quando b === 0:
 *
 *      throw new Error("Não é possível dividir por zero");
 *
 * Repare que a exceção é LANÇADA em um lugar (Divisao.executar) e
 * CAPTURADA em outro (o try/catch de calcular).
 */

/**
 * 4) Por que o erro não encerra imediatamente o programa?
 *
 * Porque a chamada operacao.executar(a, b) está dentro de um try. A
 * exceção lançada em Divisao.executar "sobe" pela pilha de chamadas até
 * o primeiro catch disponível — o de calcular —, que a trata exibindo a
 * mensagem. Tratada a exceção, o fluxo continua normalmente depois do
 * try/catch, e o programa segue para as próximas instruções.
 *
 * Um programa só é encerrado por uma exceção quando ela chega ao topo da
 * pilha de chamadas sem ter sido capturada por nenhum catch.
 */
console.log("O programa continua após o erro tratado.");

/**
 * 5) Crie uma nova classe Multiplicacao que implemente a interface
 *    Operacao.
 */
class Multiplicacao implements Operacao {
  public executar(a: number, b: number): number {
    return a * b;
  }
}

calcular(new Multiplicacao(), 10, 5); // Resultado: 50

// Várias operações tratadas de forma uniforme pelo mesmo tipo:
const operacoes: Operacao[] = [soma, divisao, new Multiplicacao()];
for (const operacao of operacoes) {
  calcular(operacao, 20, 4);
}
// Resultado: 24
// Resultado: 5
// Resultado: 80

// Tipagem estrutural: um objeto literal com um executar compatível também
// é uma Operacao — nem precisa ser uma classe.
calcular({ executar: (a, b) => a - b }, 10, 5); // Resultado: 5

// ─── O que a tipagem impede ──────────────────────────────────────────

// @ts-expect-error b precisa ser number: "5" é string
calcular(soma, 10, "5");
// Em JavaScript puro, sem essa verificação, a linha acima executaria
// 10 + "5" como concatenação e imprimiria "Resultado: 105".
