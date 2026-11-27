const clienteSupabase = require('../config/supabase');

const TABELA_ALERGIAS = 'alergias';
const TABELA_DOENCAS = 'doencas_cronicas';

const buscarTodasAlergiasPorUsuario = async (idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_ALERGIAS)
    .select('*')
    .eq('user_id', idUsuario)
    .order('created_at', { ascending: false });

  if (erro) throw erro;
  return dados;
};

const criarAlergia = async (idUsuario, dadosAlergia) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_ALERGIAS)
    .insert([{ ...dadosAlergia, user_id: idUsuario }])
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const removerAlergia = async (id, idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_ALERGIAS)
    .delete()
    .eq('id', id)
    .eq('user_id', idUsuario)
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const buscarTodasDoencasPorUsuario = async (idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_DOENCAS)
    .select('*')
    .eq('user_id', idUsuario)
    .order('created_at', { ascending: false });

  if (erro) throw erro;
  return dados;
};

const criarDoenca = async (idUsuario, dadosDoenca) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_DOENCAS)
    .insert([{ ...dadosDoenca, user_id: idUsuario }])
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const atualizarDoenca = async (id, idUsuario, dadosDoenca) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_DOENCAS)
    .update(dadosDoenca)
    .eq('id', id)
    .eq('user_id', idUsuario)
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const removerDoenca = async (id, idUsuario) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA_DOENCAS)
    .delete()
    .eq('id', id)
    .eq('user_id', idUsuario)
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

module.exports = {
  buscarTodasAlergiasPorUsuario,
  criarAlergia,
  removerAlergia,
  buscarTodasDoencasPorUsuario,
  criarDoenca,
  atualizarDoenca,
  removerDoenca,
};
