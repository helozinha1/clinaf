import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Text, { TextInput } from './AccessibleText';

import { api, getToken } from '../services/api';

const API_URL =
  'https://api.geoapify.com/v2/places?categories=healthcare.hospital,healthcare.clinic_or_praxis&filter=circle:-46.9961,-22.9707,5000&bias=proximity:-46.9961,-22.9707&limit=20&apiKey=3b062f15c9d84720b9bf0403a96f0163';

const ESPECIALIDADES = [
  'Clínico Geral',
  'Cardiologia',
  'Ortopedia',
  'Dermatologia',
  'Oftalmologia',
  'Ginecologia',
  'Pediatria',
];

const HORARIOS = ['08:30', '09:30', '10:30', '14:00', '15:30', '16:30'];

const CLINICAS_FALLBACK = [];

function formatarDataBr(dataHora) {
  if (!dataHora) return '';
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) return '';
  const d = String(data.getDate()).padStart(2, '0');
  const m = String(data.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${data.getFullYear()}`;
}

function formatarHorario(dataHora) {
  if (!dataHora) return '--:--';
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) return '--:--';
  const h = String(data.getHours()).padStart(2, '0');
  const m = String(data.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function montarDataHoraIso(dataBr, horaStr) {
  const match = String(dataBr || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const [h = '08', m = '30'] = String(horaStr || '08:30').split(':');
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}T${h.padStart(2, '0')}:${m.padStart(2, '0')}:00-03:00`;
  }
  return new Date().toISOString();
}

function mapearConsulta(c) {
  return {
    id: c.id,
    especialidade: (c.especialidade || 'CONSULTA').toUpperCase(),
    clinica: c.clinica || c.medico || 'Clínica',
    endereco: c.endereco_clinica || '',
    data: formatarDataBr(c.data_hora),
    horario: formatarHorario(c.data_hora),
  };
}

