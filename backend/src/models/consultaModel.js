const clienteSupabase = require('../config/supabase');

const TABELA = 'consultas';

const buscarTodosPorUsuario = async (idUsuario, status = null) => {
  let consulta = clienteSupabase
    .from(TABELA)
    .select('*')
    .eq('user_id', idUsuario)
    .order('data_hora', { ascending: false });

  if (status) {
    consulta = consulta.eq('status', status);
  }

  const { data: dados, error: erro } = await consulta;
  if (erro) throw erro;
  return dados;
};

const buscarPorId = async (id, idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .select('*')
    .eq('id', id)
    .eq('user_id', idUsuario)
    .single();

  if (erro && erro.code !== 'PGRST116') throw erro;
  return dados;
};

const criar = async (idUsuario, dadosConsulta) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .insert([{ ...dadosConsulta, user_id: idUsuario }])
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const atualizar = async (id, idUsuario, dadosConsulta) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .update({ ...dadosConsulta, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', idUsuario)
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const remover = async (id, idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .delete()
    .eq('id', id)
    .eq('user_id', idUsuario)
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

module.exports = {
  buscarTodosPorUsuario,
  buscarPorId,
  criar,
  atualizar,
  remover,
};
