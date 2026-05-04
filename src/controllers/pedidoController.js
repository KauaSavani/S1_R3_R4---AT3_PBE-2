import { Pedido } from "../models/Pedido.js";
import { itensPedido } from "../models/itensPedidos.js";
import pedidoRepository from "../repositories/pedidoRepository.js";
import clienteRepository from "../repositories/clienteRepository.js";
import produtoRepository from "../repositories/produtoRepository.js";

const pedidoController = {


  criar: async (req, res) => {
    try {
      const { ClienteId, Status, itens } = req.body;

      if (!ClienteId || !itens || itens.length === 0 || !Status) {
        return res.status(400).json({ error: "Dados insuficientes para criar um pedido." });
      }

      const cliente = await clienteRepository.buscarPorId(ClienteId);
      if (!cliente) {
        return res.status(400).json({ error: "Cliente não encontrado." });
      }

      let subTotalCalculado = 0;

      for (const item of itens) {
        if (!item.ProdutoId || item.Quantidade === undefined) {
          return res.status(400).json({ error: "Itens devem conter ProdutoId e Quantidade." });
        }

        const produto = await produtoRepository.buscarPorId(item.ProdutoId);
        if (!produto) {
          return res.status(400).json({ error: `Produto ${item.ProdutoId} não encontrado.` });
        }

        const quantidade = Number(item.Quantidade);
        if (isNaN(quantidade) || quantidade <= 0) {
          return res.status(400).json({ error: "Quantidade inválida." });
        }

        
        const valorItem = Number(produto.preco);

        subTotalCalculado += quantidade * valorItem;

        // Atualiza status do item com valor correto
        item.ValorItem = valorItem;
      }

      const novoPedido = Pedido.criar({
        clienteId: ClienteId,
        subTotal: subTotalCalculado,
        status: Status
      });

      const itensFormatados = itens.map(item =>
        ItensPedido.criar({
          produtoId: item.ProdutoId,
          quantidade: item.Quantidade,
          valorItem: item.ValorItem
        })
      );

      const result = await pedidoRepository.criar(novoPedido, itensFormatados);

      return res.status(201).json({
        message: "Pedido criado com sucesso!",
        result,
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro interno do servidor",
        message: error.message,
      });
    }
  },

  // status
  atualizar: async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!id || isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const { Status } = req.body;

      const statusPermitidos = ["Aberto", "Finalizado", "Pendente"];
      if (!Status || !statusPermitidos.includes(Status)) {
        return res.status(400).json({ error: "Status inválido." });
      }

      const result = await pedidoRepository.alterarStatus(id, Status);

      return res.status(200).json({
        message: "Status atualizado com sucesso",
        result,
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro interno",
        message: error.message,
      });
    }
  },

 
  deletar: async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!id || isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const result = await pedidoRepository.deletar(id);

      return res.status(200).json({
        message: "Pedido deletado com sucesso",
        result,
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro interno",
        message: error.message,
      });
    }
  },

  selecionar: async (req, res) => {
    try {
      const result = await pedidoRepository.selecionar();

      return res.status(200).json(result);

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro interno",
        message: error.message,
      });
    }
  },

  //add item
  adicionarItem: async (req, res) => {
    try {
      const pedidoId = Number(req.params.id);
      const { ProdutoId, Quantidade } = req.body;

      if (!pedidoId || isNaN(pedidoId)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const pedido = await pedidoRepository.selecionar();
      if (!pedido) {
        return res.status(404).json({ error: "Pedido não encontrado." });
      }

      const produto = await produtoRepository.buscarPorId(ProdutoId);
      if (!produto) {
        return res.status(400).json({ error: "Produto não encontrado." });
      }

      const quantidade = Number(Quantidade);
      if (isNaN(quantidade) || quantidade <= 0) {
        return res.status(400).json({ error: "Quantidade inválida." });
      }

      const valorItem = Number(produto.preco);

      const novoItem = ItensPedido.criar({
        produtoId: ProdutoId,
        quantidade: quantidade,
        valorItem: valorItem
      });

      await pedidoRepository.adicionarItem(pedidoId, novoItem);

      return res.status(201).json({
        message: "Item adicionado com sucesso!"
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro interno",
        message: error.message,
      });
    }
  }

};

export default pedidoController;