const clienteSupabase = require('../config/supabase');

const TABELA = 'medicamentos';
const TABELA_DOSES = 'doses_registro';

const buscarTodosPorUsuario = async (idUsuario, filtros = {}) => {
  let consulta = clienteSupabase
    .from(TABELA)
    .select('*')
    .eq('user_id', idUsuario)
    .order('created_at', { ascending: false });

  if (filtros.ativo !== undefined) {
    consulta = consulta.eq('ativo', filtros.ativo);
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

const criar = async (idUsuario, dadosMedicamento) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .insert([{ ...dadosMedicamento, user_id: idUsuario }])
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const atualizar = async (id, idUsuario, dadosMedicamento) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .update({ ...dadosMedicamento, updated_at: new Date().toISOString() })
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

const confirmarDose = async (idMedicamento, idUsuario, dataHora = null) => {
  const medicamento = await buscarPorId(idMedicamento, idUsuario);
  if (!medicamento) {
    const erro = new Error('Medicamento não encontrado.');
    erro.status = 404;
    throw erro;
  }

  const novoEstoque = Math.max(0, medicamento.estoque_atual - 1);

  const { error: erroAtualizacao } = await clienteSupabase
    .from(TABELA)
    .update({ estoque_atual: novoEstoque, updated_at: new Date().toISOString() })
    .eq('id', idMedicamento)
    .eq('user_id', idUsuario);

  if (erroAtualizacao) throw erroAtualizacao;

  const cargaDose = {
    medicamento_id: idMedicamento,
    user_id: idUsuario,
    confirmado: true,
  };

  if (dataHora) {
    cargaDose.data_hora_tomada = dataHora;
  }

  const { data: dose, error: erroDose } = await clienteSupabase
    .from(TABELA_DOSES)
    .insert([cargaDose])
    .select()
    .single();

  if (erroDose) throw erroDose;

  return { medicamento: { ...medicamento, estoque_atual: novoEstoque }, dose };
};

const obterDosesHoje = async (idUsuario) => {
  const { data: medicamentos, error: erroMedicamento } = await clienteSupabase
    .from(TABELA)
    .select('*')
    .eq('user_id', idUsuario)
    .eq('ativo', true)
    .order('nome');

  if (erroMedicamento) throw erroMedicamento;
  if (!medicamentos || medicamentos.length === 0) return [];

  const hoje = new Date();
  const inicioDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString();
  const fimDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1).toISOString();

  const { data: doses, error: erroDoses } = await clienteSupabase
    .from(TABELA_DOSES)
    .select('*')
    .eq('user_id', idUsuario)
    .gte('data_hora_tomada', inicioDia)
    .lt('data_hora_tomada', fimDia);

  if (erroDoses) throw erroDoses;

  const mapaDosesHoje = {};
  (doses || []).forEach((itemDose) => {
    mapaDosesHoje[itemDose.medicamento_id] = (mapaDosesHoje[itemDose.medicamento_id] || 0) + 1;
  });

  return medicamentos.map((med) => ({
    ...med,
    doses_tomadas_hoje: mapaDosesHoje[med.id] || 0,
    doses_previstas_hoje: (med.horarios || []).length,
    estoque_baixo: med.estoque_atual <= med.estoque_minimo,
  }));
};

module.exports = {
  buscarTodosPorUsuario,
  buscarPorId,
  criar,
  atualizar,
  remover,
  confirmarDose,
  obterDosesHoje,
};
