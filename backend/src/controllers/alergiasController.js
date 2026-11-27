const alergiasModel = require('../models/alergiasModel');

const listarAlergias = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const alergias = await alergiasModel.buscarTodasAlergiasPorUsuario(idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Alergias listadas com sucesso.',
      data: alergias,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const criarAlergia = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { nome, severidade } = requisicao.body;

    if (!nome) {
      return resposta.status(400).json({
        success: false,
        message: 'O campo nome é obrigatório.',
        data: null,
        error: null,
      });
    }

    const alergia = await alergiasModel.criarAlergia(idUsuario, { nome, severidade });

    return resposta.status(201).json({
      success: true,
      message: 'Alergia adicionada com sucesso.',
      data: alergia,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const excluirAlergia = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    await alergiasModel.removerAlergia(id, idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Alergia removida com sucesso.',
      data: null,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const listarDoencas = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const doencas = await alergiasModel.buscarTodasDoencasPorUsuario(idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Doenças crônicas listadas com sucesso.',
      data: doencas,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const criarDoenca = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { nome, cid, em_tratamento } = requisicao.body;

    if (!nome) {
      return resposta.status(400).json({
        success: false,
        message: 'O campo nome é obrigatório.',
        data: null,
        error: null,
      });
    }

    const doenca = await alergiasModel.criarDoenca(idUsuario, { nome, cid, em_tratamento });

    return resposta.status(201).json({
      success: true,
      message: 'Doença crônica adicionada com sucesso.',
      data: doenca,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const atualizarDoenca = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;
    const { em_tratamento } = requisicao.body;

    const doenca = await alergiasModel.atualizarDoenca(id, idUsuario, { em_tratamento });

    return resposta.status(200).json({
      success: true,
      message: 'Doença crônica atualizada com sucesso.',
      data: doenca,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const excluirDoenca = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    await alergiasModel.removerDoenca(id, idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Doença crônica removida com sucesso.',
      data: null,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

module.exports = {
  listarAlergias,
  criarAlergia,
  excluirAlergia,
  listarDoencas,
  criarDoenca,
  atualizarDoenca,
  excluirDoenca,
};
