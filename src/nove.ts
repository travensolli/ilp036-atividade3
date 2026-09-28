/**
 * Exercício 9 - Polimorfismo com Registro Estático de Estratégias
 *
 * Cada conversor é uma ESTRATÉGIA (implementa Conversor). ConversorMoeda
 * mantém um registro estático — um único Map, compartilhado — e apenas
 * delega a conversão à estratégia registrada com o nome pedido.
 */

// ─── Código do enunciado (já com a modificação pedida no item 8) ─────
interface Conversor {
  converter(valor: number): number;
}

class ConversorMoeda {
  private static conversores: Map<string, Conversor> = new Map();

  public static registrar(nome: string, conversor: Conversor): void {
    if (ConversorMoeda.conversores.has(nome)) {
      throw new Error("Conversor já registrado");
    }
    ConversorMoeda.conversores.set(nome, conversor);
  }

  public static converter(nome: string, valor: number): number {
    // Item 8: recusa valores menores ou iguais a zero.
    if (valor <= 0) {
      throw new Error("O valor deve ser maior que zero");
    }

    const conversor = ConversorMoeda.conversores.get(nome);
    if (conversor === undefined) {
      throw new Error("Conversor não encontrado");
    }
    return conversor.converter(valor);
  }
}

class RealParaDolar implements Conversor {
  public converter(valor: number): number {
    return valor / 5;
  }
}

class RealParaEuro implements Conversor {
  public converter(valor: number): number {
    return valor / 6;
  }
}

ConversorMoeda.registrar("dolar", new RealParaDolar());
ConversorMoeda.registrar("euro", new RealParaEuro());

try {
  console.log(ConversorMoeda.converter("dolar", 100));
  console.log(ConversorMoeda.converter("euro", 120));
  console.log(ConversorMoeda.converter("libra", 100));
} catch (erro: any) {
  console.log("Erro:", erro.message);
}

/**
 * Saída:
 *      20
 *      20
 *      Erro: Conversor não encontrado
 */

/**
 * 1) Explique onde ocorre o polimorfismo no método estático converter().
 *
 * Na linha:
 *
 *      return conversor.converter(valor);
 *
 * A variável conversor tem o tipo da interface (Conversor), mas o objeto
 * guardado no Map pode ser um RealParaDolar, um RealParaEuro ou qualquer
 * outra implementação. ConversorMoeda.converter() não sabe — nem precisa
 * saber — qual é: a mesma chamada executa a versão do objeto real
 * (ligação dinâmica):
 *
 *      converter("dolar", 100) → RealParaDolar.converter(100) → 100 / 5 = 20
 *      converter("euro", 120)  → RealParaEuro.converter(120)  → 120 / 6 = 20
 *
 * Atenção aos nomes: ConversorMoeda.converter (static, do registro) e
 * Conversor.converter (de instância, de cada estratégia) são métodos
 * DIFERENTES — o primeiro localiza a estratégia e delega ao segundo.
 */

/**
 * 2) Por que a propriedade conversores foi declarada como private static?
 *
 *   - static → o registro pertence à CLASSE, e não a objetos: existe um
 *     único Map, compartilhado por toda a aplicação e acessível pelos
 *     métodos estáticos sem que ninguém precise instanciar
 *     ConversorMoeda. O que é registrado em um ponto do código fica
 *     disponível em qualquer outro. Se fosse um atributo de instância,
 *     cada new ConversorMoeda() teria um Map próprio (vazio), e os
 *     métodos static nem conseguiriam acessá-lo (em um método estático
 *     não há objeto para this apontar);
 *
 *   - private → encapsulamento: ninguém de fora manipula o Map
 *     diretamente (set, delete, clear...). Toda inclusão passa
 *     obrigatoriamente por registrar(), que impede duplicatas, e toda
 *     consulta passa por converter(), que valida o valor e a existência
 *     do conversor. Sem o private, bastaria um
 *     ConversorMoeda.conversores.set("dolar", ...) para furar as regras.
 */

