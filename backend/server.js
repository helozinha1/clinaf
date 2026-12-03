const caminho = require('path');
require('dotenv').config({ path: caminho.resolve(__dirname, '.env') });
const aplicativo = require('./src/app');

const porta = process.env.PORT || 3000;
aplicativo.listen(porta, '0.0.0.0', () => {
  console.log(`🏥 ClinAF API rodando na porta ${porta}`);
});
