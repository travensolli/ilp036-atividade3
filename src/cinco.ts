/**
 * Exercício 5 - Polimorfismo com Classe Abstrata
 *
 * A classe abstrata é o meio-termo entre interface e classe comum:
 * compartilha código pronto (atributos, construtor, imprimir()) e, ao
 * mesmo tempo, obriga cada subclasse a implementar a sua parte
 * (calcularSalario()).
 */

// ─── Código do enunciado ─────────────────────────────────────────────
abstract class Funcionario {
  constructor(
    protected nome: string,
    protected salarioBase: number,
  ) {}

  public abstract calcularSalario(): number;

  public imprimir(): void {
    console.log(this.nome, this.calcularSalario());
  }
}

class Professor extends Funcionario {
  public calcularSalario(): number {
    return this.salarioBase * 1.2;
  }
}

class Coordenador extends Funcionario {
  public calcularSalario(): number {
    return this.salarioBase * 1.5;
  }
}

const funcionarios: Funcionario[] = [
  new Professor("Ana", 3000),
  new Coordenador("Pedro", 4000),
];

for (const f of funcionarios) {
  f.imprimir();
}

/**
 * Saída:
 *      Ana 3600
 *      Pedro 6000
 */

/**
 * 1) Por que Funcionario foi declarada como classe abstrata?
 *
 * Porque representa um conceito GENÉRICO, que não deve existir sozinho:
 * não há um "funcionário qualquer" com regra de salário própria — a
 * regra depende do cargo. O abstract:
 *
 *   - impede a instanciação direta: new Funcionario(...) é erro de
 *     compilação ("Cannot create an instance of an abstract class",
 *     TS2511);
 *   - permite declarar métodos abstratos (só assinatura, sem corpo).
 *
 * E por que classe abstrata, e não interface? Porque, além do contrato,
 * Funcionario COMPARTILHA IMPLEMENTAÇÃO: os atributos nome e
 * salarioBase, o construtor e o método concreto imprimir() são herdados
 * prontos por todas as subclasses. Uma interface só descreveria
 * assinaturas.
 */

/**
 * 2) Por que o método calcularSalario() precisa ser implementado nas
 *    subclasses?
 *
 * Porque foi declarado abstract: Funcionario diz QUE todo funcionário
 * calcula salário, mas não diz COMO. Toda subclasse concreta (não
 * abstrata) é obrigada a fornecer o corpo do método; caso contrário, o
 * código nem compila:
 *
 *      Non-abstract class 'Diretor' does not implement inherited
 *      abstract member calcularSalario from class 'Funcionario'. (TS2515)
 *
 * Essa obrigação é o que torna imprimir() seguro: ele chama
 * this.calcularSalario() confiando que, seja qual for o objeto, o método
 * existirá.
 */

/**
 * 3) Explique onde ocorre o polimorfismo no código.
 *
 * Em dois pontos que trabalham juntos:
 *
 *   a) no array Funcionario[]: uma única lista, tipada pela classe base,
 *      guarda um Professor e um Coordenador (substituição);
 *
 *   b) na chamada this.calcularSalario(), dentro de imprimir(). O
 *      imprimir() é escrito UMA vez, na classe base, e herdado por
 *      todos; mas o this aponta para o objeto real, então a versão de
 *      calcularSalario() executada é a da subclasse:
 *
 *        Ana   (Professor)    → 3000 * 1.2 = 3600
 *        Pedro (Coordenador)  → 4000 * 1.5 = 6000
 *
 * O laço chama sempre o mesmo f.imprimir(); a variação acontece lá
 * dentro, por ligação dinâmica. (Esse formato — um método da base que
 * delega um passo às subclasses — é o padrão de projeto Template
 * Method.)
 */

/**
 * 4) Crie uma nova classe Estagiario cujo salário seja salarioBase * 0.8.
 */
class Estagiario extends Funcionario {
  public calcularSalario(): number {
    return this.salarioBase * 0.8;
  }
}

funcionarios.push(new Estagiario("Luiz", 1500));

for (const f of funcionarios) {
  f.imprimir();
}
// Ana 3600
// Pedro 6000
// Luiz 1200  ← imprimir() herdado + calcularSalario() do Estagiario

// ─── O que a classe abstrata impede ──────────────────────────────────

// @ts-expect-error classe abstrata não pode ser instanciada
const generico = new Funcionario("Zé", 1000);

// @ts-expect-error subclasse concreta sem calcularSalario() não compila
class Diretor extends Funcionario {}

// Em execução o abstract não existe (o JavaScript não tem esse conceito),
// então o objeto "generico" é criado — mas ele não tem calcularSalario().
// É exatamente o erro que o compilador evitou:
try {
  generico.imprimir();
} catch (erro) {
  console.log("Erro em execução:", (erro as Error).message);
  // Erro em execução: this.calcularSalario is not a function
}
