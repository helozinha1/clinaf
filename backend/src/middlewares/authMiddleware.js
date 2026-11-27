const clienteSupabase = require('../config/supabase');

const intermediarioAutenticacao = async (requisicao, resposta, proximo) => {
  try {
    const cabecalhoAutorizacao = requisicao.headers['authorization'];

    if (!cabecalhoAutorizacao || !cabecalhoAutorizacao.startsWith('Bearer ')) {
      return resposta.status(401).json({
        success: false,
        message: 'Token de autenticação não fornecido.',
        data: null,
        error: null,
      });
    }

    const token = cabecalhoAutorizacao.split(' ')[1];

    const { data: dados, error: erro } = await clienteSupabase.auth.getUser(token);

    if (erro || !dados || !dados.user) {
      return resposta.status(401).json({
        success: false,
        message: 'Token inválido ou expirado.',
        data: null,
        error: erro ? erro.message : null,
      });
    }

    const usuario = {
      id: dados.user.id,
      email: dados.user.email,
    };

    requisicao.usuario = usuario;
    requisicao.user = usuario;

    proximo();
  } catch (erroExcecao) {
    return resposta.status(401).json({
      success: false,
      message: 'Erro ao validar token.',
      data: null,
      error: erroExcecao.message,
    });
  }
};

module.exports = intermediarioAutenticacao;
