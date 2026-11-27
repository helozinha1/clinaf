const manipuladorErros = (erro, requisicao, resposta, proximo) => {
  console.error('[ClinAF Erro]', erro);

  const codigoStatus = erro.status || erro.statusCode || 500;

  resposta.status(codigoStatus).json({
    success: false,
    message: erro.message || 'Erro interno do servidor.',
    data: null,
    error: erro.toString(),
  });
};

module.exports = manipuladorErros;
