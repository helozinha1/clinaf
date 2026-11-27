const clienteSupabase = require('../config/supabase');

const TABELA = 'documentos';
const BALDE_ARMAZENAMENTO = 'documentos';

const buscarTodosPorUsuario = async (idUsuario, tipo = null) => {
  let consulta = clienteSupabase
    .from(TABELA)
    .select('*')
    .eq('user_id', idUsuario)
    .order('created_at', { ascending: false });

  if (tipo) {
    consulta = consulta.eq('tipo', tipo);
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

const criar = async (idUsuario, dadosDocumento) => {
  const { data: dados, error: erro } = await clienteSupabase
    .from(TABELA)
    .insert([{ ...dadosDocumento, user_id: idUsuario }])
    .select()
    .single();

  if (erro) throw erro;
  return dados;
};

const remover = async (id, idUsuario) => {
  const documento = await buscarPorId(id, idUsuario);
  if (!documento) {
    const erro = new Error('Documento não encontrado.');
    erro.status = 404;
    throw erro;
  }

  if (documento.arquivo_nome) {
    const caminhoArquivo = `${idUsuario}/${documento.arquivo_nome}`;
    await clienteSupabase.storage.from(BALDE_ARMAZENAMENTO).remove([caminhoArquivo]);
  }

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

const enviarArquivo = async (idUsuario, nomeArquivo, bufferArquivo, tipoMime) => {
  const caminhoArquivo = `${idUsuario}/${nomeArquivo}`;

  const { error: erroEnvio } = await clienteSupabase.storage
    .from(BALDE_ARMAZENAMENTO)
    .upload(caminhoArquivo, bufferArquivo, {
      contentType: tipoMime,
      upsert: false,
    });

  if (erroEnvio) throw erroEnvio;

  const { data: dadosAssinados, error: erroAssinatura } = await clienteSupabase.storage
    .from(BALDE_ARMAZENAMENTO)
    .createSignedUrl(caminhoArquivo, 60 * 60 * 24 * 365);

  if (erroAssinatura) throw erroAssinatura;

  return dadosAssinados.signedUrl;
};

module.exports = {
  buscarTodosPorUsuario,
  buscarPorId,
  criar,
  remover,
  enviarArquivo,
};
