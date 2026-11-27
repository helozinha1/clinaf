const medicamentoModel = require('../models/medicamentoModel');

const listarMedicamentos = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const filtros = {};

    if (requisicao.query.ativo !== undefined) {
      filtros.ativo = requisicao.query.ativo === 'true';
    }

    const medicamentos = await medicamentoModel.buscarTodosPorUsuario(idUsuario, filtros);

    return resposta.status(200).json({
      success: true,
      message: 'Medicamentos listados com sucesso.',
      data: medicamentos,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const obterDosesHoje = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const doses = await medicamentoModel.obterDosesHoje(idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Doses de hoje listadas com sucesso.',
      data: doses,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const buscarMedicamentoPorId = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    const medicamento = await medicamentoModel.buscarPorId(id, idUsuario);

    if (!medicamento) {
      return resposta.status(404).json({
        success: false,
        message: 'Medicamento não encontrado.',
        data: null,
        error: null,
      });
    }

    return resposta.status(200).json({
      success: true,
      message: 'Medicamento encontrado.',
      data: medicamento,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const criarMedicamento = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { nome, dosagem, unidade, estoque_atual, estoque_minimo, horarios, instrucoes } = requisicao.body;

    if (!nome) {
      return resposta.status(400).json({
        success: false,
        message: 'O campo nome é obrigatório.',
        data: null,
        error: null,
      });
    }

    const medicamento = await medicamentoModel.criar(idUsuario, {
      nome,
      dosagem,
      unidade,
      estoque_atual,
      estoque_minimo,
      horarios,
      instrucoes,
    });

    return resposta.status(201).json({
      success: true,
      message: 'Medicamento criado com sucesso.',
      data: medicamento,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const atualizarMedicamento = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;
    const { user_id, created_at, ...dadosAtualizacao } = requisicao.body;

    const existente = await medicamentoModel.buscarPorId(id, idUsuario);
    if (!existente) {
      return resposta.status(404).json({
        success: false,
        message: 'Medicamento não encontrado.',
        data: null,
        error: null,
      });
    }

    const medicamento = await medicamentoModel.atualizar(id, idUsuario, dadosAtualizacao);

    return resposta.status(200).json({
      success: true,
      message: 'Medicamento atualizado com sucesso.',
      data: medicamento,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const excluirMedicamento = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    const existente = await medicamentoModel.buscarPorId(id, idUsuario);
    if (!existente) {
      return resposta.status(404).json({
        success: false,
        message: 'Medicamento não encontrado.',
        data: null,
        error: null,
      });
    }

    await medicamentoModel.remover(id, idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Medicamento removido com sucesso.',
      data: null,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const confirmarDose = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;
    const { data_hora_tomada } = requisicao.body;

    const resultado = await medicamentoModel.confirmarDose(id, idUsuario, data_hora_tomada || null);

    return resposta.status(200).json({
      success: true,
      message: 'Dose confirmada com sucesso.',
      data: resultado,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

module.exports = {
  listarMedicamentos,
  obterDosesHoje,
  buscarMedicamentoPorId,
  criarMedicamento,
  atualizarMedicamento,
  excluirMedicamento,
  confirmarDose,
};
