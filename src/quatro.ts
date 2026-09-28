/**
 * Exercício 4 - Polimorfismo com Interface
 *
 * Objetos de classes diferentes são tratados pelo MESMO tipo (a
 * interface) e, diante da mesma chamada, cada um responde do seu jeito.
 */

// ─── Código do enunciado ─────────────────────────────────────────────
interface Geometria {
  area(): number;
}

class Retangulo implements Geometria {
  constructor(
    private base: number,
    private altura: number,
  ) {}

  public area(): number {
    return this.base * this.altura;
  }
}

class Circulo implements Geometria {
  constructor(private raio: number) {}

  public area(): number {
    return Math.PI * this.raio ** 2;
  }
}

const formas: Geometria[] = [new Retangulo(10, 5), new Circulo(5)];

for (const forma of formas) {
  console.log("Área:", forma.area());
}

/**
 * Saída:
 *      Área: 50
 *      Área: 78.53981633974483
 */

/**
 * 1) Por que o array formas pode armazenar objetos de classes diferentes?
 *
 * Porque o array foi tipado pela INTERFACE, e não por uma classe:
 * Geometria[] significa "lista de qualquer coisa que cumpra o contrato
 * Geometria". Retangulo e Circulo declaram implements Geometria — ambos
 * têm area(): number —, então são subtipos de Geometria e podem ocupar
 * qualquer lugar onde uma Geometria é esperada (princípio da
 * substituição).
 *
 * Para o compilador, o array não guarda "retângulos" nem "círculos":
 * guarda Geometrias. Por isso, através de forma, só é possível usar o
 * que o contrato garante — area().
 *
 * E, como o TypeScript é estruturalmente tipado, qualquer objeto com
 * area(): number é uma Geometria, mesmo sem implements (veja abaixo). O
 * implements serve para o compilador conferir a classe já na declaração.
 */
const formaAvulsa: Geometria = { area: () => (6 * 4) / 2 };
console.log("Objeto literal:", formaAvulsa.area()); // 12

/**
 * 2) Qual conceito de POO está sendo aplicado nesse exemplo?
 *
 * POLIMORFISMO ("muitas formas"), via interface: a mesma chamada,
 * forma.area(), produz comportamentos diferentes conforme o objeto que
 * está em forma. Junto dele aparecem:
 *
 *   - abstração: Geometria descreve O QUE toda forma sabe fazer, sem
 *     dizer COMO;
 *   - encapsulamento: base, altura e raio são private — quem usa a forma
 *     só conhece area().
 */

/**
 * 3) Qual método é chamado em cada iteração do for?
 *
 * Depende do OBJETO, e não do tipo da variável. O tipo declarado de
 * forma é sempre Geometria, mas a implementação executada é escolhida
 * em tempo de execução (ligação dinâmica, ou dynamic dispatch):
 *
 *      1ª iteração → Retangulo.area() → 10 * 5 = 50
 *      2ª iteração → Circulo.area()   → π * 5² ≈ 78.54
 *
 * O compilador só verifica que area() existe (a interface garante);
 * QUAL versão roda é decidido pelo objeto real.
 */
for (const forma of formas) {
  console.log(`${forma.constructor.name}.area() →`, forma.area());
}

/**
 * 4) Adicione uma classe Quadrado que implemente Geometria.
 */
class Quadrado implements Geometria {
  constructor(private lado: number) {}

  public area(): number {
    return this.lado ** 2;
  }
}

formas.push(new Quadrado(4));

for (const forma of formas) {
  console.log("Área:", forma.area());
}
// Área: 50
// Área: 78.53981633974483
// Área: 16  ← o laço não mudou: uma nova forma entra sem alterar quem a usa

// ─── O que o contrato impede ─────────────────────────────────────────

// @ts-expect-error implements Geometria obriga a ter area(); outro nome não serve
class Triangulo implements Geometria {
  constructor(
    private base: number,
    private altura: number,
  ) {}

  public calcularArea(): number {
    return (this.base * this.altura) / 2;
  }
}
