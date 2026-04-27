import Clientes from "../models/cliente.js";
import { Endereco } from "../models/endereco.js";
import { Telefone } from "../models/telefone.js";
import clienteRepository from "../repositories/clienteRepository.js";
import { limparNumero } from "../utils/limparNumeros.js";
import { validarCPF } from "../utils/ValidarCpf.js";

const clienteController = {

     criar: async (req, res) => {
        try {
            const { nome, cpf, telefone, cep, numero, complemento } = req.body;

           
            if (!nome || !cpf || !telefone || !telefone.numero || !cep || !numero) {
                return res.status(400).json({
                    message: "Dados obrigatórios não enviados"
                });
            }

            const cpfLimpo = limparNumero(cpf);
            const telefoneLimpo = limparNumero(telefone.numero);
            const cepLimpo = limparNumero(cep);

            if (!validarCPF(cpfLimpo)) {
                return res.status(400).json({
                    message: "CPF inválido"
                });
            }

            const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
            const enderecoApi = await response.json();

            if (enderecoApi.erro) {
                return res.status(400).json({
                    message: "CEP inválido"
                });
            }

            const cliente = Clientes.criar({
                nome,
                cpf: cpfLimpo
            });

           
            const endereco = Endereco.criar({
                cep: cepLimpo,
                logradouro: enderecoApi.logradouro,
                numero,
                complemento,
                bairro: enderecoApi.bairro,
                cidade: enderecoApi.localidade,
                uf: enderecoApi.uf
            });

            const result = await clienteRepository.criar(
                cliente,
                { numero: telefoneLimpo },
                {
                    cep: cepLimpo,
                    logradouro: enderecoApi.logradouro,
                    numero,
                    complemento,
                    bairro: enderecoApi.bairro,
                    cidade: enderecoApi.localidade,
                    uf: enderecoApi.uf
                }
            );

            return res.status(201).json({
                message: "Cliente criado com sucesso",
                result
            });

        } catch (error) {
            return res.status(500).json({
                message: "Ocorreu um erro no servidor",
                errorMessage: error.message
            });
        }
    },

    atualizar: async (req, res) => {
        try {
            const id = Number(req.params.id);
            const { nome, cpf } = req.body;

            if (!id) {
                return res.status(400).json({
                    message: "ID inválido"
                });
            }

            const cpfLimpo = limparNumero(cpf);

            if (!validarCPF(cpfLimpo)) {
                return res.status(400).json({
                    message: "CPF inválido"
                });
            }

            const cliente = Clientes.editar({
                id,
                nome,
                cpf: cpfLimpo
            });

            const result = await clienteRepository.editar(cliente);

            return res.status(200).json({
                message: "Cliente atualizado com sucesso",
                result
            });

        } catch (error) {
            return res.status(500).json({
                message: "Ocorreu um erro no servidor",
                errorMessage: error.message
            });
        }
    },

    deletar: async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!id) {
                return res.status(400).json({
                    message: "ID inválido"
                });
            }

            const result = await clienteRepository.deletar(id);

            return res.status(200).json({
                message: "Cliente deletado com sucesso",
                result
            });

        } catch (error) {
            return res.status(500).json({
                message: "Ocorreu um erro no servidor",
                errorMessage: error.message
            });
        }
    },

    selecionar: async (req, res) => {
        try {
            const result = await clienteRepository.selecionar();

            return res.status(200).json({
                message: "Clientes listados com sucesso",
                result
            });

        } catch (error) {
            return res.status(500).json({
                message: "Ocorreu um erro no servidor",
                errorMessage: error.message
            });
        }
    }
};

export default clienteController;