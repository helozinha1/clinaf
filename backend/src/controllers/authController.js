const { createClient } = require('@supabase/supabase-js');
const perfilModel = require('../models/perfilModel');
const clienteSupabase = require('../config/supabase');

const obterClienteAnonimo = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

const registrar = async (requisicao, resposta, proximo) => {
  try {
    const {
      nome, email, cpf, telefone, senha, cep,
      logradouro, numero, complemento, bairro, cidade, estado,
    } = requisicao.body;

    if (!nome || !email || !cpf || !senha) {
      return resposta.status(400).json({
        success: false,
        message: 'Campos obrigatórios: nome, email, cpf, senha.',
        data: null,
        error: null,
      });
    }

    const { data: dadosAuth, error: erroAuth } = await clienteSupabase.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
      user_metadata: { nome },
    });

    if (erroAuth) {
      const msgLower = String(erroAuth.message || '').toLowerCase();
      const mensagemAmigavel =
        msgLower.includes('already') || msgLower.includes('registered')
          ? 'Já existe uma conta cadastrada com este e-mail.'
          : erroAuth.message;

      return resposta.status(400).json({
        success: false,
        message: mensagemAmigavel,
        data: null,
        error: erroAuth.message,
      });
    }

    const idUsuario = dadosAuth.user.id;

    const dadosPerfil = {
      user_id: idUsuario,
      nome,
      email,
      cpf,
      telefone: telefone || null,
      cep: cep || null,
      logradouro: logradouro || null,
      numero: numero || null,
      complemento: complemento || null,
      bairro: bairro || null,
      cidade: cidade || null,
      estado: estado ? String(estado).trim().slice(0, 2).toUpperCase() : null,
    };

    let perfil;
    try {
      perfil = await perfilModel.criar(dadosPerfil);
    } catch (erroPerfil) {
      await clienteSupabase.auth.admin.deleteUser(idUsuario).catch(() => {});
      const ehDuplicado =
        erroPerfil?.code === '23505' ||
        String(erroPerfil?.message || '').toLowerCase().includes('duplicate');
      return resposta.status(400).json({
        success: false,
        message: ehDuplicado
          ? 'Já existe uma conta cadastrada com este CPF.'
          : erroPerfil?.message || 'Erro ao salvar perfil do paciente.',
        data: null,
        error: erroPerfil?.message || String(erroPerfil),
      });
    }

    const clienteAnonimo = obterClienteAnonimo();
    const { data: dadosSessao, error: erroLogin } = await clienteAnonimo.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (erroLogin) {
      return resposta.status(201).json({
        success: true,
        message: 'Usuário criado com sucesso. Faça login para obter o token.',
        data: { user: dadosAuth.user, perfil, session: null },
        error: null,
      });
    }

    return resposta.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso.',
      data: {
        user: dadosSessao.user,
        session: dadosSessao.session,
        access_token: dadosSessao.session?.access_token,
        perfil,
      },
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const entrar = async (requisicao, resposta, proximo) => {
  try {
    const { email, senha } = requisicao.body;

    if (!email || !senha) {
      return resposta.status(400).json({
        success: false,
        message: 'Email e senha são obrigatórios.',
        data: null,
        error: null,
      });
    }

    const clienteAnonimo = obterClienteAnonimo();
    const { data: dados, error: erro } = await clienteAnonimo.auth.signInWithPassword({ email, password: senha });

    if (erro) {
      return resposta.status(401).json({
        success: false,
        message: 'E-mail ou senha inválidos.',
        data: null,
        error: erro.message,
      });
    }

    let perfil = null;
    try {
      perfil = await perfilModel.buscarPorIdUsuario(dados.user.id);
    } catch {
      perfil = null;
    }

    return resposta.status(200).json({
      success: true,
      message: 'Login realizado com sucesso.',
      data: {
        user: dados.user,
        session: dados.session,
        access_token: dados.session?.access_token,
        perfil,
      },
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const sair = async (requisicao, resposta, proximo) => {
  try {
    const cabecalhoAutorizacao = requisicao.headers['authorization'];
    const token = cabecalhoAutorizacao && cabecalhoAutorizacao.split(' ')[1];

    if (token) {
      const clienteAnonimo = obterClienteAnonimo();
      await clienteAnonimo.auth.admin?.signOut(token).catch(() => {});
    }

    return resposta.status(200).json({
      success: true,
      message: 'Logout realizado com sucesso.',
      data: null,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const obterUsuarioAtual = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const perfil = await perfilModel.buscarPorIdUsuario(idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Dados do usuário autenticado.',
      data: {
        user: requisicao.usuario,
        perfil,
      },
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

module.exports = {
  registrar,
  entrar,
  sair,
  obterUsuarioAtual,
};
