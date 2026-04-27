export default class Cliente {
  #id;
  #nome;
  #cpf;
  #dataCad;
//model recebe objeto
  constructor({ id = null, nome, cpf }) { 
    this.#id = id;
    this.#nome = nome;
    this.#cpf = cpf;
    this.#dataCad = new Date();

    this.validarNome();
    this.validarCpf();
  }

  // metodo que o controller precisa para funcionar
  static criar(dados) {
    return new Cliente(dados);
  }


  static editar(dados) {
    return new Cliente(dados);
  }

  get id() {
    return this.#id;
  }

  get nome() {
    return this.#nome;
  }

  get cpf() {
    return this.#cpf;
  }

  get dataCad() {
    return this.#dataCad;
  }

  validarNome() {
    if (!this.#nome || this.#nome.length < 3) {
      throw new Error("Nome deve ter pelo menos 3 caracteres");
    }
  }

  validarCpf() {
    if (!this.#cpf || this.#cpf.length !== 11) {
      throw new Error("CPF inválido");
    }
  }
}