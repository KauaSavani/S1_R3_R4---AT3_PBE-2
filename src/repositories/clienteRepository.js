import { connection as db } from "../configs/Database.js"

const clienteRepository = {

    async criar(cliente, telefone, endereco) {
        return this.criarCompleto({
            nome: cliente.nome,   
            cpf: cliente.cpf,     
            cep: endereco.cep,
            logradouro: endereco.logradouro,
            cidade: endereco.cidade,
            uf: endereco.uf,
            telefones: [telefone] 
        });
    },

    async criarCompleto(cliente) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            //  salvar cliente
            const [result] = await connection.query(
                "INSERT INTO clientes (nome, cpf, cep) VALUES (?, ?, ?)",
                [cliente.nome, cliente.cpf, cliente.cep]
            );

            const idCliente = result.insertId;

            //  salvar endereço
            await connection.query(
                `INSERT INTO enderecos (id_cliente, cep, logradouro, cidade, estado)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    idCliente,
                    cliente.cep,
                    cliente.logradouro,
                    cliente.cidade,
                    cliente.uf
                ]
            );

            //  salvar telefones
            for (let telefone of cliente.telefones) {
                await connection.query(
                    "INSERT INTO telefones (id_cliente, numero) VALUES (?, ?)",
                    [idCliente, telefone.numero]
                );
            }

            await connection.commit();

            return idCliente;

        } catch (error) {
            await connection.rollback();
            console.error(error);
            throw new Error("Erro ao criar cliente completo");
        } finally {
            connection.release();
        }
    },

    async listar() {
        const [rows] = await db.query("SELECT * FROM clientes");
        return rows;
    }

};

export default clienteRepository;