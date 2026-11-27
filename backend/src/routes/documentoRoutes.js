const express = require('express');
const roteador = express.Router();
const documentoController = require('../controllers/documentoController');
const intermediarioAutenticacao = require('../middlewares/authMiddleware');

roteador.get('/', intermediarioAutenticacao, documentoController.listarDocumentos);
roteador.get('/:id', intermediarioAutenticacao, documentoController.buscarDocumentoPorId);
roteador.post(
  '/',
  intermediarioAutenticacao,
  documentoController.upload.single('arquivo'),
  documentoController.criarDocumento,
);
roteador.delete('/:id', intermediarioAutenticacao, documentoController.excluirDocumento);

module.exports = roteador;
