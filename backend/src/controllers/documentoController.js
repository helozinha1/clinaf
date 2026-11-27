const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const documentoModel = require('../models/documentoModel');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const listarDocumentos = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { tipo } = requisicao.query;

    const documentos = await documentoModel.buscarTodosPorUsuario(idUsuario, tipo || null);

    return resposta.status(200).json({
      success: true,
      message: 'Documentos listados com sucesso.',
      data: documentos,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const buscarDocumentoPorId = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    const documento = await documentoModel.buscarPorId(id, idUsuario);

    if (!documento) {
      return resposta.status(404).json({
        success: false,
        message: 'Documento não encontrado.',
        data: null,
        error: null,
      });
    }

    return resposta.status(200).json({
      success: true,
      message: 'Documento encontrado.',
      data: documento,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const criarDocumento = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { tipo, titulo, descricao, medico, data_emissao, data_validade } = requisicao.body;

    if (!titulo) {
      return resposta.status(400).json({
        success: false,
        message: 'O campo título é obrigatório.',
        data: null,
        error: null,
      });
    }

    let arquivo_url = null;
    let arquivo_nome = null;

    if (requisicao.file) {
      const extensao = path.extname(requisicao.file.originalname);
      arquivo_nome = `${crypto.randomUUID()}${extensao}`;
      arquivo_url = await documentoModel.enviarArquivo(
        idUsuario,
        arquivo_nome,
        requisicao.file.buffer,
        requisicao.file.mimetype,
      );
    }

    const documento = await documentoModel.criar(idUsuario, {
      tipo: tipo || 'outro',
      titulo,
      descricao: descricao || null,
      medico: medico || null,
      data_emissao: data_emissao || null,
      data_validade: data_validade || null,
      arquivo_url,
      arquivo_nome,
    });

    return resposta.status(201).json({
      success: true,
      message: 'Documento criado com sucesso.',
      data: documento,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

const excluirDocumento = async (requisicao, resposta, proximo) => {
  try {
    const idUsuario = requisicao.usuario.id;
    const { id } = requisicao.params;

    await documentoModel.remover(id, idUsuario);

    return resposta.status(200).json({
      success: true,
      message: 'Documento removido com sucesso.',
      data: null,
      error: null,
    });
  } catch (erroExcecao) {
    proximo(erroExcecao);
  }
};

module.exports = {
  upload,
  listarDocumentos,
  buscarDocumentoPorId,
  criarDocumento,
  excluirDocumento,
};
