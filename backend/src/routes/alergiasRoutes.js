const express = require('express');
const roteador = express.Router();
const alergiasController = require('../controllers/alergiasController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.get('/', intermediarioAutenticacao, alergiasController.listarAlergias);
roteador.post('/', intermediarioAutenticacao, alergiasController.criarAlergia);
roteador.delete('/:id', intermediarioAutenticacao, alergiasController.excluirAlergia);

module.exports = roteador;
