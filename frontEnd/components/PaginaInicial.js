import { useState, useEffect } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Text from './AccessibleText';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';
import Consultas from './Consultas';
import Perfil from './Perfil';
import Navbar from '../components/Navbar';
import Footer from '../components/footer';
import Receitas from './Receitas';
import Estoque from './Estoque';
import { api, getToken } from '../services/api';

function formatarProximaConsulta(consultas) {
  if (!Array.isArray(consultas) || consultas.length === 0) {
    return 'Nenhuma consulta agendada';
  }
  const agora = Date.now();
  const ordenadas = [...consultas].sort(
    (a, b) => new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime()
  );
  const proxima =
    ordenadas.find((c) => new Date(c.data_hora).getTime() >= agora) ||
    ordenadas[0];
  const data = new Date(proxima.data_hora);
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${proxima.especialidade} • ${dia}/${mes}`;
}

export default function PaginaInicial({
  usuario,
  onSair,
  fatorFonte = 1,
  onDiminuirFonte,
  onNormalizarFonte,
  onAumentarFonte,
}) {
  const [aba, setAba] = useState('inicio');
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

<<<<<<< HEAD
  const autenticado = Boolean(getToken());

  const [remedios, setRemedios] = useState(
    autenticado
      ? []
      : [
          {
            id: 1,
            hora: '08:00',
            nome: 'Losartana Potássica 50mg',
            instrucao: '1 comprimido em jejum',
            restam: 18,
            tomado: false,
          },
          {
            id: 2,
            hora: '12:00',
            nome: 'Vitamina D3 2.000 UI',
            instrucao: '1 cápsula junto ao almoço',
            restam: 24,
            tomado: true,
          },
          {
            id: 3,
            hora: '20:00',
            nome: 'Sinvastatina 20mg',
            instrucao: '1 comprimido após o jantar',
            restam: 3,
            tomado: false,
          },
        ]
  );

  const [tipoSanguineo, setTipoSanguineo] = useState(
    usuario?.sangue || usuario?.tipo_sanguineo || (autenticado ? '—' : 'O+')
  );
  const [alergiasResumo, setAlergiasResumo] = useState(
    autenticado
      ? 'Carregando...'
      : 'Dipirona Sódica, Penicilina, Poeira / Ácaros'
  );
  const [contatoEmergencia, setContatoEmergencia] = useState(
    usuario?.emergencia ||
      (autenticado ? 'Não informado' : 'Maria (19) 99812-4410')
  );
  const [proximaConsultaTexto, setProximaConsultaTexto] = useState(
    autenticado ? 'Carregando...' : 'Cardiologia • 02/12'
  );
=======
  const [remedios, setRemedios] = useState([]);
  const [documentosMedicos, setDocumentosMedicos] = useState([]);
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e

  const nomePaciente = usuario?.nome || '';

  function obterIniciais(nomeCompleto) {
    if (!nomeCompleto) return 'PA';
    const partes = nomeCompleto.trim().split(/\s+/);
    if (partes.length === 1) return partes[0][0].toUpperCase();
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }

  function obterCep() {
    const cepBruto = usuario?.cep || usuario?.endereco?.cep || '13270-000';
    const apenasNumeros = String(cepBruto).replace(/\D/g, '');
    if (apenasNumeros.length === 8) {
      return `${apenasNumeros.slice(0, 5)}-${apenasNumeros.slice(5)}`;
    }
    return cepBruto;
  }

  useEffect(() => {
    async function esconderBarra() {
      if (Platform.OS === 'android') {
        try {
          if (NavigationBar?.setVisibilityAsync) {
            await NavigationBar.setVisibilityAsync('hidden');
          }
          if (NavigationBar?.setBehaviorAsync) {
            await NavigationBar.setBehaviorAsync('overlay-swipe');
          }
        } catch (e) {
          console.log('Aviso NavigationBar:', e);
        }
      }
    }
    esconderBarra();
  }, []);

  useEffect(() => {
    if (!getToken() || aba !== 'inicio') return;
    let ativo = true;

    async function carregarResumoInicio() {
      const [resDoses, resPerfil, resAlergias, resConsultas] =
        await Promise.allSettled([
          api.medicamentos.dosesHoje(),
          api.perfil.obter(),
          api.alergias.listar(),
          api.consultas.listar('agendada'),
        ]);

      if (!ativo) return;

      if (resDoses.status === 'fulfilled' && Array.isArray(resDoses.value)) {
        setRemedios(
          resDoses.value.map((med) => ({
            id: med.id,
            hora:
              Array.isArray(med.horarios) && med.horarios.length > 0
                ? med.horarios[0]
                : '08:00',
            nome: med.dosagem ? `${med.nome} ${med.dosagem}` : med.nome,
            instrucao: med.instrucoes || 'Uso conforme orientação médica',
            restam: med.estoque_atual ?? 0,
            tomado: (med.doses_tomadas_hoje || 0) > 0,
          }))
        );
      }

      if (resPerfil.status === 'fulfilled' && resPerfil.value) {
        const p = resPerfil.value;
        setTipoSanguineo(p.tipo_sanguineo || 'Não informado');
        const contato = [
          p.contato_emergencia_nome,
          p.contato_emergencia_telefone,
        ]
          .filter(Boolean)
          .join(' ');
        setContatoEmergencia(contato || 'Não informado');
      }

      if (resAlergias.status === 'fulfilled' && Array.isArray(resAlergias.value)) {
        const nomes = resAlergias.value.map((a) => a.nome).filter(Boolean);
        setAlergiasResumo(
          nomes.length > 0 ? nomes.join(', ') : 'Nenhuma alergia registrada'
        );
      }

      if (resConsultas.status === 'fulfilled' && Array.isArray(resConsultas.value)) {
        setProximaConsultaTexto(formatarProximaConsulta(resConsultas.value));
      }
    }

    carregarResumoInicio();
    return () => {
      ativo = false;
    };
  }, [aba]);

  async function confirmarDose(id) {
    const alvo = remedios.find((item) => item.id === id);
    if (!alvo || alvo.tomado || alvo.restam <= 0) return;

    if (getToken()) {
      try {
        const resultado = await api.medicamentos.confirmarDose(id);
        const novoEstoque =
          resultado?.medicamento?.estoque_atual ?? Math.max(0, alvo.restam - 1);
        setRemedios((listaAtual) =>
          listaAtual.map((item) =>
            item.id === id
              ? { ...item, tomado: true, restam: novoEstoque }
              : item
          )
        );
      } catch (erro) {
        console.error('Erro ao confirmar dose:', erro);
      }
      return;
    }

    setRemedios((listaAtual) =>
      listaAtual.map((item) => {
        if (item.id === id && !item.tomado && item.restam > 0) {
          return {
            ...item,
            tomado: true,
            restam: item.restam - 1,
            quantidade: Math.max((item.quantidade ?? item.restam) - 1, 0),
          };
        }
        return item;
      })
    );
  }

  const itensAcabando = remedios.filter(
    (r) => r.restam > 0 && r.restam < 10
  ).length;
  const itensZerados = remedios.filter((r) => r.restam === 0).length;
  const temZerados = itensZerados > 0;

  function renderCabecalhoPaciente() {
    return (
      <View style={styles.boasVindas}>
        <View style={styles.avatar}>
          <Text style={styles.iniciais}>{obterIniciais(nomePaciente)}</Text>
        </View>
        <View style={styles.infoUsuario}>
          <View style={styles.linhaTags}>
            <Text style={styles.miniTitulo}>PACIENTE</Text>
            <Text style={styles.cepTexto}>CEP {obterCep()}</Text>
          </View>
          <Text style={styles.titulo}>{nomePaciente}</Text>
        </View>
        {isDesktop && onSair && (
          <TouchableOpacity style={styles.botaoSair} onPress={onSair}>
            <Text style={styles.textoBotaoSair}>Sair da Conta</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  function inicio() {
    return (
      <View>
        <View style={[styles.topoGrid, isDesktop && styles.topoGridDesktop]}>
          <View
            style={[
              styles.fichaEmergencia,
              isDesktop && styles.fichaEmergenciaDesktop,
            ]}
          >
            <View style={styles.fichaHeader}>
              <Text style={styles.fichaTitulo}>
                FICHA CLÍNICA DE EMERGÊNCIA
              </Text>
              <View style={styles.badgeSangue}>
<<<<<<< HEAD
                <Text style={styles.textoSangue}>Tipo {tipoSanguineo}</Text>
=======
                <Text style={styles.textoSangue}>Não informado</Text>
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
              </View>
            </View>

            <View
              style={[styles.fichaGrid, isDesktop && styles.fichaGridDesktop]}
            >
              <View style={[styles.fichaBox, isDesktop && { flex: 1 }]}>
                <Text style={styles.fichaLabel}>ALERGIAS</Text>
                <Text style={styles.fichaValor}>
<<<<<<< HEAD
                  {alergiasResumo}
=======
                  Nenhuma alergia cadastrada
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
                </Text>
              </View>

              <View style={[styles.fichaBox, isDesktop && { flex: 1 }]}>
                <Text style={styles.fichaLabel}>CONTATO FAMILIAR</Text>
<<<<<<< HEAD
                <Text style={styles.fichaValor}>{contatoEmergencia}</Text>
=======
                <Text style={styles.fichaValor}>Não informado</Text>
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
              </View>
            </View>

            <TouchableOpacity
              style={styles.botaoFicha}
              onPress={() => setAba('perfil')}
            >
              <Text style={styles.textoBotaoFicha}>
                Ver Carteirinha do SUS, Vacinas e Documentos →
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.cards, isDesktop && styles.cardsDesktop]}>
            <TouchableOpacity
              style={[
                styles.card,
                temZerados ? styles.cardZerado : styles.cardAlerta,
              ]}
              onPress={() => setAba('Estoque')}
            >
              <Text
                style={
                  temZerados ? styles.cardTagZerado : styles.cardTagAlerta
                }
              >
                ALERTA DE ESTOQUE
              </Text>
              <Text style={styles.cardValor}>
                {temZerados
                  ? `${itensZerados} remédio(s) acabou`
                  : `${itensAcabando} remédio(s) acabando`}
              </Text>
              <Text
                style={
                  temZerados ? styles.cardLinkZerado : styles.cardLinkAlerta
                }
              >
                Clique para repor comprimidos →
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.card, styles.cardConsulta]}
              onPress={() => setAba('Consultas')}
            >
              <Text style={styles.cardTagConsulta}>PRÓXIMA CONSULTA</Text>
<<<<<<< HEAD
              <Text style={styles.cardValor}>{proximaConsultaTexto}</Text>
=======
              <Text style={styles.cardValor}>Nenhuma consulta agendada</Text>
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e
              <Text style={styles.cardLinkConsulta}>
                Ver detalhes ou agendar pelo CEP →
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={[styles.secaoHeader, isDesktop && styles.secaoHeaderDesktop]}
        >
          <Text style={styles.secaoTitulo}>Remédios de Hoje</Text>
          <Text style={styles.secaoSubtitulo}>
            Ao confirmar, desconta 1 comprimido do estoque
          </Text>
        </View>

        <View style={[styles.listaRemedios, isDesktop && styles.remediosGrid]}>
          {remedios.map((remedio) => {
            const acabou = remedio.restam === 0;
            const acabando = remedio.restam > 0 && remedio.restam < 10;

            return (
              <View
                key={remedio.id}
                style={[
                  styles.cardRemedio,
                  isDesktop && styles.cardRemedioDesktop,
                  acabando && styles.cardRemedioAcabando,
                  acabou && styles.cardRemedioAcabou,
                  remedio.tomado && styles.cardRemedioTomado,
                ]}
              >
                <View style={styles.remedioTopo}>
                  <View style={styles.horaBadge}>
                    <Text style={styles.horaTexto}>{remedio.hora}</Text>
                  </View>

                  <View style={styles.statusGrupo}>
                    {acabou && (
                      <View style={styles.badgeAcabou}>
                        <Text style={styles.badgeAcabouTexto}>ACABOU</Text>
                      </View>
                    )}
                    {acabando && (
                      <View style={styles.badgeAcabando}>
                        <Text style={styles.badgeAcabandoTexto}>ACABANDO</Text>
                      </View>
                    )}
                    <Text
                      style={[
                        styles.restamTexto,
                        acabando && styles.restamAmarelo,
                        acabou && styles.restamVermelho,
                      ]}
                    >
                      {acabou ? 'Acabou (0)' : `Restam ${remedio.restam}`}
                    </Text>
                  </View>
                </View>

                <Text style={styles.remedioNome}>{remedio.nome}</Text>
                <Text style={styles.remedioInstrucao}>{remedio.instrucao}</Text>

                <TouchableOpacity
                  style={[
                    styles.botaoTomei,
                    remedio.tomado && styles.botaoConfirmado,
                    acabou && !remedio.tomado && styles.botaoSemEstoque,
                  ]}
                  onPress={() => confirmarDose(remedio.id)}
                  disabled={remedio.tomado || acabou}
                >
                  <Text
                    style={[
                      styles.textoBotaoTomei,
                      remedio.tomado && styles.textoBotaoConfirmado,
                      acabou && !remedio.tomado && styles.textoBotaoSemEstoque,
                    ]}
                  >
                    {remedio.tomado
                      ? '✓ Dose Confirmada Hoje'
                      : acabou
                      ? 'Sem estoque (Repor)'
                      : '✓ Tomei Agora'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  let conteudo = inicio();
  if (aba === 'Consultas') conteudo = <Consultas />;
  if (aba === 'Estoque') {
    conteudo = (
      <Estoque
        remedios={remedios}
        onAlterarRemedios={setRemedios}
      />
    );
  }
  if (aba === 'Receitas') {
    conteudo = (
      <Receitas
        documentos={documentosMedicos}
        onAlterarDocumentos={setDocumentosMedicos}
      />
    );
  }
  if (aba === 'perfil') conteudo = <Perfil usuario={usuario} onSair={onSair} />;

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[
          styles.container,
        ]}
      >
        <Navbar
          fatorFonte={fatorFonte}
          onDiminuirFonte={onDiminuirFonte}
          onNormalizarFonte={onNormalizarFonte}
          onAumentarFonte={onAumentarFonte}
        />

        {isDesktop ? (
          <View style={styles.corpoDesktop}>
            <View style={styles.sidebarDesktop}>
              <Footer
                abaAtiva={aba}
                onMudarAba={setAba}
              />
            </View>
            <ScrollView
              style={styles.scrollDesktop}
              contentContainerStyle={styles.scrollDesktopContent}
            >
              <View style={styles.wrapperDesktop}>
                <View style={styles.conteudoPrincipalDesktop}>
                  {renderCabecalhoPaciente()}
                  {conteudo}
                </View>
              </View>
            </ScrollView>
          </View>
        ) : (
          <>
            <ScrollView contentContainerStyle={styles.conteudo}>
              {aba === 'inicio' && renderCabecalhoPaciente()}
              {conteudo}
            </ScrollView>
            <Footer
              abaAtiva={aba}
              onMudarAba={setAba}
            
            />
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  conteudo: {
    padding: 16,
    paddingBottom: 32,
  },

  corpoDesktop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 20,
  },
  scrollDesktop: {
    flex: 1,
  },
  scrollDesktopContent: {
    flexGrow: 1,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  wrapperDesktop: {
    width: '100%',
    maxWidth: 1120,
  },
  sidebarDesktop: {
    width: 260,
    flexShrink: 0,
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  conteudoPrincipalDesktop: {
    flex: 1,
  },

  boasVindas: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#13294B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iniciais: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  infoUsuario: {
    flex: 1,
  },
  linhaTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  miniTitulo: {
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
    fontSize: 11,
    fontWeight: '800',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cepTexto: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  titulo: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '800',
  },
  botaoSair: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textoBotaoSair: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },

  topoGrid: {
    marginTop: 14,
    gap: 14,
  },
  topoGridDesktop: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'stretch',
  },

  fichaEmergencia: {
    backgroundColor: '#1E467A',
    borderRadius: 16,
    padding: 16,
  },
  fichaEmergenciaDesktop: {
    flex: 1.4,
    justifyContent: 'space-between',
  },
  fichaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fichaTitulo: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  badgeSangue: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  textoSangue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  fichaGrid: {
    gap: 10,
  },
  fichaGridDesktop: {
    flexDirection: 'row',
  },
  fichaBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 12,
    padding: 12,
  },
  fichaLabel: {
    color: '#BFDBFE',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  fichaValor: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  botaoFicha: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  textoBotaoFicha: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  cards: {
    gap: 10,
  },
  cardsDesktop: {
    flex: 1,
    justifyContent: 'space-between',
  },
  card: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    justifyContent: 'center',
  },
  cardAlerta: {
    backgroundColor: '#FEFCE8',
    borderColor: '#FDE047',
  },
  cardTagAlerta: {
    color: '#B45309',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardLinkAlerta: {
    color: '#B45309',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  cardZerado: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  cardTagZerado: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardLinkZerado: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  cardConsulta: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  cardTagConsulta: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardLinkConsulta: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  cardValor: {
    color: '#0F172A',
    fontSize: 17,
    fontWeight: '800',
  },

  secaoHeader: {
    marginTop: 22,
    marginBottom: 12,
  },
  secaoHeaderDesktop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secaoTitulo: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
  },
  secaoSubtitulo: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },

  listaRemedios: {
    gap: 12,
  },
  remediosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cardRemedio: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardRemedioDesktop: {
    width: '48.8%',
  },
  cardRemedioAcabando: {
    borderColor: '#FACC15',
    backgroundColor: '#FEFCE8',
  },
  cardRemedioAcabou: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  cardRemedioTomado: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  remedioTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  horaBadge: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  horaTexto: {
    color: '#1E40AF',
    fontSize: 12,
    fontWeight: '800',
  },
  statusGrupo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeAcabando: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeAcabandoTexto: {
    color: '#A16207',
    fontSize: 10,
    fontWeight: '800',
  },
  badgeAcabou: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeAcabouTexto: {
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '800',
  },
  restamTexto: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  restamAmarelo: {
    color: '#B45309',
  },
  restamVermelho: {
    color: '#DC2626',
  },
  remedioNome: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  remedioInstrucao: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
    marginBottom: 14,
  },
  botaoTomei: {
    backgroundColor: '#15803D',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  botaoConfirmado: {
    backgroundColor: '#DCFCE7',
  },
  botaoSemEstoque: {
    backgroundColor: '#FEE2E2',
  },
  textoBotaoTomei: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  textoBotaoConfirmado: {
    color: '#166534',
  },
  textoBotaoSemEstoque: {
    color: '#DC2626',
  },
});