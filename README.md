# Atividade 3 — Modificadores, polimorfismo e exceções em TypeScript

Dez exercícios de orientação a objetos em TypeScript: modificadores de visibilidade e `static`, polimorfismo com interface e com classe abstrata e tratamento de exceções com classes de erro próprias. Nos exercícios 3 e 10 a implementação parte de um diagrama UML do enunciado. Cada arquivo traz o código, a resposta escrita em comentário e chamadas executáveis que demonstram os casos válidos e os inválidos.

## O que foi praticado

- Modificadores `public`, `protected` e `private`, e o que muda para a classe, para as subclasses e para quem está de fora.
- Membros `static` e construtor privado no padrão Singleton, além de um registro estático de estratégias.
- Encapsulamento de uma conta corrente que implementa uma interface e lança exceções quando a operação é inválida.
- Polimorfismo com interface (formas geométricas, conversores de moeda, operações aritméticas) e com classe abstrata (funcionários com salário calculado por cargo).
- `throw`, `try`/`catch`/`finally` e exceções personalizadas como `SaldoInsuficienteError` e `PilhaVaziaError`, que estendem `Error`.
- Uma pilha estática, com membros `static` e construtor privado, que lança `PilhaVaziaError` ao desempilhar sem elementos e relança os erros que não são dela, como o `SyntaxError` de um JSON inválido.
- Compilação em modo estrito (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).

## Exercícios

| # | Tema | Executar |
| --- | --- | --- |
| 1 | `static` e construtor `private` no padrão Singleton | `npm run um` |
| 2 | Modificadores de visibilidade entre classe, subclasse e código externo | `npm run dois` |
| 3 | Conta corrente com interface, encapsulamento e exceções, a partir do UML | `npm run tres` |
| 4 | Polimorfismo com interface: área de formas geométricas | `npm run quatro` |
| 5 | Polimorfismo com classe abstrata: salário por tipo de funcionário | `npm run cinco` |
| 6 | `try`, `catch` e `finally` | `npm run seis` |
| 7 | Exceção personalizada para saldo insuficiente | `npm run sete` |
| 8 | Integração de polimorfismo, exceções e tipos em operações aritméticas | `npm run oito` |
| 9 | Conversores de moeda registrados como estratégias estáticas | `npm run nove` |
| 10 | Pilha estática com exceção personalizada, a partir do UML | `npm run dez` |

## Como as respostas são verificadas

O projeto compila sem nenhum erro, e isso faz parte da resposta. As linhas inválidas, inclusive quatro linhas do próprio enunciado do exercício 2 que não compilam, estão marcadas com `// @ts-expect-error`. Se alguma delas passasse a compilar, o próprio TypeScript acusaria erro.

`public`, `protected`, `private` e `abstract` só existem na compilação: o JavaScript gerado não tem modificadores. Por isso as linhas marcadas continuam executando, e no exercício 2 a saída chega a exibir a senha que deveria ser privada.

## Como executar

Requisitos: Node.js 18 ou superior e npm.

```bash
npm install
npm run um
```

Cada script compila o projeto e executa o arquivo correspondente a partir de `dist/`. Troque `um` pelo número do exercício por extenso (`um`, `dois`, `tres`, `quatro`, `cinco`, `seis`, `sete`, `oito`, `nove`, `dez`). Para apenas verificar a tipagem, use `npm run build`.

## Estrutura

```
.
├── src/
│   ├── um.ts       Singleton com static e private
│   ├── dois.ts     modificadores de visibilidade
│   ├── tres.ts     conta corrente
│   ├── quatro.ts   polimorfismo com interface
│   ├── cinco.ts    polimorfismo com classe abstrata
│   ├── seis.ts     try / catch / finally
│   ├── sete.ts     exceção personalizada
│   ├── oito.ts     integração
│   ├── nove.ts     registro estático de estratégias
│   └── dez.ts      pilha estática
├── package.json
├── tsconfig.json
└── README.md
```

## Contexto

Atividade 3 da disciplina Técnicas de Programação I (ILP-036), do 2º semestre do curso de Desenvolvimento de Software Multiplataforma da Fatec Jacareí.
