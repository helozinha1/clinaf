const caminho = require('path');
require('dotenv').config({ path: caminho.resolve(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const rotas = require('./routes/index');
const manipuladorErros = require('./middlewares/errorHandler');

const aplicativo = express();

aplicativo.use(cors({ origin: '*' }));
aplicativo.use(express.json());
aplicativo.use(express.urlencoded({ extended: true }));

aplicativo.get('/', (requisicao, resposta) => {
  return resposta.json({
    sucesso: true,
    mensagem: 'API ClinAF — Saúde & Cuidado no ar!',
    versao: '1.0.0',
    endpoints: {
      saude: '/health',
      autenticacao: '/api/auth',
      perfil: '/api/perfil',
      medicamentos: '/api/medicamentos',
      documentos: '/api/documentos',
      consultas: '/api/consultas',
      alergias: '/api/alergias',
      doencas: '/api/doencas',
      anvisa: '/api/anvisa/medicamentos?q=dipirona',
    },
  });
});

aplicativo.get('/health', (requisicao, resposta) => {
  return resposta.json({ status: 'ok', servico: 'ClinAF API' });
});

aplicativo.use('/api', rotas);

aplicativo.use(manipuladorErros);

module.exports = aplicativo;
