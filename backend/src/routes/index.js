const express = require('express');
const roteador = express.Router();

const rotasAuth = require('./authRoutes');
const rotasPerfil = require('./perfilRoutes');
const rotasMedicamento = require('./medicamentoRoutes');
const rotasDocumento = require('./documentoRoutes');
const rotasConsulta = require('./consultaRoutes');
const rotasAlergias = require('./alergiasRoutes');
const rotasDoencas = require('./doencasRoutes');
const rotasAnvisa = require('./anvisaRoutes');

roteador.use('/auth', rotasAuth);
roteador.use('/perfil', rotasPerfil);
roteador.use('/medicamentos', rotasMedicamento);
roteador.use('/documentos', rotasDocumento);
roteador.use('/consultas', rotasConsulta);
roteador.use('/alergias', rotasAlergias);
roteador.use('/doencas', rotasDoencas);
roteador.use('/anvisa', rotasAnvisa);

module.exports = roteador;
