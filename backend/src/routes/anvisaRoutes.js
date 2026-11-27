const express = require('express');
const roteador = express.Router();
const controladorAnvisa = require('../controllers/anvisaController');

roteador.get('/medicamentos', controladorAnvisa.buscarMedicamentos);
roteador.get('/medicamentos/registro/:registro', controladorAnvisa.buscarPorRegistro);
roteador.get('/classes', controladorAnvisa.listarClasses);

module.exports = roteador;
