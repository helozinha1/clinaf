const express = require('express');
const roteador = express.Router();
const medicamentoController = require('../controllers/medicamentoController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.get('/doses-hoje', intermediarioAutenticacao, medicamentoController.obterDosesHoje);

roteador.get('/', intermediarioAutenticacao, medicamentoController.listarMedicamentos);
roteador.get('/:id', intermediarioAutenticacao, medicamentoController.buscarMedicamentoPorId);
roteador.post('/', intermediarioAutenticacao, medicamentoController.criarMedicamento);
roteador.put('/:id', intermediarioAutenticacao, medicamentoController.atualizarMedicamento);
roteador.delete('/:id', intermediarioAutenticacao, medicamentoController.excluirMedicamento);
roteador.patch('/:id/confirmar-dose', intermediarioAutenticacao, medicamentoController.confirmarDose);

module.exports = roteador;
