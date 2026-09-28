/**
 * Exercício 1 - Modificadores static e private (Singleton)
 *
 * O Singleton garante uma ÚNICA instância da classe: o construtor
 * private fecha o "new" para quem está fora, a propriedade static guarda
 * o objeto criado e o método static é a única porta de entrada.
 */

// ─── Código do enunciado ─────────────────────────────────────────────
class Configuracao {
  private static instancia: Configuracao | null = null;

  private constructor(public idioma: string) {}

  public static getInstancia(): Configuracao {
    if (Configuracao.instancia === null) {
      Configuracao.instancia = new Configuracao("pt-BR");
    }
    return Configuracao.instancia;
  }
}

const config1 = Configuracao.getInstancia();
const config2 = Configuracao.getInstancia();

config1.idioma = "en-US";
console.log(config2.idioma);
console.log(config1 === config2);

/**
 * Saída:
 *      en-US
 *      true
 *
 * config1 e config2 guardam a MESMA referência. Alterar o idioma por
 * config1 altera o único objeto existente — o mesmo que config2 lê. E o
 * === entre objetos compara identidade (se é o mesmo objeto na memória),
 * e não o conteúdo.
 */

/**
 * 1) Por que não é possível criar um objeto da classe Configuracao
 *    utilizando diretamente o operador new?
 *
 * Porque o construtor foi declarado como private. Um membro private só
 * pode ser acessado dentro do corpo da própria classe — e o construtor
 * não é exceção. Fora dela, o new é erro de compilação:
 *
 *      Constructor of class 'Configuracao' is private and only
 *      accessible within the class declaration. (TS2673)
 *
 * Dentro da classe o new continua permitido: é justamente o que
 * getInstancia() faz. O construtor private também impede a herança
 * (TS2675), já que uma subclasse precisaria chamar esse construtor via
 * super() — assim, ninguém cria instâncias "por tabela" usando uma
 * classe filha.
 */

/**
 * 2) Por que é possível obter um objeto da classe por meio do método
 *    getInstancia?
 *
 * Pela combinação de ONDE e COMO o método foi declarado:
 *
 *   - public → pode ser chamado de fora da classe;
 *   - static → pertence à CLASSE, e não a um objeto: é chamado como
 *              Configuracao.getInstancia(), sem precisar de instância.
 *              Isso é indispensável — um método de instância exigiria
 *              um objeto para ser chamado, e o objeto só pode ser obtido
 *              por ele (o problema do ovo e da galinha);
 *   - declarado DENTRO da classe → enxerga os membros private: pode
 *              chamar o construtor private e ler/gravar instancia.
 *
 * Ou seja, getInstancia() é um método de fábrica estático, a única porta
 * de entrada para o objeto (mesma ideia do Cliente.criar() da Aula 4).
 */

/**
 * 3) Explique como a combinação do construtor private, da propriedade
 *    estática instancia e do método getInstancia() garante que exista
 *    apenas um objeto da classe.
 *
 * Cada peça fecha uma brecha:
 *
 *   - private constructor → ninguém de fora cria objetos; a criação só
 *     acontece dentro da classe;
 *   - private static instancia → um ÚNICO espaço de armazenamento para a
 *     classe inteira (static = compartilhado; não existe uma cópia por
 *     objeto). Começa null e passa a guardar a referência do objeto
 *     criado. Por ser private, ninguém de fora consegue zerá-lo nem
 *     trocá-lo por outro objeto;
 *   - getInstancia() → aplica a regra (inicialização "preguiçosa"):
 *       1ª chamada:       instancia === null → cria o objeto e o guarda;
 *       demais chamadas:  instancia já existe → devolve o MESMO objeto.
 *
 * Como todo caminho até um objeto passa por getInstancia(), e ela só
 * executa o new uma vez, todas as chamadas recebem a mesma referência —
 * por isso config1 === config2 é true.
 */
const config3 = Configuracao.getInstancia(); // 3ª chamada: mesmo objeto
console.log(config3.idioma, config3 === config1); // en-US true

// ─── O que os modificadores impedem ──────────────────────────────────

// @ts-expect-error construtor private: fora da classe não existe "new"
const intrusa = new Configuracao("es-ES");

// @ts-expect-error construtor private também impede estender a classe
class ConfiguracaoFilha extends Configuracao {}

// @ts-expect-error instancia é private: não pode ser lida nem trocada de fora
const espiada = Configuracao.instancia;

// Atenção: private é uma verificação do COMPILADOR. O JavaScript gerado
// não tem modificadores, então a linha de "intrusa" (que só compila por
// causa do @ts-expect-error) cria, sim, um segundo objeto em execução.
// A garantia do Singleton vem justamente de esse código não compilar.
console.log(intrusa === config1, intrusa.idioma); // false es-ES
console.log(espiada === config1); // true
