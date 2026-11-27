const express = require('express');
const roteador = express.Router();
const alergiasController = require('../controllers/alergiasController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.get('/', intermediarioAutenticacao, alergiasController.listarDoencas);
roteador.post('/', intermediarioAutenticacao, alergiasController.criarDoenca);
roteador.put('/:id', intermediarioAutenticacao, alergiasController.atualizarDoenca);
roteador.delete('/:id', intermediarioAutenticacao, alergiasController.excluirDoenca);

module.exports = roteador;
