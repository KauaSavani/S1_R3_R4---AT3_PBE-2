import { Router } from "express";
import pedidoController from "../controllers/pedidoController.js";


const pedidoRoutes = Router();

pedidoRoutes.post("/", pedidoController.criar);
pedidoRoutes.get("/", pedidoController.selecionar);
pedidoRoutes.delete("/:id", pedidoController.deletar);
pedidoRoutes.put("/:id/status", pedidoController.atualizar);

pedidoRoutes.post("/:id/itens", pedidoController.adicionarItem);

export default pedidoRoutes;