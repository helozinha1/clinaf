const express = require('express');
const roteador = express.Router();
const consultaController = require('../controllers/consultaController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.get('/', intermediarioAutenticacao, consultaController.listarConsultas);
roteador.get('/:id', intermediarioAutenticacao, consultaController.buscarConsultaPorId);
roteador.post('/', intermediarioAutenticacao, consultaController.criarConsulta);
roteador.put('/:id', intermediarioAutenticacao, consultaController.atualizarConsulta);
roteador.delete('/:id', intermediarioAutenticacao, consultaController.excluirConsulta);

module.exports = roteador;
