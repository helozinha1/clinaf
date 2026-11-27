const perfilModel = require('../models/perfilModel');

const obterPerfil = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const perfil = await perfilModel.buscarPorIdUsuario(idUsuario);

    if (!perfil) {
      return resposta.status(404).json({
        success: false,
        message: 'Perfil não encontrado.',
        data: null,
        error: null,
      });
    }

    return resposta.status(200).json({
      success: true,
      message: 'Perfil encontrado.',
      data: perfil,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const atualizarPerfil = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;

    const { user_id, id, created_at, ...dadosAtualizacao } = requisicao.body;

    if (Object.keys(dadosAtualizacao).length === 0) {
      return resposta.status(400).json({
        success: false,
        message: 'Nenhum campo fornecido para atualização.',
        data: null,
        error: null,
      });
    }

    const perfil = await perfilModel.atualizar(idUsuario, dadosAtualizacao);

    return resposta.status(200).json({
      success: true,
      message: 'Perfil atualizado com sucesso.',
      data: perfil,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

module.exports = {
  obterPerfil,
  atualizarPerfil,
};
