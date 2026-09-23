/**
 * Exercício 2 - Modificadores de Visibilidade
 *
 * public, protected e private definem DE ONDE um membro pode ser
 * acessado: de qualquer lugar, só da classe e das subclasses, ou só da
 * própria classe que o declarou.
 */

// ─── Código do enunciado ─────────────────────────────────────────────
class Usuario {
  constructor(
    public nome: string,
    private senha: string,
    protected perfil: string,
  ) {}

  private validarSenha(senha: string): boolean {
    return this.senha === senha;
  }

  protected alterarPerfil(novoPerfil: string): void {
    this.perfil = novoPerfil;
  }

  public autenticar(senha: string): boolean {
    return this.validarSenha(senha);
  }
}

class Administrador extends Usuario {
  public promover(): void {
    this.alterarPerfil("administrador");
  }

  public imprimir(): void {
    console.log(this.nome);
    console.log(this.perfil);
    // @ts-expect-error senha é private: só é acessível dentro de Usuario
    console.log(this.senha);
  }
}

const admin = new Administrador("Ana", "123", "usuario");
console.log(admin.nome);
// @ts-expect-error perfil é protected: não é acessível pelo objeto (de fora)
console.log(admin.perfil);
// @ts-expect-error senha é private: não é acessível pelo objeto (de fora)
console.log(admin.senha);
console.log(admin.autenticar("123"));
// @ts-expect-error alterarPerfil é protected: não é acessível pelo objeto
admin.alterarPerfil("gerente");
admin.promover();
admin.imprimir();

/**
 * Quatro linhas do enunciado NÃO compilam — estão marcadas acima com
 * @ts-expect-error. Mapa de acesso de cada membro:
 *
 *   Membro            Modificador   Em Usuario   Em Administrador   Via admin
 *   nome              public           sim             sim             sim
 *   senha             private          sim             não             não
 *   perfil            protected        sim             sim             não
 *   validarSenha()    private          sim             não             não
 *   alterarPerfil()   protected        sim             sim             não
 *   autenticar()      public           sim             sim             sim
 *
 * Mesmo assim, as quatro linhas EXECUTAM: public, protected e private
 * são verificações do COMPILADOR e não existem no JavaScript gerado.
 * Saída ao executar:
 *
 *      Ana             ← admin.nome
 *      usuario         ← admin.perfil            (erro de compilação)
 *      123             ← admin.senha             (erro de compilação)
 *      true            ← admin.autenticar("123")
 *      Ana             ← imprimir(): this.nome
 *      administrador   ← imprimir(): this.perfil
 *      123             ← imprimir(): this.senha  (erro de compilação)
 *
 * (admin.alterarPerfil("gerente") também roda, mas logo em seguida
 * promover() troca o perfil para "administrador".) Para privacidade
 * também em tempo de execução, o JavaScript tem campos privados nativos
 * (#senha), inacessíveis fora da classe mesmo depois de compilados.
 */

/**
 * 1) Explique por que a propriedade perfil pode ser chamada no método
 *    imprimir(), mas não pode ser chamada pelo objeto admin.
 *
 * Porque perfil é protected: pode ser acessada dentro da classe que a
 * declarou (Usuario) e dentro das suas SUBCLASSES. imprimir() é um
 * método de Administrador, que estende Usuario — então this.perfil é um
 * acesso feito de dentro da hierarquia, e é permitido.
 *
 * Já admin.perfil é um acesso feito de FORA das classes (no código que
 * usa o objeto). Para quem está fora, protected se comporta como
 * private:
 *
 *      Property 'perfil' is protected and only accessible within class
 *      'Usuario' and its subclasses. (TS2445)
 */

/**
 * 2) Explique por que a propriedade senha não pode ser chamada no método
 *    imprimir().
 *
 * Porque senha é private: só pode ser acessada dentro da classe que a
 * declarou, Usuario. O acesso NÃO é estendido às subclasses — mesmo que
 * Administrador herde de Usuario, e mesmo que o objeto admin carregue a
 * senha em memória, o código de Administrador não pode acessá-la pelo
 * nome:
 *
 *      Property 'senha' is private and only accessible within class
 *      'Usuario'. (TS2341)
 *
 * A subclasse só consegue USAR a senha indiretamente, pelos métodos
 * public/protected que Usuario oferece — no caso, autenticar().
 */

/**
 * 3) Explique por que o método alterarPerfil() pode ser chamado no método
 *    promover() e não pode ser chamado pelo objeto admin.
 *
 * É a mesma regra do item 1, aplicada a um método: alterarPerfil() é
 * protected. promover() é um método da subclasse Administrador, então
 * this.alterarPerfil("administrador") é uma chamada de dentro da
 * hierarquia — permitida. Já admin.alterarPerfil("gerente") vem de fora
 * da classe e gera o erro TS2445.
 *
 * Esse é o papel típico do protected: a subclasse reaproveita o
 * comportamento, mas decide o que expor. Aqui, Administrador só oferece
 * ao mundo externo o promover(), que sempre define o perfil como
 * "administrador" — ninguém de fora escolhe um perfil arbitrário.
 */

/**
 * 4) Explique por que o método autenticar() pode ser chamado pelo objeto
 *    admin.
 *
 * Porque autenticar() é public — acessível de qualquer lugar — e, sendo
 * declarado em Usuario, é herdado por Administrador. Logo
 * admin.autenticar("123") é válido e devolve true.
 *
 * Repare que autenticar() usa, internamente, validarSenha() e
 * this.senha, que são private. Isso é permitido porque o método está
 * declarado DENTRO de Usuario. É o encapsulamento em ação: o dado
 * sensível fica escondido e o mundo externo recebe apenas um método
 * público controlado, que responde true/false sem nunca revelar a senha.
 */
console.log(admin.autenticar("123")); // true
console.log(admin.autenticar("errada")); // false

// ─── Corrigindo sem quebrar o encapsulamento ─────────────────────────
// Se o código externo precisa CONSULTAR o perfil, a solução não é
// torná-lo public (qualquer um poderia alterá-lo), e sim expor apenas a
// leitura, com um getter. A escrita continua restrita a promover().
class AdministradorCorrigido extends Usuario {
  public get perfilAtual(): string {
    return this.perfil;
  }

  public promover(): void {
    this.alterarPerfil("administrador");
  }
}

const adminCorrigido = new AdministradorCorrigido("Bia", "456", "usuario");
console.log(adminCorrigido.perfilAtual); // usuario
adminCorrigido.promover();
console.log(adminCorrigido.perfilAtual); // administrador
