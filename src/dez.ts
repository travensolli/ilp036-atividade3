/**
 * Exercício 10 - Pilha Estática com Exceção Personalizada
 *
 * Pilha LIFO (Last In, First Out) compartilhada: Stack só tem membros
 * static — um único armazenamento para toda a aplicação — e sinaliza a
 * tentativa de acesso à pilha vazia com uma exceção própria.
 *
 * Leitura do diagrama UML do enunciado:
 *   - Aluno/Professor "estende" Pessoa → interface Aluno extends Pessoa
 *   - PilhaVaziaError "herda" Error    → class PilhaVaziaError extends Error
 *   - Stack "armazena" Pessoa          → individuos: Pessoa[]
 *   - Stack "lança" PilhaVaziaError    → dependência: throw new PilhaVaziaError()
 *   - membros sublinhados              → static
 */

// ─── Interfaces: os tipos de indivíduos ──────────────────────────────
interface Pessoa {
  nome: string;
  idade: number;
}

interface Aluno extends Pessoa {
  ra: number;
}

interface Professor extends Pessoa {
  cpf: number;
}

// ─── Exceção personalizada ───────────────────────────────────────────
class PilhaVaziaError extends Error {
  constructor() {
    super("A pilha está vazia."); // define message (herdada de Error)
    this.name = "PilhaVaziaError"; // sem isso, name seria "Error"
  }
}

// ─── Classe estática que controla a pilha ────────────────────────────
class Stack {
  // Um único array para a aplicação inteira: pertence à classe, e não a
  // objetos. É private para que só os métodos da pilha o manipulem.
  private static individuos: Pessoa[] = [];

  // O TypeScript não tem "static class" (como o C#): uma classe só com
  // membros static e construtor private cumpre esse papel, pois não há
  // motivo para criar objetos de Stack (mesma técnica do Exercício 1).
  private constructor() {}

  public static push(individuo: Pessoa): void {
    Stack.individuos.push(individuo);
  }

  public static pop(): Pessoa {
    // Array.pop() devolve Pessoa | undefined — undefined quando o array
    // está vazio. O if trata esse caso lançando a exceção e, de quebra,
    // estreita o tipo para Pessoa (sem precisar de "!").
    const topo = Stack.individuos.pop();
    if (topo === undefined) {
      throw new PilhaVaziaError();
    }
    return topo;
  }

  public static peek(): Pessoa {
    // Com noUncheckedIndexedAccess, o acesso por índice também é
    // Pessoa | undefined: mesma verificação do pop(), mas sem remover.
    const topo = Stack.individuos[Stack.individuos.length - 1];
    if (topo === undefined) {
      throw new PilhaVaziaError();
    }
    return topo;
  }

  public static isEmpty(): boolean {
    return Stack.individuos.length === 0;
  }

  public static size(): number {
    return Stack.individuos.length;
  }
}

// ─── Operações pedidas no enunciado ──────────────────────────────────
try {
  Stack.push({ nome: "Ana", idade: 20 });
  console.log(Stack.peek());
  console.log(Stack.size());
  console.log(Stack.pop());
  console.log(Stack.pop());
} catch (erro) {
  if (erro instanceof PilhaVaziaError) {
    console.log(erro.message);
  } else {
    throw erro;
  }
}

/**
 * Saída:
 *      { nome: 'Ana', idade: 20 }   ← peek(): consulta o topo sem remover
 *      1                            ← size()
 *      { nome: 'Ana', idade: 20 }   ← 1º pop(): remove e devolve a Ana
 *      A pilha está vazia.          ← 2º pop(): pilha vazia → PilhaVaziaError
 *
 * No catch, erro é unknown (modo strict: qualquer valor pode ser
 * lançado). O instanceof faz duas coisas ao mesmo tempo: confirma, em
 * execução, que o erro é uma PilhaVaziaError e, na compilação, estreita
 * o tipo de erro para PilhaVaziaError — liberando o acesso a
 * erro.message sem any.
 *
 * O "else { throw erro; }" relança o que este catch não sabe tratar: um
 * erro inesperado não deve ser engolido em silêncio, e sim seguir para
 * um tratador de nível superior (ou encerrar o programa, se ninguém o
 * capturar).
 */

// ─── LIFO com os subtipos de Pessoa ──────────────────────────────────
// Aluno e Professor estendem Pessoa, então podem entrar na pilha. Note
// que são declarados em variáveis tipadas: um objeto literal passado
// direto a push() não pode ter propriedades que Pessoa não conhece (ver
// o final do arquivo).
const aluno: Aluno = { nome: "Bruno", idade: 19, ra: 2026001 };
const professor: Professor = { nome: "Carla", idade: 45, cpf: 12345678900 };

Stack.push(aluno);
Stack.push(professor);
console.log("Tamanho:", Stack.size()); // 2
console.log("Topo:", Stack.peek().nome); // Carla
console.log("Saiu:", Stack.pop().nome); // Carla ← o último a entrar é o primeiro a sair
console.log("Saiu:", Stack.pop().nome); // Bruno
console.log("Vazia?", Stack.isEmpty()); // true

try {
  Stack.peek();
} catch (erro) {
  if (erro instanceof PilhaVaziaError) {
    console.log(`${erro.name}: ${erro.message}`); // PilhaVaziaError: A pilha está vazia.
  }
}

// ─── O "caso contrário": relançando um erro que não é da pilha ───────
function empilharDeJson(texto: string): void {
  try {
    Stack.push(JSON.parse(texto)); // JSON inválido lança SyntaxError
    console.log(Stack.pop());
    console.log(Stack.pop());
  } catch (erro) {
    if (erro instanceof PilhaVaziaError) {
      console.log(erro.message);
    } else {
      throw erro; // não é um problema da pilha: este catch não o trata
    }
  }
}

try {
  empilharDeJson('{ "nome": "Davi", "idade": 30 }'); // Davi e, depois, "A pilha está vazia."
  empilharDeJson("{ nome: Davi }"); // JSON inválido → SyntaxError relançado
} catch (erro) {
  if (erro instanceof SyntaxError) {
    console.log("Relançado e tratado no nível de cima:", erro.name); // SyntaxError
  }
}

// ─── O que a tipagem e os modificadores impedem ──────────────────────

// @ts-expect-error construtor private: Stack é usada só pelos membros static
const pilha = new Stack();

// @ts-expect-error individuos é private: a pilha só é manipulada pelos seus métodos
console.log(Stack.individuos);

// @ts-expect-error objeto literal com propriedade que Pessoa não conhece (ra)
const literal: Pessoa = { nome: "Eva", idade: 22, ra: 2026002 };
