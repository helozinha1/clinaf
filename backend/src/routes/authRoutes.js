const express = require('express');
const roteador = express.Router();
const authController = require('../controllers/authController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.post('/register', authController.registrar);
roteador.post('/login', authController.entrar);
roteador.post('/logout', intermediarioAutenticacao, authController.sair);
roteador.get('/me', intermediarioAutenticacao, authController.obterUsuarioAtual);

module.exports = roteador;
