import { connection } from '../configs/Database.js';
import { itensPedido } from '../models/itensPedidos.js';


const pedidoRepository = {
    criar: async (pedido, itemPed) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const sqlPedido = `INSERT INTO pedidos (ClienteId, SubTotal, Status, Quantidade) VALUES (?, ?, ?, ?)`;
            const valuesPedido = [pedido.clienteId, pedido.subTotal, pedido.status, pedido.quantidade];
            
            const [rowsPedido] = await conn.execute(sqlPedido, valuesPedido);
            const pedidoId = rowsPedido.insertId;

            for (const element of itemPed) {
                const sqlItemPed = 'INSERT INTO itensPedidos (PedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?, ?, ?, ?)';
                const valuesItemPed = [pedidoId, element.produtoId, element.quantidade, element.valorItem];
                await conn.execute(sqlItemPed, valuesItemPed);
            }

            await conn.commit();
            return { insertId: pedidoId };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    selecionar: async () => {
        const conn = await connection.getConnection();
        try {
            const [rowsPedido] = await conn.execute('SELECT * FROM pedidos');

            return {
                pedidos: rowsPedido,
            };
        } catch (error) {
            throw error;
        } finally {
            conn.release();
        }
    },

    deletar: async (id) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();
            await conn.execute('DELETE FROM itensPedidos WHERE PedidoId = ?', [id]);
            const [rowsPedido] = await conn.execute('DELETE FROM pedidos WHERE Id = ?', [id]);

            await conn.commit();
            return rowsPedido;
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    recalcularSubtotal: async (conn, pedidoId) => {
        const sql = 'SELECT Quantidade as quantidade, ValorItem as valorItem FROM itensPedidos WHERE PedidoId = ?';
        const [itens] = await conn.execute(sql, [pedidoId]);
        
        const novoTotal = ItensPedido.calcularSubTotal(itens);

        await conn.execute('UPDATE pedidos SET SubTotal = ? WHERE Id = ?', [novoTotal, pedidoId]);
    },

    adicionarItem: async (pedidoId, item) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();
            const sql = 'INSERT INTO itensPedidos (PedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?, ?, ?, ?)';
            await conn.execute(sql, [pedidoId, item.produtoId, item.quantidade, item.valorItem]);
            
            await pedidoRepository.recalcularSubtotal(conn, pedidoId);
            await conn.commit();
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    editarItem: async (pedidoId, itemId, quantidade) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();
            await conn.execute('UPDATE itensPedidos SET Quantidade = ? WHERE Id = ? AND PedidoId = ?', [quantidade, itemId, pedidoId]);

            await pedidoRepository.recalcularSubtotal(conn, pedidoId);
            await conn.commit();
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    excluirItem: async (pedidoId, itemId) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();
            await conn.execute('DELETE FROM itensPedidos WHERE Id = ? AND PedidoId = ?', [itemId, pedidoId]);

            await pedidoRepository.recalcularSubtotal(conn, pedidoId);
            await conn.commit();
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    alterarStatus: async (id, status) => {
      const result =  await connection.execute('UPDATE pedidos SET Status = ? WHERE Id = ?', [status, id]);
    }
};

export default pedidoRepository;