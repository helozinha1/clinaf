const modeloAnvisa = require('../models/anvisaModel');

const controladorAnvisa = {
  async buscarMedicamentos(requisicao, resposta, proximo) {
    try {
      const termo = requisicao.query.q || requisicao.query.termo || requisicao.query.nome || '';
      const limite = parseInt(requisicao.query.limite, 10) || 20;

      const { resultados, fonte, total } = await modeloAnvisa.buscar(termo, limite);

      return resposta.status(200).json({
        success: true,
        termo_pesquisado: termo,
        total_encontrados: total,
        limite,
        fonte,
        data: resultados,
        message:
          total > 0
            ? `${total} medicamento(s) localizado(s) na base da ANVISA.`
            : 'Nenhum medicamento encontrado para o termo pesquisado na ANVISA.',
      });
    } catch (erroExcecao) {
      proximo(erroExcecao);
    }
  },

  async buscarPorRegistro(requisicao, resposta, proximo) {
    try {
      const { registro } = requisicao.params;

      if (!registro) {
        return resposta.status(400).json({
          success: false,
          data: null,
          message: 'Número de registro da ANVISA não informado.',
        });
      }

      const medicamento = await modeloAnvisa.buscarPorRegistro(registro);

      if (!medicamento) {
        return resposta.status(404).json({
          success: false,
          data: null,
          message: `Medicamento com registro "${registro}" não localizado na base da ANVISA.`,
        });
      }

      return resposta.status(200).json({
        success: true,
        data: medicamento,
        message: 'Medicamento localizado com sucesso.',
      });
    } catch (erroExcecao) {
      proximo(erroExcecao);
    }
  },

  async listarClasses(requisicao, resposta, proximo) {
    try {
      const classes = await modeloAnvisa.listarClasses();

      return resposta.status(200).json({
        success: true,
        total: classes.length,
        data: classes,
        message: 'Classes terapêuticas da ANVISA listadas com sucesso.',
      });
    } catch (erroExcecao) {
      proximo(erroExcecao);
    }
  },
};

module.exports = controladorAnvisa;
