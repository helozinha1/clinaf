<<<<<<< HEAD
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RECEITAS } from '../data/mockData';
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

export default function Receitas() {
  const [listaReceitas, setListaReceitas] = useState(
    getToken() ? [] : RECEITAS
  );

  useEffect(() => {
    if (!getToken()) return;
    let ativo = true;

    async function carregarReceitas() {
      try {
        const dados = await api.documentos.listar('receita');
        if (ativo && Array.isArray(dados)) {
          setListaReceitas(
            dados.map((doc) => ({
              id: doc.id,
              paciente: doc.medico || 'Receita Médica',
              medicamento: doc.descricao
                ? `${doc.titulo} — ${doc.descricao}`
                : doc.titulo,
              data: formatarDataBr(doc.data_emissao || doc.created_at),
            }))
          );
        }
      } catch (erro) {
        console.error('Erro ao carregar receitas:', erro);
      }
    }

    carregarReceitas();
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Receitas</Text>
      {listaReceitas.map((receita) => (
        <View style={styles.card} key={receita.id}>
          <Text style={styles.paciente}>{receita.paciente}</Text>
          <Text style={styles.medicamento}>{receita.medicamento}</Text>
          <Text style={styles.data}>{receita.data}</Text>
=======
import { useRef, useState } from 'react';
import {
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
import Text, { TextInput } from './AccessibleText';

const DOCUMENTOS_INICIAIS = [];

const FILTROS = ['Todas', 'Receitas', 'Exames', 'Vacinas'];

export default function Receitas({ documentos: documentosCompartilhados, onAlterarDocumentos }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [documentosLocais, setDocumentosLocais] = useState(DOCUMENTOS_INICIAIS);
  const documentos = Array.isArray(documentosCompartilhados)
    ? documentosCompartilhados
    : documentosLocais;
  function alterarDocumentos(novaLista) {
    if (onAlterarDocumentos) {
      onAlterarDocumentos(novaLista);
    } else {
      setDocumentosLocais(novaLista);
    }
  }
  const [filtroAtivo, setFiltroAtivo] = useState('Todas');

  // Modal Adicionar Documento
  const [modalAdicionar, setModalAdicionar] = useState(false);
  const [novaCategoria, setNovaCategoria] = useState('Receitas');
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novoEmissor, setNovoEmissor] = useState('');
  const [novaValidade, setNovaValidade] = useState('');
  const [novaData, setNovaData] = useState('');
  const [novosDetalhes, setNovosDetalhes] = useState('');
  const [novoAlerta, setNovoAlerta] = useState(false);
  const [novoArquivo, setNovoArquivo] = useState(null);
  const inputArquivoWebRef = useRef(null);

  // Modal Visualizar Receita / Exame
  const [itemSelecionado, setItemSelecionado] = useState(null);

  function formatarData(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);
    if (numeros.length <= 2) return numeros;
    if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

  async function selecionarArquivo() {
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

        setNovoArquivo({
          uri: asset.uri,
          nome: asset.name || 'documento_medico',
          tipo: ehPdf ? 'pdf' : 'imagem',
        });
      }
    } catch (erro) {
      Alert.alert(
        'Anexar Arquivo',
        'Para selecionar arquivos no celular, instale: npx expo install expo-document-picker'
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

    setNovoArquivo({
      uri: url,
      nome: file.name,
      tipo: ehPdf ? 'pdf' : 'imagem',
    });
  }

  function fecharModalAdicionar() {
    setModalAdicionar(false);
    setNovaCategoria('Receitas');
    setNovoTitulo('');
    setNovoEmissor('');
    setNovaValidade('');
    setNovaData('');
    setNovosDetalhes('');
    setNovoAlerta(false);
    setNovoArquivo(null);
  }

  function salvarDocumento() {
    if (!novoTitulo.trim()) return;

    const badgeMap = {
      Receitas: 'RECEITA',
      Exames: 'EXAME',
      Vacinas: 'VACINA',
    };

    const novoItem = {
      id: Date.now(),
      categoria: novaCategoria,
      badge: badgeMap[novaCategoria] || 'RECEITA',
      data: novaData.length === 10 ? novaData : '03/12/2026',
      titulo: novoTitulo.trim(),
      emissor: novoEmissor.trim() || 'Médico / Unidade de Saúde',
      validade:
        novaValidade.trim() ||
        (novaCategoria === 'Exames'
          ? 'Resultado Liberado'
          : 'Documento Digitalizado'),
      destaqueAlerta: novoAlerta,
      detalhesPrescricao:
        novosDetalhes.trim() ||
        'Documento anexado pelo paciente.',
      arquivoUri: novoArquivo?.uri || null,
      arquivoNome: novoArquivo?.nome || null,
      arquivoTipo: novoArquivo?.tipo || null,
    };

    alterarDocumentos([novoItem, ...documentos]);
    fecharModalAdicionar();
  }

  function removerDocumento(id) {
    alterarDocumentos(documentos.filter((item) => item.id !== id));
  }

  function abrirPdfExterno(uri) {
    if (!uri) return;
    if (Platform.OS === 'web') {
      window.open(uri, '_blank');
    } else {
      Linking.openURL(uri);
    }
  }

  const documentosFiltrados =
    filtroAtivo === 'Todas'
      ? documentos
      : documentos.filter((doc) => doc.categoria === filtroAtivo);

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      {/* CABEÇALHO RECEITAS & EXAMES */}
      <View style={[styles.topoCard, isDesktop && styles.topoCardDesktop]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Receitas & Exames</Text>
          <Text style={styles.subtitulo}>
            Histórico unificado, validade de prescrições e impressão em PDF.
          </Text>
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
        </View>

        <TouchableOpacity
          style={styles.botaoAdicionarDoc}
          onPress={() => setModalAdicionar(true)}
        >
          <Text style={styles.botaoAdicionarDocTexto}>
            + Adicionar Documento
          </Text>
        </TouchableOpacity>
      </View>

      {/* ABAS DE FILTRO */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtrosLinha}
      >
        {FILTROS.map((filtro) => {
          const ativo = filtroAtivo === filtro;
          return (
            <TouchableOpacity
              key={filtro}
              style={[styles.filtroChip, ativo && styles.filtroChipAtivo]}
              onPress={() => setFiltroAtivo(filtro)}
            >
              <Text
                style={[
                  styles.filtroChipTexto,
                  ativo && styles.filtroChipTextoAtivo,
                ]}
              >
                {filtro}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* GRADE DE CARDS */}
      {documentosFiltrados.length === 0 ? (
        <View style={styles.vazioBox}>
          <Text style={styles.vazioTitulo}>
            Nenhum registro em "{filtroAtivo}"
          </Text>
          <Text style={styles.vazioSub}>
            Clique em "+ Adicionar Documento" para cadastrar uma nova receita,
            exame ou comprovante de vacina.
          </Text>
        </View>
      ) : (
        <View style={[styles.cardsGrid, isDesktop && styles.cardsGridDesktop]}>
          {documentosFiltrados.map((item) => (
            <View
              key={item.id}
              style={[
                styles.card,
                isDesktop && styles.cardDesktop,
                item.destaqueAlerta && styles.cardAlerta,
              ]}
            >
              <View>
                {/* Topo do card: Badge + Data + Remover */}
                <View style={styles.cardTopo}>
                  <View
                    style={[
                      styles.badgeTipo,
                      item.categoria === 'Exames'
                        ? styles.badgeExame
                        : item.categoria === 'Vacinas'
                        ? styles.badgeVacina
                        : styles.badgeReceita,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeTipoTexto,
                        item.categoria === 'Exames'
                          ? styles.badgeExameTexto
                          : item.categoria === 'Vacinas'
                          ? styles.badgeVacinaTexto
                          : styles.badgeReceitaTexto,
                      ]}
                    >
                      {item.badge}
                    </Text>
                  </View>

                  <View style={styles.cardTopoDireita}>
                    <Text style={styles.cardData}>{item.data}</Text>
                    <TouchableOpacity
                      style={styles.botaoRemoverCard}
                      onPress={() => removerDocumento(item.id)}
                    >
                      <Text style={styles.botaoRemoverCardTexto}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.cardTitulo}>{item.titulo}</Text>
                <Text style={styles.cardEmissor}>{item.emissor}</Text>

                <Text
                  style={[
                    styles.cardValidade,
                    item.destaqueAlerta
                      ? styles.cardValidadeAlerta
                      : styles.cardValidadeNormal,
                  ]}
                >
                  {item.validade}
                </Text>

                {item.arquivoNome && (
                  <Text style={styles.anexoIndicador} numberOfLines={1}>
                    📎 Anexo: {item.arquivoNome}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.botaoVisualizar}
                onPress={() => setItemSelecionado(item)}
              >
                <Text style={styles.botaoVisualizarTexto}>
                  {item.categoria === 'Exames'
                    ? 'Visualizar Exame'
                    : item.categoria === 'Vacinas'
                    ? 'Visualizar Comprovante'
                    : 'Visualizar Receita'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* MODAL 1: ADICIONAR DOCUMENTO (COM FOTO OU PDF) */}
      <Modal
        visible={modalAdicionar}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModalAdicionar}
      >
        <View style={styles.modalFundo}>
          <ScrollView contentContainerStyle={styles.modalScrollCenter}>
            <View style={styles.modalBox}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Adicionar Documento</Text>
                <TouchableOpacity onPress={fecharModalAdicionar}>
                  <Text style={styles.textoFechar}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalLabel}>Categoria</Text>
              <View style={styles.categoriasModalLinha}>
                {['Receitas', 'Exames', 'Vacinas'].map((cat) => {
                  const sel = novaCategoria === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.catModalBtn,
                        sel && styles.catModalBtnAtivo,
                      ]}
                      onPress={() => setNovaCategoria(cat)}
                    >
                      <Text
                        style={[
                          styles.catModalTexto,
                          sel && styles.catModalTextoAtivo,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.modalLabel}>Título do Documento *</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Ex.: Receita Uso Contínuo — Cardiologia"
                placeholderTextColor="#94A3B8"
                value={novoTitulo}
                onChangeText={setNovoTitulo}
              />

              <Text style={styles.modalLabel}>Médico / Laboratório</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Ex.: Dr. Roberto Almeida (CRM 98.412)"
                placeholderTextColor="#94A3B8"
                value={novoEmissor}
                onChangeText={setNovoEmissor}
              />

              <View style={styles.linhaDupla}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Data (DD/MM/AAAA)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    maxLength={10}
                    value={novaData}
                    onChangeText={(t) => setNovaData(formatarData(t))}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Validade / Status</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Ex.: Válida por 30 dias"
                    placeholderTextColor="#94A3B8"
                    value={novaValidade}
                    onChangeText={setNovaValidade}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.checkAlertaLinha}
                onPress={() => setNovoAlerta(!novoAlerta)}
              >
                <View
                  style={[
                    styles.checkbox,
                    novoAlerta && styles.checkboxAtivo,
                  ]}
                >
                  {novoAlerta && <Text style={styles.checkboxMarca}>✓</Text>}
                </View>
                <Text style={styles.checkAlertaTexto}>
                  Destacar como Controle Especial / Prazo Curto
                </Text>
              </TouchableOpacity>

              <Text style={styles.modalLabel}>
                Medicamentos / Observações da Prescrição
              </Text>
              <TextInput
                style={[styles.modalInput, { height: 74, textAlignVertical: 'top' }]}
                multiline
                placeholder="Descreva os remédios ou observações..."
                placeholderTextColor="#94A3B8"
                value={novosDetalhes}
                onChangeText={setNovosDetalhes}
              />

              <Text style={styles.modalLabel}>Anexar Foto ou PDF</Text>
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
                style={styles.areaUpload}
                onPress={selecionarArquivo}
              >
                <Text style={styles.uploadTitulo}>
                  {novoArquivo
                    ? '✓ Arquivo selecionado (trocar)'
                    : '+ Selecionar Foto ou PDF'}
                </Text>
                <Text style={styles.uploadSub}>
                  {novoArquivo
                    ? `${novoArquivo.nome} (${novoArquivo.tipo.toUpperCase()})`
                    : 'JPG, PNG ou PDF'}
                </Text>
              </TouchableOpacity>

              {novoArquivo && novoArquivo.tipo === 'imagem' && (
                <Image
                  source={{ uri: novoArquivo.uri }}
                  style={styles.previewImagem}
                  resizeMode="cover"
                />
              )}

              <View style={styles.modalBotoes}>
                <TouchableOpacity
                  style={styles.botaoCancelar}
                  onPress={fecharModalAdicionar}
                >
                  <Text style={styles.textoCancelar}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botaoSalvar}
                  onPress={salvarDocumento}
                >
                  <Text style={styles.textoSalvar}>Salvar Documento</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL 2: VISUALIZAR RECEITA / EXAME */}
      <Modal
        visible={itemSelecionado !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setItemSelecionado(null)}
      >
        <View style={styles.modalFundo}>
          <View style={[styles.modalBox, { maxWidth: 520 }]}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.modalBadgeInfo}>
                  {itemSelecionado?.badge} • {itemSelecionado?.data}
                </Text>
                <Text style={styles.modalTitulo}>
                  {itemSelecionado?.titulo}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setItemSelecionado(null)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubEmissor}>
              {itemSelecionado?.emissor}
            </Text>

            <View
              style={[
                styles.validadeBoxModal,
                itemSelecionado?.destaqueAlerta &&
                  styles.validadeBoxModalAlerta,
              ]}
            >
              <Text
                style={[
                  styles.validadeTextoModal,
                  itemSelecionado?.destaqueAlerta &&
                    styles.validadeTextoModalAlerta,
                ]}
              >
                {itemSelecionado?.validade}
              </Text>
            </View>

            <View style={styles.prescricaoBox}>
              <Text style={styles.prescricaoLabel}>
                DETALHES DO DOCUMENTO
              </Text>
              <Text style={styles.prescricaoTexto}>
                {itemSelecionado?.detalhesPrescricao}
              </Text>
            </View>

            {itemSelecionado?.arquivoUri &&
              itemSelecionado?.arquivoTipo === 'imagem' && (
                <Image
                  source={{ uri: itemSelecionado.arquivoUri }}
                  style={styles.imagemVisualizacao}
                  resizeMode="contain"
                />
              )}

            {itemSelecionado?.arquivoUri &&
              itemSelecionado?.arquivoTipo === 'pdf' && (
                <TouchableOpacity
                  style={styles.botaoAbrirPdf}
                  onPress={() => abrirPdfExterno(itemSelecionado.arquivoUri)}
                >
                  <Text style={styles.botaoAbrirPdfTexto}>
                    Abrir Arquivo PDF Anexado ({itemSelecionado.arquivoNome})
                  </Text>
                </TouchableOpacity>
              )}

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={() => setItemSelecionado(null)}
              >
                <Text style={styles.textoCancelar}>Fechar</Text>
              </TouchableOpacity>

              {Platform.OS === 'web' && (
                <TouchableOpacity
                  style={[styles.botaoSalvar, { backgroundColor: '#1E467A' }]}
                  onPress={() => window.print()}
                >
                  <Text style={styles.textoSalvar}>Imprimir / PDF</Text>
                </TouchableOpacity>
              )}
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
  botaoAdicionarDoc: {
    alignSelf: 'flex-start',
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  botaoAdicionarDocTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  /* Filtros */
  filtrosLinha: {
    flexDirection: 'row',
    gap: 8,
  },
  filtroChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  filtroChipAtivo: {
    backgroundColor: '#13294B',
    borderColor: '#13294B',
  },
  filtroChipTexto: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  filtroChipTextoAtivo: {
    color: '#FFFFFF',
  },

  /* Grid de Cards */
  cardsGrid: {
    gap: 14,
  },
  cardsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
  },
  cardDesktop: {
    width: '48.8%',
  },
  cardAlerta: {
    borderColor: '#FCD34D',
    borderWidth: 1.5,
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTopoDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeTipo: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeReceita: {
    backgroundColor: '#DBEAFE',
  },
  badgeExame: {
    backgroundColor: '#E0E7FF',
  },
  badgeVacina: {
    backgroundColor: '#DCFCE7',
  },
  badgeTipoTexto: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  badgeReceitaTexto: {
    color: '#1D4ED8',
  },
  badgeExameTexto: {
    color: '#4338CA',
  },
  badgeVacinaTexto: {
    color: '#15803D',
  },
  cardData: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  botaoRemoverCard: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoRemoverCardTexto: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  cardTitulo: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardEmissor: {
    color: '#475569',
    fontSize: 13,
    marginBottom: 8,
  },
  cardValidade: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
  },
  cardValidadeNormal: {
    color: '#15803D',
  },
  cardValidadeAlerta: {
    color: '#D97706',
  },
  anexoIndicador: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 10,
  },
  botaoVisualizar: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 4,
  },
  botaoVisualizarTexto: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },

  /* Estado vazio */
  vazioBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  vazioTitulo: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  vazioSub: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
  },

  /* Modais */
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalScrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  modalBadgeInfo: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 2,
  },
  modalTitulo: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
  },
  textoFechar: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '700',
  },
  modalSubEmissor: {
    color: '#475569',
    fontSize: 13,
    marginBottom: 12,
  },
  validadeBoxModal: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  validadeBoxModalAlerta: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  validadeTextoModal: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '800',
  },
  validadeTextoModalAlerta: {
    color: '#D97706',
  },
  prescricaoBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  prescricaoLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 6,
  },
  prescricaoTexto: {
    color: '#1E293B',
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
  imagemVisualizacao: {
    width: '100%',
    height: 240,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    marginBottom: 12,
  },
  botaoAbrirPdf: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  botaoAbrirPdfTexto: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '800',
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
  categoriasModalLinha: {
    flexDirection: 'row',
    gap: 8,
  },
  catModalBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  catModalBtnAtivo: {
    backgroundColor: '#13294B',
    borderColor: '#13294B',
  },
  catModalTexto: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  catModalTextoAtivo: {
    color: '#FFFFFF',
  },
  linhaDupla: {
    flexDirection: 'row',
    gap: 10,
  },
  checkAlertaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxAtivo: {
    backgroundColor: '#D97706',
    borderColor: '#D97706',
  },
  checkboxMarca: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  checkAlertaTexto: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  areaUpload: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  uploadTitulo: {
    color: '#1D4ED8',
    fontSize: 13,
    fontWeight: '800',
  },
  uploadSub: {
    color: '#475569',
    fontSize: 11,
    marginTop: 3,
  },
  previewImagem: {
    width: '100%',
    height: 110,
    borderRadius: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  modalBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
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