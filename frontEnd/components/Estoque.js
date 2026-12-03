import { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
<<<<<<< HEAD
import { PRODUTOS } from '../data/mockData';
import { api, getToken } from '../services/api';

function mapearMedicamento(med) {
  return {
    id: med.id,
    nome: med.dosagem ? `${med.nome} ${med.dosagem}` : med.nome,
    horario:
      Array.isArray(med.horarios) && med.horarios.length > 0
        ? med.horarios[0]
        : '08:00',
    quantidade: med.estoque_atual ?? 0,
    minimo: med.estoque_minimo ?? 5,
    descricao: med.instrucoes || '',
  };
}

export default function Estoque() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [listaProdutos, setListaProdutos] = useState(getToken() ? [] : PRODUTOS);
=======
import Text, { TextInput } from './AccessibleText';
export default function Estoque({ remedios, onAlterarRemedios }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [listaProdutosLocal, setListaProdutosLocal] = useState([]);
  const possuiRemediosCompartilhados = Array.isArray(remedios);
  const listaProdutos = possuiRemediosCompartilhados
    ? remedios.map((item) => ({
        ...item,
        nome: item.nome,
        horario: item.horario || item.hora || '08:00',
        quantidade: item.quantidade ?? item.restam ?? 0,
        descricao: item.descricao || item.instrucao,
      }))
    : listaProdutosLocal;
  const alterarLista = (novaLista) => {
    if (possuiRemediosCompartilhados) {
      onAlterarRemedios?.(
        novaLista.map((item) => ({
          ...item,
          hora: item.horario || item.hora,
          horario: item.horario || item.hora,
          instrucao: item.descricao || item.instrucao,
          descricao: item.descricao || item.instrucao,
          restam: item.quantidade ?? item.restam ?? 0,
          quantidade: item.quantidade ?? item.restam ?? 0,
        }))
      );
    } else {
      setListaProdutosLocal(novaLista);
    }
  };
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
  const [modalVisivel, setModalVisivel] = useState(false);

  const [nome, setNome] = useState('');
  const [horario, setHorario] = useState('20:00');
  const [quantidade, setQuantidade] = useState('30');
  const [instrucao, setInstrucao] = useState('');

  const [remedioReposicao, setRemedioReposicao] = useState(null);
  const [qtdReposicao, setQtdReposicao] = useState('30');

  useEffect(() => {
    if (!getToken()) return;
    let ativo = true;

    async function carregarMedicamentos() {
      try {
        const dados = await api.medicamentos.listar();
        if (ativo && Array.isArray(dados)) {
          setListaProdutos(dados.map(mapearMedicamento));
        }
      } catch (erro) {
        console.error('Erro ao carregar medicamentos:', erro);
      }
    }

    carregarMedicamentos();
    return () => {
      ativo = false;
    };
  }, []);

  function fecharModal() {
    setModalVisivel(false);
    setNome('');
    setHorario('20:00');
    setQuantidade('30');
    setInstrucao('');
  }

  async function adicionarRemedio() {
    if (!nome.trim()) return;

    if (getToken()) {
      try {
        const criado = await api.medicamentos.criar({
          nome: nome.trim(),
          estoque_atual: Number(quantidade) || 0,
          estoque_minimo: 5,
          horarios: [horario.trim() || '08:00'],
          instrucoes: instrucao.trim() || 'Uso conforme orientação médica',
        });
        setListaProdutos((atual) => [mapearMedicamento(criado), ...atual]);
        fecharModal();
      } catch (erro) {
        console.error('Erro ao cadastrar medicamento:', erro);
      }
      return;
    }

    const novoRemedio = {
      id: Date.now(),
      nome: nome.trim(),
      horario: horario.trim() || '08:00',
      quantidade: Number(quantidade) || 0,
      minimo: 5,
      descricao: instrucao.trim() || 'Uso conforme orientação médica',
    };

    alterarLista([...listaProdutos, novoRemedio]);
    fecharModal();
  }

  function abrirModalReposicao(produto) {
    setRemedioReposicao(produto);
    setQtdReposicao('30');
  }

<<<<<<< HEAD
  async function excluirRemedio(id) {
    if (getToken()) {
      try {
        await api.medicamentos.excluir(id);
        setListaProdutos((atual) => atual.filter((item) => item.id !== id));
      } catch (erro) {
        console.error('Erro ao excluir medicamento:', erro);
      }
      return;
    }

    const atualizada = listaProdutos.filter((item) => item.id !== id);
    setListaProdutos([...atualizada]);
=======
  function excluirRemedio(id) {
    alterarLista(listaProdutos.filter((item) => item.id !== id));
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
  }

  function fecharModalReposicao() {
    setRemedioReposicao(null);
    setQtdReposicao('30');
  }

  async function confirmarReposicao() {
    if (!remedioReposicao) return;
    const qtdExtra = Number(qtdReposicao) || 0;
    if (qtdExtra <= 0) return;

    const novaQuantidade = (remedioReposicao.quantidade || 0) + qtdExtra;

    if (getToken()) {
      try {
        const atualizado = await api.medicamentos.atualizar(
          remedioReposicao.id,
          { estoque_atual: novaQuantidade }
        );
        setListaProdutos((atual) =>
          atual.map((item) =>
            item.id === remedioReposicao.id
              ? mapearMedicamento(atualizado)
              : item
          )
        );
        fecharModalReposicao();
      } catch (erro) {
        console.error('Erro ao repor estoque:', erro);
      }
      return;
    }

    const atualizada = listaProdutos.map((item) => {
      if (item.id === remedioReposicao.id) {
        item.quantidade = novaQuantidade;
      }
      return item;
    });

    alterarLista(atualizada);
    fecharModalReposicao();
  }

  async function reporRapido(id, qtdExtra) {
    const alvo = listaProdutos.find((item) => item.id === id);
    if (!alvo) return;
    const novaQuantidade = (alvo.quantidade || 0) + qtdExtra;

    if (getToken()) {
      try {
        const atualizado = await api.medicamentos.atualizar(id, {
          estoque_atual: novaQuantidade,
        });
        setListaProdutos((atual) =>
          atual.map((item) =>
            item.id === id ? mapearMedicamento(atualizado) : item
          )
        );
      } catch (erro) {
        console.error('Erro ao repor estoque:', erro);
      }
      return;
    }

    const atualizada = listaProdutos.map((item) => {
      if (item.id === id) {
        item.quantidade = novaQuantidade;
      }
      return item;
    });
    alterarLista(atualizada);
  }

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <View style={[styles.topoHeader, isDesktop && styles.topoHeaderDesktop]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Meus Remédios & Estoque</Text>
          <Text style={styles.subtitulo}>
            Controle de comprimidos restantes na caixa e reposição personalizada.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoNovo}
          onPress={() => setModalVisivel(true)}
        >
          <Text style={styles.botaoNovoTexto}>+ Novo Remédio</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.listaCards, isDesktop && styles.gridDesktop]}>
        {listaProdutos.map((produto) => {
          const acabou = produto.quantidade === 0;
          const acabando = produto.quantidade > 0 && produto.quantidade < 10;
          const progresso = Math.min((produto.quantidade / 30) * 100, 100);

          return (
            <View
              key={produto.id}
              style={[
                styles.card,
                isDesktop && styles.cardDesktop,
                acabando && styles.cardAlerta,
                acabou && styles.cardAcabou,
              ]}
            >
              <View style={styles.cardTopo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nome}>{produto.nome}</Text>
                  <Text style={styles.detalhes}>
                    Horário: {produto.horario || '08:00'}
                    {produto.descricao ? ` • ${produto.descricao}` : ''}
                  </Text>
                </View>

                {acabando && (
                  <View style={styles.badgeAcabando}>
                    <Text style={styles.badgeAcabandoTexto}>ACABANDO</Text>
                  </View>
                )}

                {acabou && (
                  <View style={styles.badgeAcabou}>
                    <Text style={styles.badgeAcabouTexto}>ACABOU</Text>
                  </View>
                )}
              </View>

              <View style={styles.estoqueLinha}>
                <Text style={styles.estoqueLabel}>Estoque atual:</Text>
                <Text
                  style={[
                    styles.estoqueValor,
                    acabando && styles.estoqueValorAlerta,
                    acabou && styles.estoqueValorAcabou,
                  ]}
                >
                  {produto.quantidade} comprimidos
                </Text>
              </View>

              <View style={styles.barraFundo}>
                <View
                  style={[
                    styles.barraPreenchimento,
                    { width: `${progresso}%` },
                    acabando && styles.barraAlerta,
                    acabou && styles.barraAcabou,
                  ]}
                />
              </View>

              <View style={styles.botoesAcao}>
                <TouchableOpacity
                  style={styles.botaoRepor}
                  onPress={() => abrirModalReposicao(produto)}
                >
                  <Text style={styles.botaoReporTexto}>
                    + Adicionar Comprimidos
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoExcluir}
                  onPress={() => excluirRemedio(produto.id)}
                >
                  <Text style={styles.botaoExcluirTexto}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      <Modal
        visible={modalVisivel}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModal}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Cadastrar Novo Remédio</Text>
              <TouchableOpacity onPress={fecharModal} style={styles.botaoFechar}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Nome e Dosagem *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Metformina 850mg"
              placeholderTextColor="#94A3B8"
              value={nome}
              onChangeText={setNome}
            />

            <View style={styles.linhaDupla}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Horário *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="20:00"
                  placeholderTextColor="#94A3B8"
                  value={horario}
                  onChangeText={setHorario}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Qtd. na Caixa *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="30"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={quantidade}
                  onChangeText={setQuantidade}
                />
              </View>
            </View>

            <Text style={styles.label}>Instrução de Uso</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 1 comprimido após o jantar"
              placeholderTextColor="#94A3B8"
              value={instrucao}
              onChangeText={setInstrucao}
            />

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={fecharModal}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoSalvar}
                onPress={adicionarRemedio}
              >
                <Text style={styles.textoSalvar}>Salvar Remédio</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={remedioReposicao !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModalReposicao}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.tagReposicao}>REPOSIÇÃO DE ESTOQUE</Text>
                <Text style={styles.modalTitulo}>
                  {remedioReposicao?.nome}
                </Text>
              </View>
              <TouchableOpacity
                onPress={fecharModalReposicao}
                style={styles.botaoFechar}
              >
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.textoSaldo}>
              Saldo atual:{' '}
              <Text style={{ fontWeight: '800', color: '#0F172A' }}>
                {remedioReposicao?.quantidade ?? 0}
              </Text>{' '}
              comprimido(s). Digite quantos comprimidos deseja somar ao estoque:
            </Text>

            <View style={styles.atalhosLinha}>
              {['10', '15', '30', '60'].map((valor) => (
                <TouchableOpacity
                  key={valor}
                  style={[
                    styles.botaoAtalho,
                    qtdReposicao === valor && styles.botaoAtalhoAtivo,
                  ]}
                  onPress={() => setQtdReposicao(valor)}
                >
                  <Text
                    style={[
                      styles.textoAtalho,
                      qtdReposicao === valor && styles.textoAtalhoAtivo,
                    ]}
                  >
                    +{valor}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Quantidade exata de comprimidos *</Text>
            <TextInput
              style={styles.inputDestaque}
              keyboardType="numeric"
              value={qtdReposicao}
              onChangeText={setQtdReposicao}
            />

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={fecharModalReposicao}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoSalvar}
                onPress={confirmarReposicao}
              >
                <Text style={styles.textoSalvar}>Somar ao Estoque</Text>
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
  },
  topoHeader: {
    marginBottom: 18,
    gap: 12,
  },
  topoHeaderDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titulo: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '800',
  },
  subtitulo: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 4,
  },
  botaoNovo: {
    alignSelf: 'flex-start',
    backgroundColor: '#1E467A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  botaoNovoTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  listaCards: {
    gap: 12,
  },
  gridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardDesktop: {
    width: '48.8%',
  },
  cardAlerta: {
    borderColor: '#FACC15',
    backgroundColor: '#FEFCE8',
  },
  cardAcabou: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  nome: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  detalhes: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  badgeAcabando: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeAcabandoTexto: {
    color: '#A16207',
    fontSize: 10,
    fontWeight: '800',
  },
  badgeAcabou: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeAcabouTexto: {
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '800',
  },
  estoqueLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  estoqueLabel: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  estoqueValor: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '800',
  },
  estoqueValorAlerta: {
    color: '#cea211',
  },
  estoqueValorAcabou: {
    color: '#DC2626',
  },
  barraFundo: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 14,
  },
  barraPreenchimento: {
    height: '100%',
    backgroundColor: '#15803D',
  },
  barraAlerta: {
    backgroundColor: '#EA580C',
  },
  barraAcabou: {
    backgroundColor: '#DC2626',
  },
  botoesAcao: {
    flexDirection: 'row',
    gap: 8,
  },
  botaoRepor: {
    flex: 1,
    backgroundColor: '#1E467A',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  botaoReporTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  botaoCaixa: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  botaoCaixaTexto: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '700',
  },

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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tagReposicao: {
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
  botaoFechar: {
    padding: 4,
  },
  textoFechar: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '700',
  },
  textoSaldo: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  atalhosLinha: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },

  botaoExcluir: {
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoExcluirTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  botaoAtalho: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  botaoAtalhoAtivo: {
    backgroundColor: '#DBEAFE',
    borderColor: '#3B82F6',
  },
  textoAtalho: {
    color: '#1E3A8A',
    fontSize: 13,
    fontWeight: '700',
  },
  textoAtalhoAtivo: {
    color: '#1D4ED8',
  },
  label: {
    color: '#1E293B',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 10,
  },
  linhaDupla: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0F172A',
    fontSize: 14,
  },
  inputDestaque: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderRadius: 10,
    paddingVertical: 12,
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  modalBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
  botaoCancelar: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  textoCancelar: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  botaoSalvar: {
    flex: 1,
    backgroundColor: '#1E824C',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  textoSalvar: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});