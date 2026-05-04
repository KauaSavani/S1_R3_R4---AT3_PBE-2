export class itensPedido {
  #id;
  #pedidoId;
  #produtoId;
  #quantidade;
  #valorItem;

  // Construtor
  constructor(pPedidoId, pProdutoId, pQuantidade, pValorItem, pId = null) {
    this.id = pId;
    this.pedidoId = pPedidoId;
    this.produtoId = pProdutoId;
    this.quantidade = pQuantidade;
    this.valorItem = pValorItem;
  }

  // Getters
  get id() {
    return this.#id;
  }
  get pedidoId() {
    return this.#pedidoId;
  }
  get produtoId() {
    return this.#produtoId;
  }
  get quantidade() {
    return this.#quantidade;
  }
  get valorItem() {
    return this.#valorItem;
  }

  // Setters
  set id(value) {
    this.#validarId(value);
    this.#id = value;
  }
  set pedidoId(value) {
    this.#validarPedidoId(value);
    this.#pedidoId = value;
  }
  set produtoId(value) {
    this.#validarProdutoId(value);
    this.#produtoId = value;
  }
  set quantidade(value) {
    this.#validarQuantidade(value);
    this.#quantidade = value;
  }
  set valorItem(value) {
    this.#validarValorItem(value);
    this.#valorItem = value;
  }

  // Validações
  #validarId(value) {
    if (value && value <= 0) {
      throw new Error("Verifique o ID informado");
    }
  }

  #validarPedidoId(value) {
    if (!value || value <= 0) {
      throw new Error("Verifique o ID do pedido informado");
    }
  }

  #validarProdutoId(value) {
    if (!value || value <= 0) {
      throw new Error("Verifique o ID do produto informado");
    }
  }

  #validarQuantidade(value) {
    if (!value || value <= 0) {
      throw new Error("Não foi possível obter a quantidade");
    }
  }

  #validarValorItem(value) {
    if (!value || value <= 0) {
      throw new Error("Informe um valor para o item");
    }
  }

  // ✔ CORRIGIDO (multiplicação)
  static calcularSubTotal(itens) {
    return itens.reduce(
      (total, item) => total + (item.valorItem * item.quantidade),
      0
    );
  }

  // Factory
  static criar(dados) {
    return new itensPedido(
      dados.pedidoId,
      dados.produtoId,
      dados.quantidade,
      dados.valorItem
    );
  }

  static editar(dados, id) {
    return new itensPedido(
      dados.pedidoId,
      dados.produtoId,
      dados.quantidade,
      dados.valorItem,
      id
    );
  }
}