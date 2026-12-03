import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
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
}

export default function Perfil({ usuario, onSair }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const autenticado = Boolean(getToken());

  const [dadosSaude, setDadosSaude] = useState({
    cns: usuario?.cns || '704 0089 4512 9034',
    nascimento: usuario?.nascimento || '14/03/1956',
    sangue: usuario?.sangue || 'O+',
    cpf: usuario?.cpf || '184.592.310-08',
    rg: usuario?.rg || '19.482.771-4 SSP/SP',
    emergencia: usuario?.emergencia || 'Maria (19) 99812-4410',
  });

  const nomeTitular = (usuario?.nome || 'JOÃO BATISTA DA SILVA').toUpperCase();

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

  const [modalEditar, setModalEditar] = useState(false);
  const [formDados, setFormDados] = useState(dadosSaude);

  const [modalVacina, setModalVacina] = useState(false);
  const [vacinaNome, setVacinaNome] = useState('');
  const [vacinaDetalhe, setVacinaDetalhe] = useState('');
  const [vacinaData, setVacinaData] = useState('');

  const [modalDoc, setModalDoc] = useState(false);
  const [docTitulo, setDocTitulo] = useState('');
  const [docNumero, setDocNumero] = useState('');

  const [copiado, setCopiado] = useState(false);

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
    return () => {
      ativo = false;
    };
  }, []);

  function formatarData(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);
    if (numeros.length <= 2) return numeros;
    if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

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

  async function adicionarAlergia(nomeSelecionado) {
    const termo = (nomeSelecionado ?? novaAlergia).trim();
    if (!termo) return;

    const doencaEncontrada = doencas.find(
      (d) => d.toLowerCase() === termo.toLowerCase()
    );

    if (!doencaEncontrada) {
      setErroAlergia('Selecione uma doença existente na lista de condições.');
      return;
    }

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

  async function adicionarDoenca() {
    if (!novaDoenca.trim()) return;
    const jaExiste = doencas.some(
      (d) => d.toLowerCase() === novaDoenca.trim().toLowerCase()
    );
    if (!jaExiste) {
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
    }
    setNovaDoenca('');
  }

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
  }

 
  const opcoesDoencasDisponiveis = doencas.filter(
    (d) =>
      !alergias.includes(d) &&
      d.toLowerCase().includes(novaAlergia.trim().toLowerCase())
  );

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
              <Text style={styles.susInfoDestaque}>{dadosSaude.sangue}</Text>
            </Text>

           
            <View style={styles.barcodeBox}>
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2].map((w, idx) => (
                <View key={idx} style={[styles.barcodeLinha, { width: w }]} />
              ))}
            </View>
          </View>
        </View>

        
        <View style={[styles.cardSecao, isDesktop && { flex: 1 }]}>
          <View style={styles.secaoHeader}>
            <View style={styles.tituloComPonto}>
              <View style={styles.pontoVermelho} />
              <Text style={styles.secaoTitulo}>Alergias Conhecidas</Text>
            </View>
            <Text style={styles.secaoMeta}>Doenças existentes</Text>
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

         
          {opcoesDoencasDisponiveis.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sugestoesScroll}
              contentContainerStyle={styles.sugestoesLinha}
            >
              {opcoesDoencasDisponiveis.map((doenca, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.chipSugestao}
                  onPress={() => adicionarAlergia(doenca)}
                >
                  <Text style={styles.chipSugestaoTexto}>+ {doenca}</Text>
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
              placeholder="Filtrar doença cadastrada..."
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
     
        <View style={[styles.cardSecao, isDesktop && { flex: 1 }]}>
          <View style={styles.secaoHeader}>
            <Text style={styles.secaoTitulo}>Doenças e Condições de Saúde</Text>
            <Text style={styles.secaoMeta}>{doencas.length} registro(s)</Text>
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

          <View style={styles.inputLinha}>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Diabetes Tipo 2, Asma..."
              placeholderTextColor="#94A3B8"
              value={novaDoenca}
              onChangeText={setNovaDoenca}
            />
            <TouchableOpacity
              style={styles.botaoAdicionar}
              onPress={adicionarDoenca}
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
                <View style={styles.vacinaDataBadge}>
                  <Text style={styles.vacinaDataTexto}>{vac.data}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

  
      <View style={styles.cardSecao}>
        <View style={styles.secaoHeader}>
          <Text style={styles.secaoTitulo}>Meus Documentos Pessoais</Text>
          <TouchableOpacity
            style={styles.botaoAnexar}
            onPress={() => setModalDoc(true)}
          >
            <Text style={styles.botaoAnexarTexto}>+ Anexar Documento</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.dadosGrid, isDesktop && styles.dadosGridDesktop]}>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>CPF</Text>
            <Text style={styles.dadoValor}>{dadosSaude.cpf}</Text>
          </View>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>RG</Text>
            <Text style={styles.dadoValor}>{dadosSaude.rg}</Text>
          </View>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>TIPO SANGUÍNEO</Text>
            <Text style={[styles.dadoValor, { color: '#DC2626' }]}>
              {dadosSaude.sangue}
            </Text>
          </View>
          <View style={styles.dadoItem}>
            <Text style={styles.dadoLabel}>EMERGÊNCIA</Text>
            <Text style={styles.dadoValor}>{dadosSaude.emergencia}</Text>
          </View>
        </View>

        <View style={[styles.docsGrid, isDesktop && styles.docsGridDesktop]}>
          {documentos.map((doc) => (
            <View
              key={doc.id}
              style={[styles.docCard, isDesktop && styles.docCardDesktop]}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.docTitulo}>{doc.titulo}</Text>
                <Text style={styles.docNumero}>{doc.numero}</Text>
              </View>
              <View
                style={[
                  styles.docBadge,
                  doc.status === 'Validado'
                    ? styles.docBadgeValidado
                    : styles.docBadgeDigitalizado,
                ]}
              >
                <Text
                  style={[
                    styles.docBadgeTexto,
                    doc.status === 'Validado'
                      ? styles.docBadgeTextoValidado
                      : styles.docBadgeTextoDigitalizado,
                  ]}
                >
                  {doc.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>


      {!isDesktop && onSair && (
        <TouchableOpacity style={styles.botaoSairMobile} onPress={onSair}>
          <Text style={styles.botaoSairMobileTexto}>Sair da Conta</Text>
        </TouchableOpacity>
      )}

   
      <Modal
        visible={modalEditar}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalEditar(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Editar Dados e Cartão SUS</Text>
              <TouchableOpacity onPress={() => setModalEditar(false)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Número CNS (Cartão SUS)</Text>
            <TextInput
              style={styles.modalInput}
              value={formDados.cns}
              onChangeText={(t) => setFormDados({ ...formDados, cns: t })}
            />

            <View style={styles.linhaDupla}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalLabel}>Nascimento</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="DD/MM/AAAA"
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
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalLabel}>Tipo Sanguíneo</Text>
                <TextInput
                  style={styles.modalInput}
                  value={formDados.sangue}
                  onChangeText={(t) =>
                    setFormDados({ ...formDados, sangue: t })
                  }
                />
              </View>
            </View>

            <View style={styles.linhaDupla}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalLabel}>CPF</Text>
                <TextInput
                  style={styles.modalInput}
                  value={formDados.cpf}
                  onChangeText={(t) => setFormDados({ ...formDados, cpf: t })}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalLabel}>RG</Text>
                <TextInput
                  style={styles.modalInput}
                  value={formDados.rg}
                  onChangeText={(t) => setFormDados({ ...formDados, rg: t })}
                />
              </View>
            </View>

            <Text style={styles.modalLabel}>Contato de Emergência</Text>
            <TextInput
              style={styles.modalInput}
              value={formDados.emergencia}
              onChangeText={(t) =>
                setFormDados({ ...formDados, emergencia: t })
              }
            />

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
        </View>
      </Modal>

   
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
              value={vacinaNome}
              onChangeText={setVacinaNome}
            />

            <Text style={styles.modalLabel}>Dose e Local</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: Dose Única • UBS Central"
              placeholderTextColor="#94A3B8"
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

  
      <Modal
        visible={modalDoc}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalDoc(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Anexar Documento Pessoal</Text>
              <TouchableOpacity onPress={() => setModalDoc(false)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Tipo de Documento *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: Carteirinha do Convênio / CNH"
              placeholderTextColor="#94A3B8"
              value={docTitulo}
              onChangeText={setDocTitulo}
            />

            <Text style={styles.modalLabel}>Número / Identificação</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ex.: 0045.8891.2210"
              placeholderTextColor="#94A3B8"
              value={docNumero}
              onChangeText={setDocNumero}
            />

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={() => setModalDoc(false)}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botaoSalvar}
                onPress={salvarDocumento}
              >
                <Text style={styles.textoSalvar}>Anexar</Text>
              </TouchableOpacity>
            </View>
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

  /* Cabeçalho */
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

  /* Grid responsivo */
  gridLinha: {
    gap: 14,
  },
  gridLinhaDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },

  /* Cartão SUS */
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

  /* Cards de Seção */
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

  /* Alergias (somente doenças existentes) */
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
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  chipSugestaoTexto: {
    color: '#334155',
    fontSize: 11,
    fontWeight: '700',
  },
  textoErroAlergia: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },

  /* Doenças com scroll fixo */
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

  /* Inputs inline */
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

  /* Vacinas com scroll fixo */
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

  /* Documentos Pessoais */
  botaoAnexar: {
    backgroundColor: '#13294B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  botaoAnexarTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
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

  /* Botão Sair Mobile */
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

  /* Modais */
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 6,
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