const express = require('express');
const roteador = express.Router();
const perfilController = require('../controllers/perfilController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.get('/', intermediarioAutenticacao, perfilController.obterPerfil);
roteador.put('/', intermediarioAutenticacao, perfilController.atualizarPerfil);

module.exports = roteador;
