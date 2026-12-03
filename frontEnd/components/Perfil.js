import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
<<<<<<< HEAD
import { api, getToken } from '../services/api';

function formatarDataBr(dataStr) {
  if (!dataStr) return '';
  const match = String(dataStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  const data = new Date(dataStr);
  if (Number.isNaN(data.getTime())) return String(dataStr);
  const d = String(data.getDate()).padStart(2, '0');
  const m = String(data.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${data.getFullYear()}`;
}

function formatarDataIso(dataBr) {
  const match = String(dataBr || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function separarContatoEmergencia(texto) {
  const limpo = String(texto || '').trim();
  if (!limpo) return { nome: null, telefone: null };
  const idx = limpo.search(/[\d(]/);
  if (idx === -1) return { nome: limpo, telefone: null };
  const nome = limpo.slice(0, idx).trim();
  const telefone = limpo.slice(idx).trim();
  return { nome: nome || null, telefone: telefone || null };
=======
import Text, { TextInput } from './AccessibleText';

const apiDoenças = 'https://clinicaltables.nlm.nih.gov/api/conditions/v3/search';
const apiAlergias =
  'https://static.openfoodfacts.org/data/taxonomies/allergens.json';
const apiTraducao = 'https://api.mymemory.translated.net/get';

const TIPOS_SANGUINEOS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
  'Não sei',
];

const cacheTraducao = {};

async function traduzirTexto(texto, de, para) {
  const limpo = (texto || '').trim();
  if (!limpo) return '';

  const chave = `${de}|${para}|${limpo.toLowerCase()}`;
  if (cacheTraducao[chave]) return cacheTraducao[chave];

  try {
    const url = `${apiTraducao}?q=${encodeURIComponent(limpo)}&langpair=${de}|${para}`;
    const res = await fetch(url);
    const json = await res.json();
    const traduzido = json?.responseData?.translatedText;

    if (
      traduzido &&
      !traduzido.toUpperCase().includes('MYMEMORY WARNING') &&
      !traduzido.toUpperCase().includes('INVALID LANGUAGE PAIR')
    ) {
      const formatado =
        traduzido.charAt(0).toUpperCase() + traduzido.slice(1);
      cacheTraducao[chave] = formatado;
      return formatado;
    }
  } catch (e) {
    // Fallback para o termo original em caso de falha de rede
  }

  return limpo;
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
}

export default function Perfil({ usuario, onSair }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

<<<<<<< HEAD
  const autenticado = Boolean(getToken());

=======
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
  const [dadosSaude, setDadosSaude] = useState({
    cns: usuario?.cns || '',
    nascimento: usuario?.nascimento || '',
    sangue: usuario?.sangue || 'Não sei',
    cpf: usuario?.cpf || '',
    rg: usuario?.rg || '',
    emergenciaNome: usuario?.emergenciaNome || '',
    emergenciaTelefone: usuario?.emergenciaTelefone || '',
    emergencia: usuario?.emergencia || '',
  });

  const nomeTitular = (usuario?.nome || '').toUpperCase();

<<<<<<< HEAD
  const [doencas, setDoencas] = useState(
    autenticado
      ? []
      : [
          'Hipertensão Arterial Controlada',
          'Colesterol Alto (Dislipidemia)',
          'Rinite Alérgica',
          'Asma Brônquica',
        ]
  );
  const [novaDoenca, setNovaDoenca] = useState('');
  const doencasRegistrosRef = useRef([]);

  const [alergias, setAlergias] = useState(
    autenticado ? [] : ['Rinite Alérgica', 'Asma Brônquica']
  );
  const [novaAlergia, setNovaAlergia] = useState('');
  const [erroAlergia, setErroAlergia] = useState('');
  const alergiasRegistrosRef = useRef([]);

  const [vacinas, setVacinas] = useState(
    autenticado
      ? []
      : [
          {
            id: 1,
            nome: 'Influenza (Gripe) Tetravalente',
            detalhe: 'Dose Anual 2026 • UBS Central Valinhos',
            data: '15/04/2026',
          },
          {
            id: 2,
            nome: 'COVID-19 Bivalente',
            detalhe: 'Reforço Anual • Posto de Saúde Vila Santana',
            data: '10/06/2026',
          },
          {
            id: 3,
            nome: 'Pneumocócica 23-Valente',
            detalhe: 'Dose Única • Centro de Especialidades',
            data: '22/08/2025',
          },
        ]
  );

  const [documentos, setDocumentos] = useState(
    autenticado
      ? []
      : [
          {
            id: 1,
            titulo: 'Cartão Nacional de Saúde (SUS)',
            numero: '704 0089 4512 9034',
            status: 'Validado',
          },
          {
            id: 2,
            titulo: 'RG — Cédula de Identidade',
            numero: '19.482.771-4 SSP/SP',
            status: 'Digitalizado',
          },
          {
            id: 3,
            titulo: 'CPF — Cadastro de Pessoa Física',
            numero: '184.592.310-08',
            status: 'Digitalizado',
          },
        ]
  );
=======
  // Doenças + API
  const [doencas, setDoencas] = useState([]);
  const [novaDoenca, setNovaDoenca] = useState('');
  const [sugestoesDoencasApi, setSugestoesDoencasApi] = useState([]);
  const [buscandoDoencas, setBuscandoDoencas] = useState(false);

  // Alergias + API
  const [alergias, setAlergias] = useState([]);
  const [novaAlergia, setNovaAlergia] = useState('');
  const [erroAlergia, setErroAlergia] = useState('');
  const [listaAlergiasApi, setListaAlergiasApi] = useState([]);
  const [carregandoAlergiasApi, setCarregandoAlergiasApi] = useState(false);

  const [vacinas, setVacinas] = useState([]);
  const [documentos, setDocumentos] = useState([]);
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e

  const [modalEditar, setModalEditar] = useState(false);
  const [formDados, setFormDados] = useState(dadosSaude);
  const [erroForm, setErroForm] = useState('');

  const [modalVacina, setModalVacina] = useState(false);
  const [vacinaNome, setVacinaNome] = useState('');
  const [vacinaDetalhe, setVacinaDetalhe] = useState('');
  const [vacinaData, setVacinaData] = useState('');

  const [modalDoc, setModalDoc] = useState(false);
  const [docTitulo, setDocTitulo] = useState('');
  const [docNumero, setDocNumero] = useState('');
  const [docArquivo, setDocArquivo] = useState(null);
  const [docEditando, setDocEditando] = useState(null);
  const inputArquivoWebRef = useRef(null);

  const [docVisualizando, setDocVisualizando] = useState(null);
  const [copiado, setCopiado] = useState(false);

<<<<<<< HEAD
  useEffect(() => {
    if (!getToken()) return;
    let ativo = true;

    async function carregarPerfilCompleto() {
      const [resPerfil, resAlergias, resDoencas, resVacinas, resDocs] =
        await Promise.allSettled([
          api.perfil.obter(),
          api.alergias.listar(),
          api.doencas.listar(),
          api.documentos.listar('vacina'),
          api.documentos.listar('outro'),
        ]);

      if (!ativo) return;

      if (resPerfil.status === 'fulfilled' && resPerfil.value) {
        const p = resPerfil.value;
        const emergencia = [
          p.contato_emergencia_nome,
          p.contato_emergencia_telefone,
        ]
          .filter(Boolean)
          .join(' ');
        setDadosSaude((atual) => ({
          ...atual,
          cns: p.numero_sus || '',
          nascimento: formatarDataBr(p.data_nascimento),
          sangue: p.tipo_sanguineo || '',
          cpf: p.cpf || '',
          emergencia,
        }));
      }

      if (resAlergias.status === 'fulfilled' && Array.isArray(resAlergias.value)) {
        alergiasRegistrosRef.current = resAlergias.value;
        setAlergias(resAlergias.value.map((a) => a.nome));
      }

      if (resDoencas.status === 'fulfilled' && Array.isArray(resDoencas.value)) {
        doencasRegistrosRef.current = resDoencas.value;
        setDoencas(resDoencas.value.map((d) => d.nome));
      }

      if (resVacinas.status === 'fulfilled' && Array.isArray(resVacinas.value)) {
        setVacinas(
          resVacinas.value.map((v) => ({
            id: v.id,
            nome: v.titulo,
            detalhe: v.descricao || 'Dose registrada',
            data: formatarDataBr(v.data_emissao || v.created_at),
          }))
        );
      }

      if (resDocs.status === 'fulfilled' && Array.isArray(resDocs.value)) {
        setDocumentos(
          resDocs.value.map((d) => ({
            id: d.id,
            titulo: d.titulo,
            numero: d.descricao || 'Anexado pelo paciente',
            status: 'Digitalizado',
          }))
        );
      }
    }

    carregarPerfilCompleto();
=======
  // Carrega taxonomia de alergias da Open Food Facts e traduz o que estiver apenas em inglês
  useEffect(() => {
    let ativo = true;

    async function carregarAlergias() {
      setCarregandoAlergiasApi(true);
      try {
        const res = await fetch(apiAlergias);
        const json = await res.json();
        if (!ativo || !json) return;

        const itens = Object.values(json);
        const traduzidos = await Promise.all(
          itens.map(async (item) => {
            const emPortugues = item?.name?.['pt-BR'] || item?.name?.pt;
            if (emPortugues) {
              return (
                emPortugues.charAt(0).toUpperCase() + emPortugues.slice(1)
              );
            }
            const emIngles = item?.name?.en || '';
            if (!emIngles) return '';
            return await traduzirTexto(emIngles, 'en', 'pt-BR');
          })
        );

        if (!ativo) return;

        const unicos = Array.from(new Set(traduzidos.filter(Boolean))).sort(
          (a, b) => a.localeCompare(b, 'pt-BR')
        );
        setListaAlergiasApi(unicos);
      } catch (e) {
        if (ativo) setListaAlergiasApi([]);
      } finally {
        if (ativo) setCarregandoAlergiasApi(false);
      }
    }

    carregarAlergias();
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
    return () => {
      ativo = false;
    };
  }, []);
<<<<<<< HEAD
=======

  // Traduz busca (pt-BR -> en), consulta Clinical Tables e traduz resultados (en -> pt-BR)
  useEffect(() => {
    const termo = novaDoenca.trim();
    if (termo.length < 2) {
      setSugestoesDoencasApi([]);
      setBuscandoDoencas(false);
      return;
    }

    let ativo = true;
    setBuscandoDoencas(true);

    const timer = setTimeout(async () => {
      try {
        const termoIngles = await traduzirTexto(termo, 'pt-BR', 'en');
        if (!ativo) return;

        const url = `${apiDoenças}?terms=${encodeURIComponent(termoIngles)}&maxList=6`;
        const res = await fetch(url);
        const json = await res.json();

        const listaIngles = Array.isArray(json?.[3])
          ? json[3]
              .map((item) => (Array.isArray(item) ? item[0] : item))
              .filter(Boolean)
          : [];

        const listaPortugues = await Promise.all(
          listaIngles.map((nomeEn) => traduzirTexto(nomeEn, 'en', 'pt-BR'))
        );

        if (ativo) {
          const unicosPt = Array.from(new Set(listaPortugues)).filter(
            (nome) =>
              nome &&
              !doencas.some((d) => d.toLowerCase() === nome.toLowerCase())
          );
          setSugestoesDoencasApi(unicosPt);
        }
      } catch (e) {
        if (ativo) setSugestoesDoencasApi([]);
      } finally {
        if (ativo) setBuscandoDoencas(false);
      }
    }, 450);

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [novaDoenca, doencas]);

  // --- MÁSCARAS E VALIDAÇÕES ---

  function formatarCns(texto) {
    const num = texto.replace(/\D/g, '').slice(0, 15);
    if (num.length <= 3) return num;
    if (num.length <= 7) return `${num.slice(0, 3)} ${num.slice(3)}`;
    if (num.length <= 11)
      return `${num.slice(0, 3)} ${num.slice(3, 7)} ${num.slice(7)}`;
    return `${num.slice(0, 3)} ${num.slice(3, 7)} ${num.slice(7, 11)} ${num.slice(11)}`;
  }
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e

  function formatarData(texto) {
    let numeros = texto.replace(/\D/g, '').slice(0, 8);

    if (numeros.length >= 2) {
      const dia = parseInt(numeros.slice(0, 2), 10);
      if (dia === 0) numeros = '01' + numeros.slice(2);
      else if (dia > 31) numeros = '31' + numeros.slice(2);
    }

    if (numeros.length >= 4) {
      const mes = parseInt(numeros.slice(2, 4), 10);
      if (mes === 0) numeros = numeros.slice(0, 2) + '01' + numeros.slice(4);
      else if (mes > 12)
        numeros = numeros.slice(0, 2) + '12' + numeros.slice(4);
    }

    if (numeros.length === 8) {
      const ano = parseInt(numeros.slice(4, 8), 10);
      if (ano < 1900) numeros = numeros.slice(0, 4) + '1900';
      else if (ano > 2026) numeros = numeros.slice(0, 4) + '2026';
    }

    if (numeros.length <= 2) return numeros;
    if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

  function formatarCpf(texto) {
    const num = texto.replace(/\D/g, '').slice(0, 11);
    if (num.length <= 3) return num;
    if (num.length <= 6) return `${num.slice(0, 3)}.${num.slice(3)}`;
    if (num.length <= 9)
      return `${num.slice(0, 3)}.${num.slice(3, 6)}.${num.slice(6)}`;
    return `${num.slice(0, 3)}.${num.slice(3, 6)}.${num.slice(6, 9)}-${num.slice(9)}`;
  }

  function formatarRg(texto) {
    const limpo = texto
      .toUpperCase()
      .replace(/[^0-9X]/g, '')
      .slice(0, 9);
    if (limpo.length <= 2) return limpo;
    if (limpo.length <= 5) return `${limpo.slice(0, 2)}.${limpo.slice(2)}`;
    if (limpo.length <= 8)
      return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5)}`;
    return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5, 8)}-${limpo.slice(8)}`;
  }

  function formatarNomePessoa(texto) {
    return texto
      .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s]/g, '')
      .replace(/\s{2,}/g, ' ')
      .slice(0, 50);
  }

  function formatarTelefone(texto) {
    const num = texto.replace(/\D/g, '').slice(0, 11);
    if (num.length === 0) return '';
    if (num.length <= 2) return `(${num}`;
    if (num.length <= 6) return `(${num.slice(0, 2)}) ${num.slice(2)}`;
    if (num.length <= 10)
      return `(${num.slice(0, 2)}) ${num.slice(2, 6)}-${num.slice(6)}`;
    return `(${num.slice(0, 2)}) ${num.slice(2, 7)}-${num.slice(7)}`;
  }

  function validarFormularioSaude() {
    const cnsDigits = (formDados.cns || '').replace(/\D/g, '');
    if (cnsDigits.length > 0 && cnsDigits.length !== 15) {
      return 'O Cartão SUS (CNS) deve ter 15 dígitos.';
    }

    if (formDados.nascimento && formDados.nascimento.length !== 10) {
      return 'Informe a data de nascimento completa (DD/MM/AAAA).';
    }

    const cpfDigits = (formDados.cpf || '').replace(/\D/g, '');
    if (cpfDigits.length > 0 && cpfDigits.length !== 11) {
      return 'O CPF deve ter 11 dígitos.';
    }

    const rgChars = (formDados.rg || '').replace(/[^0-9X]/gi, '');
    if (rgChars.length > 0 && rgChars.length < 7) {
      return 'Informe um RG válido (mínimo 7 caracteres).';
    }

    const telDigits = (formDados.emergenciaTelefone || '').replace(/\D/g, '');
    if (telDigits.length > 0 && telDigits.length < 10) {
      return 'O telefone de emergência deve ter DDD + 8 ou 9 dígitos.';
    }

    return '';
  }

  function salvarDadosSaude() {
    const erro = validarFormularioSaude();
    if (erro) {
      setErroForm(erro);
      return;
    }

    setErroForm('');
    setDadosSaude({
      ...formDados,
      emergenciaNome: (formDados.emergenciaNome || '').trim(),
      sangue: formDados.sangue || 'Não sei',
    });
    setModalEditar(false);
  }

  // --- OUTRAS FUNÇÕES ---

  function copiarCns() {
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard
    ) {
      navigator.clipboard.writeText(dadosSaude.cns);
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
    if (Platform.OS !== 'web') {
      Alert.alert('CNS Copiado', `Número ${dadosSaude.cns} copiado!`);
    }
  }

<<<<<<< HEAD
  async function adicionarAlergia(nomeSelecionado) {
=======
  function adicionarAlergia(nomeSelecionado) {
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
    const termo = (nomeSelecionado ?? novaAlergia).trim();
    if (!termo) return;

    const jaExiste = alergias.some(
      (a) => a.toLowerCase() === termo.toLowerCase()
    );
    if (jaExiste) {
      setErroAlergia('Essa alergia já está cadastrada.');
      return;
    }

<<<<<<< HEAD
    if (alergias.includes(doencaEncontrada)) {
      setErroAlergia('Essa condição já está marcada.');
      return;
    }

    if (getToken()) {
      try {
        const criada = await api.alergias.criar({ nome: doencaEncontrada });
        alergiasRegistrosRef.current = [
          ...alergiasRegistrosRef.current,
          criada,
        ];
        setAlergias([...alergias, criada.nome]);
        setNovaAlergia('');
        setErroAlergia('');
      } catch (erro) {
        setErroAlergia(erro.message || 'Erro ao adicionar alergia.');
      }
      return;
    }

    setAlergias([...alergias, doencaEncontrada]);
=======
    setAlergias([...alergias, termo]);
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
    setNovaAlergia('');
    setErroAlergia('');
  }

  async function removerAlergia(index) {
    if (getToken()) {
      const registro = alergiasRegistrosRef.current[index];
      try {
        if (registro?.id) {
          await api.alergias.excluir(registro.id);
        }
        alergiasRegistrosRef.current = alergiasRegistrosRef.current.filter(
          (_, i) => i !== index
        );
        setAlergias(alergias.filter((_, i) => i !== index));
      } catch (erro) {
        console.error('Erro ao remover alergia:', erro);
      }
      return;
    }

    setAlergias(alergias.filter((_, i) => i !== index));
  }

<<<<<<< HEAD
  async function adicionarDoenca() {
    if (!novaDoenca.trim()) return;
=======
  function adicionarDoenca(nomeSelecionado) {
    const termo = (nomeSelecionado ?? novaDoenca).trim();
    if (!termo) return;

>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
    const jaExiste = doencas.some(
      (d) => d.toLowerCase() === termo.toLowerCase()
    );
    if (!jaExiste) {
<<<<<<< HEAD
      if (getToken()) {
        try {
          const criada = await api.doencas.criar({ nome: novaDoenca.trim() });
          doencasRegistrosRef.current = [
            ...doencasRegistrosRef.current,
            criada,
          ];
          setDoencas([...doencas, criada.nome]);
        } catch (erro) {
          console.error('Erro ao adicionar doença:', erro);
        }
      } else {
        setDoencas([...doencas, novaDoenca.trim()]);
      }
=======
      setDoencas([...doencas, termo]);
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
    }
    setNovaDoenca('');
    setSugestoesDoencasApi([]);
  }

<<<<<<< HEAD
  async function removerDoenca(index) {
    const removida = doencas[index];

    if (getToken()) {
      const registro = doencasRegistrosRef.current[index];
      try {
        if (registro?.id) {
          await api.doencas.excluir(registro.id);
        }
        doencasRegistrosRef.current = doencasRegistrosRef.current.filter(
          (_, i) => i !== index
        );
        setDoencas(doencas.filter((_, i) => i !== index));

        const alergiasRemover = alergiasRegistrosRef.current.filter(
          (a) => a.nome === removida
        );
        await Promise.all(
          alergiasRemover.map((a) =>
            a.id ? api.alergias.excluir(a.id).catch(() => {}) : Promise.resolve()
          )
        );
        alergiasRegistrosRef.current = alergiasRegistrosRef.current.filter(
          (a) => a.nome !== removida
        );
        setAlergias(alergias.filter((a) => a !== removida));
      } catch (erro) {
        console.error('Erro ao remover doença:', erro);
      }
      return;
    }

    setDoencas(doencas.filter((_, i) => i !== index));
    setAlergias(alergias.filter((a) => a !== removida));
  }

  async function salvarDadosSaude() {
    if (getToken()) {
      try {
        const { nome: contatoNome, telefone: contatoTelefone } =
          separarContatoEmergencia(formDados.emergencia);
        await api.perfil.atualizar({
          numero_sus: formDados.cns?.trim() || null,
          data_nascimento: formatarDataIso(formDados.nascimento),
          tipo_sanguineo: formDados.sangue?.trim() || null,
          cpf: formDados.cpf?.trim() || null,
          contato_emergencia_nome: contatoNome,
          contato_emergencia_telefone: contatoTelefone,
        });
      } catch (erro) {
        console.error('Erro ao salvar dados de saúde:', erro);
      }
    }
    setDadosSaude(formDados);
    setModalEditar(false);
=======
  function removerDoenca(index) {
    setDoencas(doencas.filter((_, i) => i !== index));
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
  }

  async function salvarVacina() {
    if (!vacinaNome.trim()) return;

    const detalhe = vacinaDetalhe.trim() || 'Dose registrada • UBS Local';
    const dataFormatada = vacinaData.length === 10 ? vacinaData : '03/12/2026';

    if (getToken()) {
      try {
        const criada = await api.documentos.criar({
          tipo: 'vacina',
          titulo: vacinaNome.trim(),
          descricao: detalhe,
          data_emissao: formatarDataIso(dataFormatada),
        });
        setVacinas([
          {
            id: criada.id,
            nome: criada.titulo,
            detalhe: criada.descricao || detalhe,
            data: formatarDataBr(criada.data_emissao || criada.created_at),
          },
          ...vacinas,
        ]);
      } catch (erro) {
        console.error('Erro ao salvar vacina:', erro);
        return;
      }
    } else {
      setVacinas([
        {
          id: Date.now(),
          nome: vacinaNome.trim(),
          detalhe,
          data: dataFormatada,
        },
        ...vacinas,
      ]);
    }

    setVacinaNome('');
    setVacinaDetalhe('');
    setVacinaData('');
    setModalVacina(false);
  }

<<<<<<< HEAD
  async function salvarDocumento() {
    if (!docTitulo.trim()) return;

    const numero = docNumero.trim() || 'Anexado pelo paciente';

    if (getToken()) {
      try {
        const criado = await api.documentos.criar({
          tipo: 'outro',
          titulo: docTitulo.trim(),
          descricao: numero,
        });
        setDocumentos([
          ...documentos,
          {
            id: criado.id,
            titulo: criado.titulo,
            numero: criado.descricao || numero,
            status: 'Digitalizado',
          },
        ]);
      } catch (erro) {
        console.error('Erro ao anexar documento:', erro);
        return;
      }
    } else {
      setDocumentos([
        ...documentos,
        {
          id: Date.now(),
          titulo: docTitulo.trim(),
          numero,
          status: 'Digitalizado',
        },
      ]);
    }

    setDocTitulo('');
    setDocNumero('');
    setModalDoc(false);
=======
  function removerVacina(id) {
    setVacinas(vacinas.filter((vac) => vac.id !== id));
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
  }

  async function selecionarArquivoReceita() {
    if (Platform.OS === 'web') {
      if (inputArquivoWebRef.current) {
        inputArquivoWebRef.current.click();
      }
      return;
    }

    try {
      const DocumentPicker = require('expo-document-picker');
      const resultado = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!resultado.canceled && resultado.assets && resultado.assets.length > 0) {
        const asset = resultado.assets[0];
        const ehPdf =
          asset.mimeType === 'application/pdf' ||
          asset.name?.toLowerCase().endsWith('.pdf');

        setDocArquivo({
          uri: asset.uri,
          nome: asset.name || 'receita_medica',
          tipo: ehPdf ? 'pdf' : 'imagem',
        });

        if (!docTitulo.trim()) {
          setDocTitulo('Receita Médica');
        }
      }
    } catch (erro) {
      Alert.alert(
        'Anexar Arquivo',
        'Para selecionar arquivos no celular, instale o pacote: npx expo install expo-document-picker'
      );
    }
  }

  function aoEscolherArquivoWeb(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const ehPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    setDocArquivo({
      uri: url,
      nome: file.name,
      tipo: ehPdf ? 'pdf' : 'imagem',
    });

    if (!docTitulo.trim()) {
      setDocTitulo('Receita Médica');
    }
  }

  function fecharModalDoc() {
    setModalDoc(false);
    setDocTitulo('');
    setDocNumero('');
    setDocArquivo(null);
    setDocEditando(null);
  }

  function salvarDocumento() {
    if (!docTitulo.trim() && !docArquivo) return;

    const tituloFinal = docTitulo.trim() || 'Receita Médica';
    const subtituloFinal =
      docNumero.trim() ||
      (docArquivo ? docArquivo.nome : 'Anexado pelo paciente');

    const documentoFinal = {
      id: docEditando?.id || Date.now(),
      titulo: tituloFinal,
      numero: subtituloFinal,
      status: docArquivo
        ? docArquivo.tipo === 'pdf'
          ? 'PDF Anexado'
          : 'Foto Anexada'
        : 'Digitalizado',
      arquivoUri: docArquivo?.uri || null,
      arquivoNome: docArquivo?.nome || null,
      arquivoTipo: docArquivo?.tipo || null,
    };

    if (docEditando) {
      setDocumentos(
        documentos.map((doc) =>
          doc.id === docEditando.id ? documentoFinal : doc
        )
      );
    } else {
      setDocumentos([...documentos, documentoFinal]);
    }

    fecharModalDoc();
  }

  function abrirEdicaoDocumento(doc) {
    setDocEditando(doc);
    setDocTitulo(doc.titulo);
    setDocNumero(doc.numero);
    setDocArquivo(
      doc.arquivoUri
        ? { uri: doc.arquivoUri, nome: doc.arquivoNome, tipo: doc.arquivoTipo }
        : null
    );
    setModalDoc(true);
  }

  function removerDocumento(id) {
    setDocumentos(documentos.filter((doc) => doc.id !== id));
  }

  function abrirDocumentoAnexado(doc) {
    if (!doc.arquivoUri) return;

    if (doc.arquivoTipo === 'pdf') {
      if (Platform.OS === 'web') {
        window.open(doc.arquivoUri, '_blank');
      } else {
        Linking.openURL(doc.arquivoUri);
      }
    } else {
      setDocVisualizando(doc);
    }
  }

  const baseSugestoesAlergias = Array.from(
    new Set([...doencas, ...listaAlergiasApi])
  );

  const opcoesAlergiasDisponiveis = baseSugestoesAlergias
    .filter(
      (item) =>
        !alergias.some((a) => a.toLowerCase() === item.toLowerCase()) &&
        item.toLowerCase().includes(novaAlergia.trim().toLowerCase())
    )
    .slice(0, 12);

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <View style={[styles.topoCard, isDesktop && styles.topoCardDesktop]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Meu Perfil de Saúde</Text>
          <Text style={styles.subtitulo}>
            Carteirinha do SUS, alergias, doenças crônicas, carteira de
            vacinação e documentos.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoEditar}
          onPress={() => {
            setFormDados(dadosSaude);
            setErroForm('');
            setModalEditar(true);
          }}
        >
          <Text style={styles.botaoEditarTexto}>Editar Dados e Cartão SUS</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.gridLinha, isDesktop && styles.gridLinhaDesktop]}>
        <View style={[styles.cartaoSus, isDesktop && { flex: 1.05 }]}>
          <View style={styles.susHeader}>
            <View style={styles.susLogoBox}>
              <View style={styles.susCruz}>
                <Text style={styles.susCruzTexto}>+</Text>
              </View>
              <View>
                <Text style={styles.susMinisterio}>MINISTÉRIO DA SAÚDE</Text>
                <Text style={styles.susTitulo}>
                  Cartão Nacional de Saúde (SUS)
                </Text>
              </View>
            </View>
            <View style={styles.badgeAtivo}>
              <Text style={styles.badgeAtivoTexto}>ATIVO</Text>
            </View>
          </View>

          <Text style={styles.susLabel}>NOME DO TITULAR</Text>
          <Text style={styles.susNome}>{nomeTitular}</Text>

          <View style={styles.susCnsLinha}>
            <View style={{ flex: 1 }}>
              <Text style={styles.susLabel}>NÚMERO CNS</Text>
              <Text style={styles.susNumero}>{dadosSaude.cns}</Text>
            </View>
            <TouchableOpacity style={styles.botaoCopiar} onPress={copiarCns}>
              <Text style={styles.botaoCopiarTexto}>
                {copiado ? 'Copiado!' : 'Copiar'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.susRodape}>
            <Text style={styles.susInfoRodape}>
              Nasc.:{' '}
              <Text style={styles.susInfoDestaque}>{dadosSaude.nascimento}</Text>
              {'   •   '}
              Sangue:{' '}
              <Text style={styles.susInfoDestaque}>
                {dadosSaude.sangue || 'Não sei'}
              </Text>
            </Text>

            <View style={styles.barcodeBox}>
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2].map((w, idx) => (
                <View key={idx} style={[styles.barcodeLinha, { width: w }]} />
              ))}
            </View>
          </View>
        </View>

        {/* ALERGIAS CONHECIDAS (Traduzido para PT-BR) */}
        <View style={[styles.cardSecao, isDesktop && { flex: 1 }]}>
          <View style={styles.secaoHeader}>
            <View style={styles.tituloComPonto}>
              <View style={styles.pontoVermelho} />
              <Text style={styles.secaoTitulo}>Alergias Conhecidas</Text>
            </View>
            <Text style={styles.secaoMeta}>
              {carregandoAlergiasApi
                ? 'Traduzindo base...'
                : `${alergias.length} registro(s)`}
            </Text>
          </View>

          <ScrollView
            style={styles.scrollAlergias}
            contentContainerStyle={styles.tagsWrap}
            nestedScrollEnabled={true}
          >
            {alergias.map((item, idx) => (
              <View key={idx} style={styles.tagAlergia}>
                <Text style={styles.tagAlergiaTexto}>{item}</Text>
                <TouchableOpacity onPress={() => removerAlergia(idx)}>
                  <Text style={styles.tagAlergiaRemover}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          {opcoesAlergiasDisponiveis.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sugestoesScroll}
              contentContainerStyle={styles.sugestoesLinha}
            >
              {opcoesAlergiasDisponiveis.map((sugestao, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.chipSugestao}
                  onPress={() => adicionarAlergia(sugestao)}
                >
                  <Text style={styles.chipSugestaoTexto}>+ {sugestao}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {erroAlergia ? (
            <Text style={styles.textoErroAlergia}>{erroAlergia}</Text>
          ) : null}

          <View style={styles.inputLinha}>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Amendoim, Leite, Dipirona..."
              placeholderTextColor="#94A3B8"
              value={novaAlergia}
              onChangeText={(t) => {
                setNovaAlergia(t);
                if (erroAlergia) setErroAlergia('');
              }}
            />
            <TouchableOpacity
              style={styles.botaoAlergia}
              onPress={() => adicionarAlergia()}
            >
              <Text style={styles.botaoAlergiaTexto}>+ Alergia</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={[styles.gridLinha, isDesktop && styles.gridLinhaDesktop]}>
        {/* DOENÇAS E CONDIÇÕES DE SAÚDE (Traduzido para PT-BR) */}
        <View style={[styles.cardSecao, isDesktop && { flex: 1 }]}>
          <View style={styles.secaoHeader}>
            <Text style={styles.secaoTitulo}>Doenças e Condições de Saúde</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {buscandoDoencas && (
                <ActivityIndicator size="small" color="#1E467A" />
              )}
              <Text style={styles.secaoMeta}>{doencas.length} registro(s)</Text>
            </View>
          </View>

          <ScrollView
            style={styles.scrollListaCard}
            contentContainerStyle={styles.listaDoencas}
            nestedScrollEnabled={true}
          >
            {doencas.map((item, idx) => (
              <View key={idx} style={styles.itemDoenca}>
                <Text style={styles.itemDoencaTexto}>• {item}</Text>
                <TouchableOpacity onPress={() => removerDoenca(idx)}>
                  <Text style={styles.itemDoencaRemover}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          {sugestoesDoencasApi.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sugestoesScroll}
              contentContainerStyle={styles.sugestoesLinha}
            >
              {sugestoesDoencasApi.map((condicao, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.chipSugestaoDoenca}
                  onPress={() => adicionarDoenca(condicao)}
                >
                  <Text style={styles.chipSugestaoDoencaTexto}>
                    + {condicao}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <View style={styles.inputLinha}>
            <TextInput
              style={styles.input}
              placeholder="Buscar condição (ex.: Diabetes, Asma)..."
              placeholderTextColor="#94A3B8"
              value={novaDoenca}
              onChangeText={setNovaDoenca}
            />
            <TouchableOpacity
              style={styles.botaoAdicionar}
              onPress={() => adicionarDoenca()}
            >
              <Text style={styles.botaoAdicionarTexto}>+ Adicionar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.cardSecao, isDesktop && { flex: 1 }]}>
          <View style={styles.secaoHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.secaoTitulo}>Carteira de Vacinação</Text>
              <Text style={styles.secaoSub}>
                Doses aplicadas e próximas campanhas.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.botaoVacina}
              onPress={() => setModalVacina(true)}
            >
              <Text style={styles.botaoVacinaTexto}>+ Vacina</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollListaVacinas}
            contentContainerStyle={styles.listaVacinas}
            nestedScrollEnabled={true}
          >
            {vacinas.map((vac) => (
              <View key={vac.id} style={styles.itemVacina}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vacinaNome}>{vac.nome}</Text>
                  <Text style={styles.vacinaDetalhe}>{vac.detalhe}</Text>
                </View>

                <View style={styles.vacinaAcoes}>
                  <View style={styles.vacinaDataBadge}>
                    <Text style={styles.vacinaDataTexto}>{vac.data}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.botaoRemoverItem}
                    onPress={() => removerVacina(vac.id)}
                  >
                    <Text style={styles.botaoRemoverTexto}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

      <View style={styles.cardSecao}>
        <View
          style={[
            styles.secaoHeader,
            !isDesktop && styles.secaoHeaderMobile,
          ]}
        >
          <Text style={styles.secaoTitulo}>Meus Documentos Pessoais</Text>
          <TouchableOpacity
            style={[
              styles.botaoAnexar,
              !isDesktop && styles.botaoAnexarMobile,
            ]}
            onPress={() => setModalDoc(true)}
          >
            <Text
              style={[
                styles.botaoAnexarTexto,
                !isDesktop && styles.botaoAnexarTextoMobile,
              ]}
            >
              + Anexar Documento
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.dadosGrid, isDesktop && styles.dadosGridDesktop]}>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>CPF</Text>
            <Text style={styles.dadoValor}>{dadosSaude.cpf || '—'}</Text>
          </View>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>RG</Text>
            <Text style={styles.dadoValor}>{dadosSaude.rg || '—'}</Text>
          </View>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>TIPO SANGUÍNEO</Text>
            <Text
              style={[
                styles.dadoValor,
                {
                  color:
                    dadosSaude.sangue && dadosSaude.sangue !== 'Não sei'
                      ? '#DC2626'
                      : '#475569',
                },
              ]}
            >
              {dadosSaude.sangue || 'Não sei'}
            </Text>
          </View>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>EMERGÊNCIA</Text>
            <Text style={styles.dadoValor}>
              {dadosSaude.emergenciaNome
                ? `${dadosSaude.emergenciaNome}${dadosSaude.emergenciaTelefone ? ` • ${dadosSaude.emergenciaTelefone}` : ''}`
                : dadosSaude.emergencia || 'Não informado'}
            </Text>
          </View>
        </View>

        <View style={[styles.docsGrid, isDesktop && styles.docsGridDesktop]}>
          {documentos.map((doc) => {
            const temArquivo = Boolean(doc.arquivoUri);
            const ehPdf = doc.arquivoTipo === 'pdf';

            return (
              <View
                key={doc.id}
                style={[styles.docCard, isDesktop && styles.docCardDesktop]}
              >
                <TouchableOpacity
                  style={{ flex: 1, paddingRight: 8 }}
                  activeOpacity={temArquivo ? 0.75 : 1}
                  onPress={() => abrirDocumentoAnexado(doc)}
                >
                  <Text style={styles.docTitulo}>{doc.titulo}</Text>
                  <Text style={styles.docNumero} numberOfLines={1}>
                    {doc.numero}
                  </Text>
                  {temArquivo && (
                    <Text style={styles.docAbrirLink}>
                      {ehPdf ? 'Abrir PDF →' : 'Ver Foto →'}
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.docAcoes}>
                  <View
                    style={[
                      styles.docBadge,
                      doc.status === 'Validado'
                        ? styles.docBadgeValidado
                        : ehPdf
                        ? styles.docBadgePdf
                        : styles.docBadgeDigitalizado,
                    ]}
                  >
                    <Text
                      style={[
                        styles.docBadgeTexto,
                        doc.status === 'Validado'
                          ? styles.docBadgeTextoValidado
                          : ehPdf
                          ? styles.docBadgeTextoPdf
                          : styles.docBadgeTextoDigitalizado,
                      ]}
                    >
                      {doc.status}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <TouchableOpacity
                      style={styles.botaoEditarDocumento}
                      onPress={() => abrirEdicaoDocumento(doc)}
                    >
                      <Text style={styles.botaoEditarDocumentoTexto}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.botaoRemoverItem}
                      onPress={() => removerDocumento(doc.id)}
                    >
                      <Text style={styles.botaoRemoverTexto}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {!isDesktop && onSair && (
        <TouchableOpacity style={styles.botaoSairMobile} onPress={onSair}>
          <Text style={styles.botaoSairMobileTexto}>Sair da Conta</Text>
        </TouchableOpacity>
      )}

      {/* MODAL EDITAR DADOS */}
      <Modal
        visible={modalEditar}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalEditar(false)}
      >
        <View style={styles.modalFundo}>
          <ScrollView contentContainerStyle={styles.modalScrollCenter}>
            <View style={styles.modalBox}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Editar Dados e Cartão SUS</Text>
                <TouchableOpacity onPress={() => setModalEditar(false)}>
                  <Text style={styles.textoFechar}>✕</Text>
                </TouchableOpacity>
              </View>

              {erroForm ? (
                <View style={styles.erroFormBox}>
                  <Text style={styles.erroFormTexto}>{erroForm}</Text>
                </View>
              ) : null}

              <Text style={styles.modalLabel}>Número CNS (15 dígitos)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="000 0000 0000 0000"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={18}
                value={formDados.cns}
                onChangeText={(t) =>
                  setFormDados({ ...formDados, cns: formatarCns(t) })
                }
              />

              <Text style={styles.modalLabel}>Nascimento</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={10}
                value={formDados.nascimento}
                onChangeText={(t) =>
                  setFormDados({
                    ...formDados,
                    nascimento: formatarData(t),
                  })
                }
              />

              <Text style={styles.modalLabel}>Tipo Sanguíneo</Text>
              <View style={styles.sangueGrid}>
                {TIPOS_SANGUINEOS.map((tipo) => {
                  const selecionado = formDados.sangue === tipo;
                  const ehNaoSei = tipo === 'Não sei';

                  return (
                    <TouchableOpacity
                      key={tipo}
                      style={[
                        styles.sangueChip,
                        ehNaoSei && styles.sangueChipNaoSei,
                        selecionado &&
                          (ehNaoSei
                            ? styles.sangueChipNaoSeiAtivo
                            : styles.sangueChipAtivo),
                      ]}
                      onPress={() =>
                        setFormDados({ ...formDados, sangue: tipo })
                      }
                    >
                      <Text
                        style={[
                          styles.sangueChipTexto,
                          selecionado && styles.sangueChipTextoAtivo,
                        ]}
                      >
                        {tipo}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.linhaDupla}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>CPF</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="000.000.000-00"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    maxLength={14}
                    value={formDados.cpf}
                    onChangeText={(t) =>
                      setFormDados({ ...formDados, cpf: formatarCpf(t) })
                    }
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>RG</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="00.000.000-0"
                    placeholderTextColor="#94A3B8"
                    maxLength={12}
                    value={formDados.rg}
                    onChangeText={(t) =>
                      setFormDados({ ...formDados, rg: formatarRg(t) })
                    }
                  />
                </View>
              </View>

              <View style={styles.linhaDupla}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>
                    Nome do Contato de Emergência
                  </Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Ex.: Maria Silva"
                    placeholderTextColor="#94A3B8"
                    maxLength={50}
                    value={formDados.emergenciaNome}
                    onChangeText={(t) =>
                      setFormDados({
                        ...formDados,
                        emergenciaNome: formatarNomePessoa(t),
                      })
                    }
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Telefone de Emergência</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="(00) 00000-0000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    maxLength={15}
                    value={formDados.emergenciaTelefone}
                    onChangeText={(t) =>
                      setFormDados({
                        ...formDados,
                        emergenciaTelefone: formatarTelefone(t),
                      })
                    }
                  />
                </View>
              </View>

              <View style={styles.modalBotoes}>
                <TouchableOpacity
                  style={styles.botaoCancelar}
                  onPress={() => setModalEditar(false)}
                >
                  <Text style={styles.textoCancelar}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botaoSalvar}
                  onPress={salvarDadosSaude}
                >
                  <Text style={styles.textoSalvar}>Salvar Alterações</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL REGISTRAR NOVA VACINA */}
      <Modal
        visible={modalVacina}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVacina(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Registrar Nova Vacina</Text>
              <TouchableOpacity onPress={() => setModalVacina(false)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Nome da Vacina *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: Febre Amarela"
              placeholderTextColor="#94A3B8"
              maxLength={60}
              value={vacinaNome}
              onChangeText={setVacinaNome}
            />

            <Text style={styles.modalLabel}>Dose e Local</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: Dose Única • UBS Central"
              placeholderTextColor="#94A3B8"
              maxLength={60}
              value={vacinaDetalhe}
              onChangeText={setVacinaDetalhe}
            />

            <Text style={styles.modalLabel}>Data da Aplicação (DD/MM/AAAA)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="DD/MM/AAAA"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              maxLength={10}
              value={vacinaData}
              onChangeText={(t) => setVacinaData(formatarData(t))}
            />

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={() => setModalVacina(false)}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botaoSalvar}
                onPress={salvarVacina}
              >
                <Text style={styles.textoSalvar}>Salvar Vacina</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL ANEXAR DOCUMENTO */}
      <Modal
        visible={modalDoc}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModalDoc}
      >
        <View
          style={[
            styles.modalFundo,
            !isDesktop && styles.modalFundoMobile,
          ]}
        >
          <View
            style={[
              styles.modalBox,
              !isDesktop && styles.modalBoxMobile,
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>
                {docEditando
                  ? 'Editar Documento Pessoal'
                  : 'Anexar Documento ou Receita'}
              </Text>
              <TouchableOpacity onPress={fecharModalDoc}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Tipo de Documento *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: Receita Médica - Cardiologia"
              placeholderTextColor="#94A3B8"
              maxLength={60}
              value={docTitulo}
              onChangeText={setDocTitulo}
            />

            <Text style={styles.modalLabel}>Observação / Número</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: Uso contínuo • Dr. Carlos"
              placeholderTextColor="#94A3B8"
              maxLength={60}
              value={docNumero}
              onChangeText={setDocNumero}
            />

            <Text style={styles.modalLabel}>
              Arquivo da Receita (Foto ou PDF)
            </Text>

            {Platform.OS === 'web' && (
              <input
                ref={inputArquivoWebRef}
                type="file"
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                onChange={aoEscolherArquivoWeb}
              />
            )}

            <TouchableOpacity
              style={[
                styles.areaUpload,
                !isDesktop && styles.areaUploadMobile,
              ]}
              onPress={selecionarArquivoReceita}
            >
              <Text style={styles.uploadTitulo}>
                {docArquivo
                  ? '✓ Arquivo selecionado (clique para trocar)'
                  : '+ Selecionar Foto ou PDF da Receita'}
              </Text>
              <Text style={styles.uploadSub}>
                {docArquivo
                  ? `${docArquivo.nome} (${docArquivo.tipo.toUpperCase()})`
                  : 'Formatos aceitos: JPG, PNG ou PDF'}
              </Text>
            </TouchableOpacity>

            {docArquivo && docArquivo.tipo === 'imagem' && (
              <Image
                source={{ uri: docArquivo.uri }}
                style={styles.previewImagem}
                resizeMode="cover"
              />
            )}

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={fecharModalDoc}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botaoSalvar}
                onPress={salvarDocumento}
              >
                <Text style={styles.textoSalvar}>
                  {docEditando ? 'Salvar Alterações' : 'Anexar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL VISUALIZAR DOCUMENTO */}
      <Modal
        visible={docVisualizando !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDocVisualizando(null)}
      >
        <View style={styles.modalFundo}>
          <View style={[styles.modalBox, { maxWidth: 520 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>{docVisualizando?.titulo}</Text>
              <TouchableOpacity onPress={() => setDocVisualizando(null)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            {docVisualizando?.arquivoUri && (
              <Image
                source={{ uri: docVisualizando.arquivoUri }}
                style={styles.imagemModalCompleta}
                resizeMode="contain"
              />
            )}

            <TouchableOpacity
              style={[
                styles.botaoEditar,
                { alignSelf: 'stretch', alignItems: 'center', marginTop: 14 },
              ]}
              onPress={() => setDocVisualizando(null)}
            >
              <Text style={styles.botaoEditarTexto}>Fechar Visualização</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  conteudo: {
    padding: 16,
    paddingBottom: 32,
    gap: 14,
  },
  topoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  topoCardDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titulo: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '800',
  },
  subtitulo: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 4,
  },
  botaoEditar: {
    alignSelf: 'flex-start',
    backgroundColor: '#13294B',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  botaoEditarTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  gridLinha: {
    gap: 14,
  },
  gridLinhaDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  cartaoSus: {
    backgroundColor: '#134E7A',
    borderRadius: 16,
    padding: 18,
    justifyContent: 'space-between',
  },
  susHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  susLogoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  susCruz: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  susCruzTexto: {
    color: '#134E7A',
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 22,
  },
  susMinisterio: {
    color: '#BAE6FD',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  susTitulo: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  badgeAtivo: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeAtivoTexto: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  susLabel: {
    color: '#BAE6FD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  susNome: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 14,
  },
  susCnsLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  susNumero: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
  },
  botaoCopiar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  botaoCopiarTexto: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
  },
  susRodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
    paddingTop: 12,
  },
  susInfoRodape: {
    color: '#BAE6FD',
    fontSize: 12,
  },
  susInfoDestaque: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  barcodeBox: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 22,
  },
  barcodeLinha: {
    height: 14,
    backgroundColor: '#0F172A',
  },
  cardSecao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
  },
  secaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  secaoHeaderMobile: {
    alignItems: 'flex-start',
    gap: 8,
  },
  tituloComPonto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pontoVermelho: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DC2626',
  },
  secaoTitulo: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  secaoSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  secaoMeta: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollAlergias: {
    maxHeight: 86,
    marginBottom: 8,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagAlergia: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 8,
  },
  tagAlergiaTexto: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
  },
  tagAlergiaRemover: {
    color: '#B91C1C',
    fontSize: 11,
    fontWeight: '800',
  },
  sugestoesScroll: {
    maxHeight: 34,
    marginBottom: 8,
  },
  sugestoesLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipSugestao: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  chipSugestaoTexto: {
    color: '#991B1B',
    fontSize: 11,
    fontWeight: '700',
  },
  chipSugestaoDoenca: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  chipSugestaoDoencaTexto: {
    color: '#1E40AF',
    fontSize: 11,
    fontWeight: '700',
  },
  textoErroAlergia: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  scrollListaCard: {
    maxHeight: 150,
    marginBottom: 12,
  },
  listaDoencas: {
    gap: 8,
  },
  itemDoenca: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  itemDoencaTexto: {
    color: '#1E293B',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    paddingRight: 8,
  },
  itemDoencaRemover: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  inputLinha: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: '#0F172A',
    fontSize: 13,
  },
  botaoAlergia: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoAlergiaTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  botaoAdicionar: {
    backgroundColor: '#1E467A',
    paddingHorizontal: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoAdicionarTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  botaoVacina: {
    backgroundColor: '#15803D',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  botaoVacinaTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollListaVacinas: {
    maxHeight: 195,
  },
  listaVacinas: {
    gap: 8,
  },
  itemVacina: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  vacinaNome: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  vacinaDetalhe: {
    color: '#475569',
    fontSize: 11,
    marginTop: 2,
  },
  vacinaAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vacinaDataBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  vacinaDataTexto: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '800',
  },
  botaoRemoverItem: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoRemoverTexto: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  botaoEditarDocumento: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoEditarDocumentoTexto: {
    color: '#1E293B',
    fontSize: 11,
    fontWeight: '700',
  },
  botaoAnexar: {
    backgroundColor: '#13294B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  botaoAnexarMobile: {
    flexShrink: 1,
    maxWidth: 150,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  botaoAnexarTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  botaoAnexarTextoMobile: {
    fontSize: 10,
    textAlign: 'center',
  },
  dadosGrid: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    marginBottom: 14,
  },
  dadosGridDesktop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dadoItem: {
    flex: 1,
  },
  dadoLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 3,
  },
  dadoValor: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  docsGrid: {
    gap: 10,
  },
  docsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  docCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  docCardDesktop: {
    width: '32.2%',
  },
  docTitulo: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  docNumero: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 3,
  },
  docAbrirLink: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 5,
  },
  docAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  docBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  docBadgeValidado: {
    backgroundColor: '#DCFCE7',
  },
  docBadgeDigitalizado: {
    backgroundColor: '#DBEAFE',
  },
  docBadgePdf: {
    backgroundColor: '#FEE2E2',
  },
  docBadgeTexto: {
    fontSize: 11,
    fontWeight: '800',
  },
  docBadgeTextoValidado: {
    color: '#15803D',
  },
  docBadgeTextoDigitalizado: {
    color: '#1D4ED8',
  },
  docBadgeTextoPdf: {
    color: '#DC2626',
  },
  areaUpload: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  areaUploadMobile: {
    width: '100%',
    maxWidth: '100%',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  uploadTitulo: {
    color: '#1D4ED8',
    fontSize: 13,
    fontWeight: '800',
  },
  uploadSub: {
    color: '#475569',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  previewImagem: {
    width: '100%',
    height: 130,
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  imagemModalCompleta: {
    width: '100%',
    height: 360,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
  },
  botaoSairMobile: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  botaoSairMobileTexto: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '800',
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalFundoMobile: {
    padding: 10,
  },
  modalScrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 6,
  },
  modalBoxMobile: {
    maxHeight: '90%',
    padding: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitulo: {
    color: '#0F172A',
    fontSize: 17,
    fontWeight: '800',
  },
  textoFechar: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '700',
  },
  erroFormBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
  },
  erroFormTexto: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  modalLabel: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 5,
    marginTop: 10,
  },
  modalInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0F172A',
    fontSize: 14,
  },
  sangueGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sangueChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    minWidth: 54,
    alignItems: 'center',
  },
  sangueChipNaoSei: {
    paddingHorizontal: 16,
  },
  sangueChipAtivo: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  sangueChipNaoSeiAtivo: {
    backgroundColor: '#13294B',
    borderColor: '#13294B',
  },
  sangueChipTexto: {
    color: '#1E293B',
    fontSize: 13,
    fontWeight: '800',
  },
  sangueChipTextoAtivo: {
    color: '#FFFFFF',
  },
  linhaDupla: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  botaoCancelar: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  textoCancelar: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  botaoSalvar: {
    flex: 1,
    backgroundColor: '#1E824C',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  textoSalvar: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});