const clienteSupabase = require('../config/supabase');

const TABELA = 'pacientes_perfil';

const buscarPorIdUsuario = async (idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .select('*')
    .eq('user_id', idUsuario)
    .single();

  if (erro && erro.code !== 'PGRST116') throw erro;
  return dados;
};

const criar = async (dadosPerfil) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .insert([dadosPerfil])
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const atualizar = async (idUsuario, dadosPerfil) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .update({ ...dadosPerfil, updated_at: new Date().toISOString() })
    .eq('user_id', idUsuario)
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

module.exports = {
  buscarPorIdUsuario,
  criar,
  atualizar,
};
