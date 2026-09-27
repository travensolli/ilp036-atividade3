/**
 * Exercício 6 - Tratamento de Exceções
 *
 * throw interrompe o fluxo normal; try delimita o trecho "arriscado";
 * catch trata o erro; finally executa sempre, com ou sem erro.
 */

// ─── Código do enunciado ─────────────────────────────────────────────
function dividir(a: number, b: number): number {
  if (b === 0) {
    throw new Error("Divisão por zero");
  }

  return a / b;
}

try {
  console.log(dividir(10, 0));
  console.log("Operação concluída");
} catch (erro: any) {
  console.log("Erro:", erro.message);
} finally {
  console.log("Fim do processamento");
}

/**
 * Saída:
 *      Erro: Divisão por zero
 *      Fim do processamento
 */

/**
 * 1) Qual instrução não será executada caso ocorra a exceção?
 *
 *      console.log("Operação concluída");
 *
 * Quando o throw acontece dentro de dividir(10, 0), a execução é
 * interrompida NAQUELE ponto e salta direto para o catch. Com isso:
 *
 *   - o return a / b de dividir() não é executado;
 *   - o console.log(dividir(10, 0)) não chega a imprimir nada, porque o
 *     seu argumento nunca foi calculado;
 *   - todas as linhas seguintes do try são puladas — incluindo o
 *     console.log("Operação concluída").
 *
 * Detalhe: em JavaScript, 10 / 0 NÃO lança erro — resulta em Infinity.
 * Por isso a própria função testa b === 0 e lança a exceção
 * explicitamente.
 */
console.log("10 / 0 em JavaScript:", 10 / 0); // Infinity

/**
 * 2) Qual é a função do bloco catch?
 *
 * Capturar e TRATAR a exceção lançada dentro do try — inclusive por
 * funções chamadas a partir dele, pois o erro "sobe" pela pilha de
 * chamadas até encontrar um catch. Sem ele, o erro encerraria o
 * programa. O catch recebe o objeto lançado (erro), com message, name e
 * stack; aqui, exibe "Erro: Divisão por zero" e o programa segue
 * normalmente.
 *
 * Sobre o "erro: any" do enunciado: no modo strict, a variável do catch
 * é unknown por padrão, porque em JavaScript QUALQUER valor pode ser
 * lançado (throw "texto", throw 42...). O any desliga essa proteção; a
 * forma segura é verificar o tipo antes de usar:
 *
 *      catch (erro) {
 *        if (erro instanceof Error) console.log("Erro:", erro.message);
 *      }
 */
try {
  dividir(8, 0);
} catch (erro) {
  // @ts-expect-error sem o any, erro é unknown: é preciso checar o tipo antes
  console.log(erro.message);

  if (erro instanceof Error) {
    console.log("Erro (tipo verificado):", erro.message); // erro: Error
  }
}

/**
 * 3) Qual é a função do bloco finally?
 *
 * Executar um trecho SEMPRE, independentemente do que aconteceu no try:
 * com sucesso, com exceção capturada — e até mesmo se o try/catch tiver
 * um return ou relançar o erro. É o lugar das ações de finalização e
 * limpeza: fechar arquivos e conexões, liberar recursos, registrar logs.
 * Aqui, "Fim do processamento" aparece nos dois cenários:
 *
 *      Cenário          try                         catch     finally
 *      dividir(10, 0)   interrompido no throw       executa   executa
 *      dividir(10, 2)   completo                    —         executa
 */
try {
  console.log(dividir(10, 2));
  console.log("Operação concluída");
} catch (erro: any) {
  console.log("Erro:", erro.message);
} finally {
  console.log("Fim do processamento");
}
// 5
// Operação concluída
// Fim do processamento  ← o finally roda também quando NÃO há erro

// O finally roda até quando o try tem um return — antes de a função
// efetivamente retornar:
function carregarConfiguracao(): string {
  try {
    return "configuração carregada";
  } finally {
    console.log("finally: executado antes do retorno");
  }
}
console.log(carregarConfiguracao());
// finally: executado antes do retorno
// configuração carregada