/**
 * 3) Por que o método registrar() lança uma exceção quando o nome já está
 *    cadastrado?
 *
 * Porque Map.set com uma chave existente SUBSTITUI o valor anterior em
 * silêncio. Sem a verificação, um segundo registro de "dolar" (por
 * engano ou por conflito de nomes) trocaria o conversor em uso — e, como
 * o registro é estático (global), a mudança afetaria a aplicação inteira
 * sem que ninguém fosse avisado. Lançar a exceção torna o conflito
 * explícito no momento em que ele ocorre (fail fast) e preserva a
 * integridade do registro; quem chamou decide como tratar.
 */
try {
  ConversorMoeda.registrar("dolar", new RealParaDolar());
} catch (erro: any) {
  console.log("Erro:", erro.message); // Erro: Conversor já registrado
}

/**
 * 4) Por que a conversão para "libra" gera uma exceção?
 *
 * Porque nenhum conversor tinha sido registrado com o nome "libra"
 * naquele momento. Map.get("libra") devolve undefined e o if lança
 * "Conversor não encontrado". Como as três chamadas estão no mesmo try,
 * as duas primeiras já tinham impresso 20 e 20; a terceira desvia a
 * execução para o catch.
 *
 * Esse if também é exigido pelo compilador: Map.get devolve
 * Conversor | undefined, e chamar conversor.converter(...) sem a
 * verificação seria erro ('conversor' is possibly 'undefined'). A
 * comparação com undefined estreita o tipo para Conversor.
 */

/**
 * 5) Crie uma classe RealParaLibra que implemente a interface Conversor.
 */
class RealParaLibra implements Conversor {
  public converter(valor: number): number {
    return valor / 7;
  }
}

/**
 * 6) Registre a nova classe utilizando o método registrar().
 */
ConversorMoeda.registrar("libra", new RealParaLibra());

function exibirConversao(nome: string, valor: number): void {
  try {
    console.log(`${valor} → ${nome}:`, ConversorMoeda.converter(nome, valor));
  } catch (erro: any) {
    console.log(`${valor} → ${nome}: Erro:`, erro.message);
  }
}

exibirConversao("libra", 140); // 140 → libra: 20
exibirConversao("libra", 100); // 100 → libra: 14.285714285714286

/**
 * 7) Explique por que novas conversões podem ser adicionadas sem
 *    modificar o método ConversorMoeda.converter().
 *
 * Porque converter() depende apenas da ABSTRAÇÃO (a interface
 * Conversor), e não das classes concretas. Ele não tem if/switch por
 * moeda: procura no Map o conversor registrado com aquele nome e delega
 * a ele. Adicionar uma moeda é só:
 *
 *   1. criar uma classe que implemente Conversor (item 5);
 *   2. registrá-la com registrar() (item 6).
 *
 * Nenhuma linha existente muda — foi exatamente o que aconteceu com a
 * libra. É o Princípio Aberto/Fechado (aberto para extensão, fechado
 * para modificação), aplicado com o padrão Strategy mais um registro.
 * Compare com a alternativa sem polimorfismo:
 *
 *      if (nome === "dolar") return valor / 5;
 *      else if (nome === "euro") return valor / 6;
 *      else if ...  ← cada moeda nova obrigaria a editar este método
 *
 * Como o contrato é estrutural, a estratégia nem precisa ser uma classe:
 * qualquer objeto com converter(valor: number): number serve.
 */
ConversorMoeda.registrar("iene", { converter: (valor) => valor * 27 });
exibirConversao("iene", 10); // 10 → iene: 270

/**
 * 8) Modifique o método converter() para lançar uma exceção quando o
 *    valor recebido for menor ou igual a zero.
 *
 * Feito diretamente na classe, no topo do arquivo:
 *
 *      if (valor <= 0) {
 *        throw new Error("O valor deve ser maior que zero");
 *      }
 *
 * A verificação fica no início do método (guard clause): um valor
 * inválido é recusado antes de qualquer busca ou conversão, seja qual
 * for a moeda. E, por estar em ConversorMoeda.converter(), a regra vale
 * para todos os conversores — atuais e futuros — sem repetir o teste em
 * cada um deles.
 */
exibirConversao("dolar", 0); // 0 → dolar: Erro: O valor deve ser maior que zero
exibirConversao("dolar", -50); // -50 → dolar: Erro: O valor deve ser maior que zero

// ─── O que o encapsulamento do registro impede ───────────────────────

// @ts-expect-error conversores é private: o Map só é acessado via registrar()/converter()
console.log("Conversores registrados:", ConversorMoeda.conversores.size);