export default function Consultas({ usuario }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;

  const [consultasAgendadas, setConsultasAgendadas] = useState([]);

  const [clinicasDisponiveis, setClinicasDisponiveis] = useState([]);
  const [carregandoClinicas, setCarregandoClinicas] = useState(true);
  const [scrollPaiAtivo, setScrollPaiAtivo] = useState(true);

  const [cep, setCep] = useState(usuario?.cep || '');
  const [regiaoAtual, setRegiaoAtual] = useState('');
  const [cidadeUf, setCidadeUf] = useState('');

  const [especialidade, setEspecialidade] = useState('Clínico Geral');
  const [dataConsulta, setDataConsulta] = useState('05/12/2026');
  const [horario, setHorario] = useState('08:30');

  const [modalEspecialidade, setModalEspecialidade] = useState(false);
  const [modalHorario, setModalHorario] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  useEffect(() => {
    carregarClinicasGeoapify(API_URL);
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    let ativo = true;

    async function carregarConsultas() {
      try {
        const dados = await api.consultas.listar('agendada');
        if (ativo && Array.isArray(dados)) {
          setConsultasAgendadas(dados.map(mapearConsulta));
        }
      } catch (erro) {
        console.error('Erro ao carregar consultas:', erro);
      }
    }

    carregarConsultas();
    return () => {
      ativo = false;
    };
  }, []);

  function formatarDistancia(metros) {
    if (typeof metros !== 'number') return 'Próxima';
    if (metros < 1000) return `A ${Math.round(metros)} m`;
    const km = (metros / 1000).toFixed(1).replace('.', ',');
    return `A ${km} km`;
  }

  function formatarTipoUnidade(categories = []) {
    if (categories.includes('healthcare.hospital'))
      return 'Hospital / Pronto Atendimento';
    return 'Clínica / Unidade de Saúde';
  }

  async function carregarClinicasGeoapify(url) {
    setCarregandoClinicas(true);
    try {
      const resposta = await fetch(url);
      const dados = await resposta.json();

      if (dados && Array.isArray(dados.features) && dados.features.length > 0) {
        const formatadas = dados.features
          .filter((item) => item.properties?.name)
          .map((item, idx) => {
            const props = item.properties;
            const rua = props.street
              ? `${props.street}${props.housenumber ? `, ${props.housenumber}` : ''}`
              : props.address_line2 || 'Endereço local';

            return {
              id: props.place_id || idx + 1,
              tipo: formatarTipoUnidade(props.categories),
              distancia: formatarDistancia(props.distance),
              nome: props.name,
              endereco: rua,
            };
          });

        setClinicasDisponiveis(
          formatadas.length > 0 ? formatadas : CLINICAS_FALLBACK
        );
      } else {
        setClinicasDisponiveis(CLINICAS_FALLBACK);
      }
    } catch (erro) {
      setClinicasDisponiveis(CLINICAS_FALLBACK);
    } finally {
      setCarregandoClinicas(false);
    }
  }

  function formatarCep(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);
    if (numeros.length <= 5) return numeros;
    return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
  }

  function formatarData(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);
    if (numeros.length <= 2) return numeros;
    if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

  async function buscarCep() {
    const limpo = cep.replace(/\D/g, '');
    if (limpo.length !== 8) {
      if (Platform.OS !== 'web') {
        Alert.alert('CEP inválido', 'Digite um CEP completo com 8 números.');
      }
      return;
    }

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
      const dados = await resposta.json();
      if (!dados.erro) {
        const bairro = dados.bairro || 'Centro';
        setRegiaoAtual(`${bairro} — ${dados.localidade}/${dados.uf}`);
        setCidadeUf(`${bairro}, ${dados.localidade}/${dados.uf}`);

        const geoRes = await fetch(
          `https://api.geoapify.com/v1/geocode/search?postcode=${limpo}&country=Brazil&apiKey=3b062f15c9d84720b9bf0403a96f0163`
        );
        const geoDados = await geoRes.json();
        const coords = geoDados?.features?.[0]?.geometry?.coordinates;

        if (coords && coords.length === 2) {
          const [lon, lat] = coords;
          const novaUrl = `https://api.geoapify.com/v2/places?categories=healthcare.hospital,healthcare.clinic_or_praxis&filter=circle:${lon},${lat},5000&bias=proximity:${lon},${lat}&limit=20&apiKey=3b062f15c9d84720b9bf0403a96f0163`;
          carregarClinicasGeoapify(novaUrl);
        } else {
          carregarClinicasGeoapify(API_URL);
        }
      } else {
        setRegiaoAtual(`CEP ${cep} — Região Localizada`);
      }
    } catch (e) {
      setRegiaoAtual(`CEP ${cep} — Região Localizada`);
    }
  }

  async function agendarNaClinica(clinica) {
    const dataFinal = dataConsulta.length === 10 ? dataConsulta : '05/12/2026';
    const enderecoFinal = cidadeUf
      ? `${clinica.endereco} - ${cidadeUf.replace(', ', '/')}`
      : clinica.endereco;

    if (getToken()) {
      try {
        const criada = await api.consultas.criar({
          especialidade,
          clinica: clinica.nome,
          endereco_clinica: enderecoFinal,
          data_hora: montarDataHoraIso(dataFinal, horario),
        });
        setConsultasAgendadas((atual) => [mapearConsulta(criada), ...atual]);
        setMensagemSucesso(
          `Consulta de ${especialidade} agendada em ${clinica.nome} (${dataFinal} às ${horario}).`
        );
        setTimeout(() => setMensagemSucesso(''), 4000);
      } catch (erro) {
        console.error('Erro ao agendar consulta:', erro);
      }
      return;
    }

    const novaConsulta = {
      id: Date.now(),
      especialidade: especialidade.toUpperCase(),
      clinica: clinica.nome,
      endereco: enderecoFinal,
      data: dataFinal,
      horario: horario,
    };

    setConsultasAgendadas([novaConsulta, ...consultasAgendadas]);
    setMensagemSucesso(
      `Consulta de ${especialidade} agendada em ${clinica.nome} (${dataFinal} às ${horario}).`
    );
    setTimeout(() => setMensagemSucesso(''), 4000);
  }

  async function cancelarConsulta(id) {
    if (getToken()) {
      try {
        await api.consultas.excluir(id);
        setConsultasAgendadas((atual) => atual.filter((c) => c.id !== id));
      } catch (erro) {
        console.error('Erro ao cancelar consulta:', erro);
      }
      return;
    }

    setConsultasAgendadas(consultasAgendadas.filter((c) => c.id !== id));
  }

  return (
    <ScrollView
      contentContainerStyle={styles.conteudo}
      scrollEnabled={isDesktop ? true : scrollPaiAtivo}
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="always"
    >
      <View style={styles.topoCard}>
        <Text style={styles.titulo}>Consultas & Clínicas Próximas</Text>
        <Text style={styles.subtitulo}>
          Acompanhe suas consultas marcadas ou busque clínicas perto do seu CEP.
        </Text>
      </View>

      {mensagemSucesso ? (
        <View style={styles.alertaSucesso}>
          <Text style={styles.alertaSucessoTexto}>✓ {mensagemSucesso}</Text>
        </View>
      ) : null}

      <View style={[styles.corpoGrid, isDesktop && styles.corpoGridDesktop]}>
        <View style={[styles.colunaEsquerda, isDesktop && { flex: 0.72 }]}>
          <Text style={styles.secaoMiniTitulo}>MINHAS CONSULTAS AGENDADAS</Text>

          {consultasAgendadas.length === 0 ? (
            <View style={styles.vazioCard}>
              <Text style={styles.vazioTexto}>
                Nenhuma consulta agendada no momento.
              </Text>
            </View>
          ) : (
            <ScrollView
              style={[
                styles.scrollConsultas,
                !isDesktop && styles.scrollConsultasMobile,
              ]}
              contentContainerStyle={styles.listaAgendadas}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="always"
              showsVerticalScrollIndicator={true}
              onScrollBeginDrag={() => !isDesktop && setScrollPaiAtivo(false)}
              onScrollEndDrag={() => !isDesktop && setScrollPaiAtivo(true)}
            >
              {consultasAgendadas.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.consultaCard,
                    isDesktop && styles.consultaCardDesktop,
                  ]}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.consultaEsp}>
                      {item.especialidade}
                    </Text>
                    <Text style={styles.consultaClinica}>{item.clinica}</Text>
                    <Text style={styles.consultaEndereco}>{item.endereco}</Text>
                    <Text style={styles.consultaDataHora}>
                      Data: {item.data} às {item.horario}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.botaoCancelar,
                      !isDesktop && styles.botaoCancelarMobile,
                    ]}
                    onPress={() => cancelarConsulta(item.id)}
                  >
                    <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={[styles.painelAgendar, isDesktop && { flex: 1.28 }]}>
          <Text style={styles.secaoMiniTitulo}>
            AGENDAR NOVA CONSULTA PELO CEP
          </Text>

          <View style={[styles.formLinha, isDesktop && styles.formLinhaDesktop]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Seu CEP para localizar clínicas</Text>
              <View style={styles.cepInputBox}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={cep}
                  onChangeText={(t) => setCep(formatarCep(t))}
                  keyboardType="numeric"
                  maxLength={9}
                  placeholder="00000-000"
                  placeholderTextColor="#94A3B8"
                />
                <TouchableOpacity
                  style={styles.botaoBuscar}
                  onPress={buscarCep}
                >
                  <Text style={styles.botaoBuscarTexto}>Buscar</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.regiaoTexto}>
                Região atual: {regiaoAtual}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Especialidade Médica</Text>
              <TouchableOpacity
                style={styles.selectBox}
                onPress={() => setModalEspecialidade(true)}
              >
                <Text style={styles.selectTexto}>{especialidade}</Text>
                <Text style={styles.selectSeta}>⌄</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.formLinha, isDesktop && styles.formLinhaDesktop]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Data da Consulta</Text>
              <TextInput
                style={styles.input}
                value={dataConsulta}
                onChangeText={(t) => setDataConsulta(formatarData(t))}
                keyboardType="numeric"
                maxLength={10}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Horário</Text>
              <TouchableOpacity
                style={styles.selectBox}
                onPress={() => setModalHorario(true)}
              >
                <Text style={styles.selectTexto}>{horario}</Text>
                <Text style={styles.selectSeta}>⌄</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.clinicasSubtitulo}>
            Clínicas e hospitais disponíveis ordenados por distância (
            {clinicasDisponiveis.length}):
          </Text>

          {carregandoClinicas ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color="#13294B" />
              <Text style={styles.loadingTexto}>
                Buscando clínicas próximas...
              </Text>
            </View>
          ) : (
            <ScrollView
              style={[
                styles.scrollClinicas,
                !isDesktop && styles.scrollClinicasMobile,
              ]}
              contentContainerStyle={styles.scrollClinicasConteudo}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="always"
              showsVerticalScrollIndicator={true}
              onScrollBeginDrag={() => !isDesktop && setScrollPaiAtivo(false)}
              onScrollEndDrag={() => !isDesktop && setScrollPaiAtivo(true)}
            >
              <View
                style={[
                  styles.clinicasGrid,
                  isDesktop && styles.clinicasGridDesktop,
                ]}
              >
                {clinicasDisponiveis.map((clinica) => (
                  <View
                    key={clinica.id}
                    style={[
                      styles.clinicaCard,
                      isDesktop && styles.clinicaCardDesktop,
                    ]}
                  >
                    <View>
                      <View style={styles.clinicaTopo}>
                        <Text style={styles.clinicaTipo} numberOfLines={1}>
                          {clinica.tipo}
                        </Text>
                        <View style={styles.distanciaBadge}>
                          <Text style={styles.distanciaTexto}>
                            {clinica.distancia}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.clinicaNome}>{clinica.nome}</Text>
                      <Text style={styles.clinicaEndereco}>
                        {clinica.endereco} • {cidadeUf}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.botaoAgendarClinica}
                      onPress={() => agendarNaClinica(clinica)}
                    >
                      <Text style={styles.botaoAgendarClinicaTexto}>
                        Agendar nesta Clínica
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>
      </View>

      <Modal
        visible={modalEspecialidade}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalEspecialidade(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Selecione a Especialidade</Text>
              <TouchableOpacity onPress={() => setModalEspecialidade(false)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            {ESPECIALIDADES.map((esp) => {
              const selecionada = esp === especialidade;
              return (
                <TouchableOpacity
                  key={esp}
                  style={[
                    styles.opcaoModal,
                    selecionada && styles.opcaoModalAtiva,
                  ]}
                  onPress={() => {
                    setEspecialidade(esp);
                    setModalEspecialidade(false);
                  }}
                >
                  <Text
                    style={[
                      styles.opcaoModalTexto,
                      selecionada && styles.opcaoModalTextoAtivo,
                    ]}
                  >
                    {esp}
                  </Text>
                  {selecionada && <Text style={styles.checkIcon}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalHorario}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalHorario(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Selecione o Horário</Text>
              <TouchableOpacity onPress={() => setModalHorario(false)}>
                <Text style={styles.textoFechar}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.horariosGrid}>
              {HORARIOS.map((hr) => {
                const selecionado = hr === horario;
                return (
                  <TouchableOpacity
                    key={hr}
                    style={[
                      styles.horarioChip,
                      selecionado && styles.horarioChipAtivo,
                    ]}
                    onPress={() => {
                      setHorario(hr);
                      setModalHorario(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.horarioChipTexto,
                        selecionado && styles.horarioChipTextoAtivo,
                      ]}
                    >
                      {hr}
                    </Text>
                  </TouchableOpacity>
                );
              })}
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
    gap: 16,
  },
  topoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
  alertaSucesso: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderRadius: 12,
    padding: 12,
  },
  alertaSucessoTexto: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: '700',
  },
  corpoGrid: {
    gap: 16,
  },
  corpoGridDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  secaoMiniTitulo: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  colunaEsquerda: {},
  listaAgendadas: {
    gap: 10,
    paddingBottom: 4,
  },
  scrollConsultas: {
    height: 320,
    maxHeight: 320,
  },
  scrollConsultasMobile: {
    height: 360,
    maxHeight: 360,
  },
  consultaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    borderLeftColor: '#1E824C',
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  consultaCardDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  consultaEsp: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  consultaClinica: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  consultaEndereco: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  consultaDataHora: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6,
  },
  botaoCancelar: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  botaoCancelarTexto: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  botaoCancelarMobile: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  vazioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  vazioTexto: {
    color: '#64748B',
    fontSize: 13,
  },
  painelAgendar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formLinha: {
    gap: 12,
    marginBottom: 14,
  },
  formLinhaDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  label: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  cepInputBox: {
    flexDirection: 'row',
    gap: 8,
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
    fontWeight: '600',
  },
  botaoBuscar: {
    backgroundColor: '#13294B',
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoBuscarTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  regiaoTexto: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  selectBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectTexto: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '600',
  },
  selectSeta: {
    color: '#475569',
    fontSize: 16,
    fontWeight: '700',
    marginTop: -4,
  },
  clinicasSubtitulo: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 12,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 28,
  },
  loadingTexto: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '600',
  },
  scrollClinicas: {
    maxHeight: 420,
  },
  scrollClinicasMobile: {
    height: 420,
    maxHeight: 420,
  },
  scrollClinicasConteudo: {
    paddingBottom: 8,
  },
  clinicasGrid: {
    gap: 12,
  },
  clinicasGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  clinicaCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 14,
    justifyContent: 'space-between',
  },
  clinicaCardDesktop: {
    width: '48.5%',
  },
  clinicaTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  clinicaTipo: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  distanciaBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  distanciaTexto: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '800',
  },
  clinicaNome: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  clinicaEndereco: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 14,
    lineHeight: 17,
  },
  botaoAgendarClinica: {
    backgroundColor: '#1E824C',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  botaoAgendarClinicaTexto: {
    color: '#FFFFFF',
    fontSize: 13,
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
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitulo: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  textoFechar: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '700',
  },
  opcaoModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: '#F8FAFC',
  },
  opcaoModalAtiva: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  opcaoModalTexto: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: '600',
  },
  opcaoModalTextoAtivo: {
    color: '#1D4ED8',
    fontWeight: '800',
  },
  checkIcon: {
    color: '#1D4ED8',
    fontSize: 14,
    fontWeight: '800',
  },
  horariosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  horarioChip: {
    width: '30.5%',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  horarioChipAtivo: {
    backgroundColor: '#13294B',
    borderColor: '#13294B',
  },
  horarioChipTexto: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
  },
  horarioChipTextoAtivo: {
    color: '#FFFFFF',
  },
});