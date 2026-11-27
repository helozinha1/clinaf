const urlBaseAnvisa = process.env.ANVISA_API_URL || 'https://consultas.anvisa.gov.br/api/consulta/medicamento/produtos';
const urlBularioAnvisa = 'https://consultas.anvisa.gov.br/api/consulta/bulario';
const tokenAnvisa = process.env.ANVISA_TOKEN;

function formatarMedicamentoAnvisa(item) {
  return {
    id: item.idProduto || item.id || item.numProcesso,
    nome_comercial: item.nomeProduto || item.nomeComercial || item.nome || 'Não informado',
    principio_ativo: item.principioAtivo || item.substancia || item.descricaoSubstancia || 'Não informado',
    apresentacao: item.apresentacao || item.apresentacaoFormatada || '',
    dosagem: item.concentracao || item.dosagem || '',
    forma_farmaceutica: item.formaFarmaceutica || 'Comprimido',
    unidade: 'comprimido',
    registro_anvisa: item.numeroRegistroGestao || item.numeroRegistroFormatado || item.numeroRegistro || item.numProcesso || '',
    laboratorio: item.razaoSocial || item.empresa || item.nomeFabricante || 'Não informado',
    classe_terapeutica: item.classeTerapeutica || item.categoriaRegulatoria || 'Não informada',
    tarja: item.tipoReceita || item.tarja || 'Sem tarja',
  };
}

function obterCabecalhos() {
  const cabecalhos = {
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'pt-BR,pt;q=0.9',
    'Origin': 'https://consultas.anvisa.gov.br',
    'Referer': 'https://consultas.anvisa.gov.br/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  };

  if (tokenAnvisa) {
    cabecalhos['Authorization'] = `Bearer ${tokenAnvisa}`;
  } else {
    cabecalhos['Authorization'] = 'Guest';
  }

  return cabecalhos;
}

const modeloAnvisa = {
  async buscar(termo = '', limite = 20) {
    if (!termo || termo.trim().length === 0) {
      return {
        fonte: 'API da ANVISA',
        total: 0,
        resultados: [],
      };
    }

    const termoCodificado = encodeURIComponent(termo.trim());

    if (tokenAnvisa && process.env.ANVISA_API_URL) {
      const respostaGateway = await fetch(`${process.env.ANVISA_API_URL}/api/v1/medicamento`, {
        method: 'POST',
        headers: {
          ...obterCabecalhos(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filter: { nomeComercial: termo },
          page: 1,
          count: limite,
        }),
      });

      if (!respostaGateway.ok) {
        throw new Error(`Erro na API Gateway da Anvisa: ${respostaGateway.status} ${respostaGateway.statusText}`);
      }

      const dadosJson = await respostaGateway.json();
      const itens = dadosJson.content || dadosJson.data || dadosJson || [];
      const resultados = (Array.isArray(itens) ? itens : []).map(formatarMedicamentoAnvisa);

      return {
        fonte: 'API Gateway Oficial ANVISA',
        total: resultados.length,
        resultados: resultados.slice(0, limite),
      };
    }

    const urlConsulta = `${urlBaseAnvisa}?count=${limite}&filter%5BnomeProduto%5D=${termoCodificado}&page=1`;

    const resposta = await fetch(urlConsulta, {
      method: 'GET',
      headers: obterCabecalhos(),
    });

    if (resposta.status === 403 || resposta.status === 401) {
      const respostaBulario = await fetch(
        `${urlBularioAnvisa}?count=${limite}&filter%5BnomeProduto%5D=${termoCodificado}&page=1`,
        {
          method: 'GET',
          headers: obterCabecalhos(),
        }
      );

      if (respostaBulario.ok) {
        const dadosBulario = await respostaBulario.json();
        const itensBulario = dadosBulario.content || dadosBulario.data || [];
        const resultadosBulario = itensBulario.map(formatarMedicamentoAnvisa);

        return {
          fonte: 'API Bulário ANVISA',
          total: resultadosBulario.length,
          resultados: resultadosBulario.slice(0, limite),
        };
      }

      throw new Error(
        `A API pública da ANVISA respondeu com status ${resposta.status}. Para ambiente de produção corporativo, configure ANVISA_TOKEN no .env conforme o Portal de APIs Anvisa/Gov.br.`
      );
    }

    if (!resposta.ok) {
      throw new Error(`Erro ao consultar API da ANVISA: ${resposta.status} ${resposta.statusText}`);
    }

    const dados = await resposta.json();
    const listaProdutos = dados.content || dados.data || [];
    const formatados = listaProdutos.map(formatarMedicamentoAnvisa);

    return {
      fonte: 'API da ANVISA',
      total: formatados.length,
      resultados: formatados.slice(0, limite),
    };
  },

  async buscarPorRegistro(registro) {
    if (!registro) return null;

    const registroLimpo = encodeURIComponent(registro.replace(/\D/g, ''));
    const url = `${urlBaseAnvisa}?count=1&filter%5BnumeroRegistro%5D=${registroLimpo}&page=1`;

    const resposta = await fetch(url, {
      method: 'GET',
      headers: obterCabecalhos(),
    });

    if (!resposta.ok) {
      throw new Error(`Erro na consulta por registro na API ANVISA: ${resposta.status}`);
    }

    const dados = await resposta.json();
    const itens = dados.content || dados.data || [];
    if (!itens || itens.length === 0) return null;

    return formatarMedicamentoAnvisa(itens[0]);
  },

  async listarClasses() {
    const url = 'https://consultas.anvisa.gov.br/api/consulta/medicamento/classesTerapeuticas';

    try {
      const resposta = await fetch(url, {
        method: 'GET',
        headers: obterCabecalhos(),
      });

      if (resposta.ok) {
        const dados = await resposta.json();
        return Array.isArray(dados) ? dados : [];
      }
    } catch (e) {
    }

    return [
      'Analgésico e Antipirético',
      'Anti-inflamatório Não Esteroidal',
      'Anti-hipertensivo',
      'Antidiabético Oral',
      'Antibiótico',
      'Antidepressivo e Ansiolítico',
      'Antiulceroso e Protetor Gástrico',
      'Hipolipemiante (Estatina)',
      'Hormônio Tireoidiano',
      'Antialérgico e Anti-histamínico',
    ];
  },
};

module.exports = modeloAnvisa;
