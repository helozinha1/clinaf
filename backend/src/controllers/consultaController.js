const consultaModel = require('../models/consultaModel');

const listarConsultas = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { status } = requisicao.query;

    const consultas = await consultaModel.buscarTodosPorUsuario(idUsuario, status || null);

    return resposta.status(200).json({
      success: true,
      message: 'Consultas listadas com sucesso.',
      data: consultas,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const buscarConsultaPorId = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    const consulta = await consultaModel.buscarPorId(id, idUsuario);

    if (!consulta) {
      return resposta.status(404).json({
        success: false,
        message: 'Consulta não encontrada.',
        data: null,
        error: null,
      });
    }

    return resposta.status(200).json({
      success: true,
      message: 'Consulta encontrada.',
      data: consulta,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const criarConsulta = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { especialidade, medico, clinica, endereco_clinica, data_hora, observacoes } = requisicao.body;

    if (!especialidade || !data_hora) {
      return resposta.status(400).json({
        success: false,
        message: 'Os campos especialidade e data_hora são obrigatórios.',
        data: null,
        error: null,
      });
    }

    const consulta = await consultaModel.criar(idUsuario, {
      especialidade,
      medico: medico || null,
      clinica: clinica || null,
      endereco_clinica: endereco_clinica || null,
      data_hora,
      observacoes: observacoes || null,
    });

    return resposta.status(201).json({
      success: true,
      message: 'Consulta criada com sucesso.',
      data: consulta,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const atualizarConsulta = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;
    const { user_id, created_at, ...dadosAtualizacao } = requisicao.body;

    const existente = await consultaModel.buscarPorId(id, idUsuario);
    if (!existente) {
      return resposta.status(404).json({
        success: false,
        message: 'Consulta não encontrada.',
        data: null,
        error: null,
      });
    }

    const consulta = await consultaModel.atualizar(id, idUsuario, dadosAtualizacao);

    return resposta.status(200).json({
      success: true,
      message: 'Consulta atualizada com sucesso.',
      data: consulta,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const excluirConsulta = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    const existente = await consultaModel.buscarPorId(id, idUsuario);
    if (!existente) {
      return resposta.status(404).json({
        success: false,
        message: 'Consulta não encontrada.',
        data: null,
        error: null,
      });
    }

    await consultaModel.remover(id, idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Consulta removida com sucesso.',
      data: null,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

module.exports = {
  listarConsultas,
  buscarConsultaPorId,
  criarConsulta,
  atualizarConsulta,
  excluirConsulta,
};
