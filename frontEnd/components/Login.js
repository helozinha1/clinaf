import React, { useState } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Text, { TextInput } from './AccessibleText';

const logoClinaf = require('../assets/logo-clinaf.png');

export default function Login({
  onEntrar,
  onCadastrar,
  onBuscarCep,
  fatorFonte = 1,
  onDiminuirFonte,
  onNormalizarFonte,
  onAumentarFonte,
}) {
  const [abaAtiva, setAbaAtiva] = useState('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');

  const [cpf, setCpf] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [cep, setCep] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('');
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  function formatarCpf(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 11);
    return numeros
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  function formatarWhatsapp(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 11);
    return numeros
      .replace(/^(\d{2})(\d)/g, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2');
  }

  function formatarCep(texto) {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);
    return numeros.replace(/^(\d{5})(\d)/, '$1-$2');
  }

  function trocarAba(novaAba) {
    setErro('');
    setAbaAtiva(novaAba);
  }

  async function handleBuscarCep(cepInformado) {
    const valorCep = typeof cepInformado === 'string' ? cepInformado : cep;
    const cepLimpo = String(valorCep || '').replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
      setErro('Digite um CEP válido com 8 dígitos.');
      return;
    }

    setErro('');
    setBuscandoCep(true);

    try {
      if (onBuscarCep) {
        const dados = await onBuscarCep(cepLimpo);
        if (!dados) {
          throw new Error('CEP não encontrado');
        }
        setRua(dados.rua || '');
        setBairro(dados.bairro || '');
        setCidade(dados.cidade || '');
        setUf((dados.uf || '').replace(/[^a-zA-Z]/g, '').toUpperCase());
        return;
      }

      const response = await fetch(
        `https://viacep.com.br/ws/${cepLimpo}/json/`
      );

      if (!response.ok) {
        throw new Error('CEP não encontrado');
      }

      const dados = await response.json();

      if (dados.erro) {
        throw new Error('CEP não encontrado');
      }

      setRua(dados.logradouro || '');
      setBairro(dados.bairro || '');
      setCidade(dados.localidade || '');
      setUf((dados.uf || '').replace(/[^a-zA-Z]/g, '').toUpperCase());
    } catch (error) {
      setErro(
        error.message === 'CEP não encontrado'
          ? 'CEP não encontrado. Confira os 8 dígitos.'
          : 'Falha ao consultar o CEP. Verifique a conexão e tente novamente.'
      );
    } finally {
      setBuscandoCep(false);
    }
  }

  async function entrar() {
    if (enviando) return;
    Keyboard.dismiss();

    if (!email.trim() || !senha) {
      setErro('Preencha e-mail e senha.');
      return;
    }
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      setErro('Digite um e-mail válido (ex: nome@dominio.com).');
      return;
    }
    setErro('');
    if (onEntrar) {
      setEnviando(true);
      try {
        const retorno = await onEntrar(email, senha);
        if (typeof retorno === 'string' && retorno) setErro(retorno);
      } finally {
        setEnviando(false);
      }
    }
  }

  async function cadastrar() {
    if (enviando) return;
    Keyboard.dismiss();

    if (
      !nome.trim() ||
      !email.trim() ||
      !senha.trim() ||
      !cpf.trim() ||
      !whatsapp.trim() ||
      !cep.trim() ||
      !rua.trim() ||
      !numero.trim() ||
      !bairro.trim() ||
      !cidade.trim() ||
      !uf.trim()
    ) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      setErro('Digite um e-mail válido (ex: nome@dominio.com).');
      return;
    }
    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setErro('');
    if (onCadastrar) {
      setEnviando(true);
      try {
        const retorno = await onCadastrar({
          nome,
          email,
          senha,
          cpf,
          whatsapp,
          cep,
          rua,
          numero,
          complemento,
          bairro,
          cidade,
          uf,
        });
        if (typeof retorno === 'string' && retorno) setErro(retorno);
      } finally {
        setEnviando(false);
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={[
        styles.page,
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Image
              source={logoClinaf}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.headerTitle}>CLINAF — Saúde & Cuidado</Text>
            <Text style={styles.headerSubtitle}>
              Portal Integrado de Medicamentos, Receitas e Consultas
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.headerRight,
            !isDesktop && styles.headerRightMobile,
          ]}
        >
          <TouchableOpacity style={styles.fontBtn} onPress={onDiminuirFonte}>
            <Text style={styles.fontBtnText}>A-</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fontBtn} onPress={onNormalizarFonte}>
            <Text style={styles.fontBtnText}>A</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fontBtn} onPress={onAumentarFonte}>
            <Text style={styles.fontBtnText}>A+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="always"
      >
        <View
          style={[
            styles.mainContainer,
            isDesktop && styles.mainContainerDesktop,
          ]}
        >
          <LinearGradient
            colors={['#1A365D', '#1E4479', '#255394']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.cardAzulogin, isDesktop && styles.cardAzulDesktop]}
          >
            <View style={styles.cardLogoBox}>
              <Image
                source={logoClinaf}
                style={styles.cardLogoImg}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.cardAzulTitle}>
              Sua rotina de saúde organizada em um só lugar.
            </Text>

            <Text style={styles.cardAzulDesc}>
              Controle seus horários e estoque de medicamentos, guarde suas
              receitas, acompanhe sua Carteirinha do SUS e agende consultas pelo
              CEP.
            </Text>

            <View style={styles.listaContainer}>
              <Text style={styles.itemLista}>
                ✓ Controle inteligente de comprimidos restantes
              </Text>
              <Text style={styles.itemLista}>
                ✓ Carteira do SUS, alergias, vacinas e documentos
              </Text>
              <Text style={styles.itemLista}>
                ✓ Busca de clínicas próximas pelo CEP
              </Text>
            </View>
          </LinearGradient>

          <View
            style={[styles.cardBranco, isDesktop && styles.cardBrancoDesktop]}
          >
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[styles.tab, abaAtiva === 'entrar' && styles.tabActive]}
                onPress={() => trocarAba('entrar')}
              >
                <Text
                  style={[
                    styles.tabText,
                    abaAtiva === 'entrar' && styles.tabTextActive,
                  ]}
                >
                  Entrar na Conta
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  abaAtiva === 'cadastrar' && styles.tabActive,
                ]}
                onPress={() => trocarAba('cadastrar')}
              >
                <Text
                  style={[
                    styles.tabText,
                    abaAtiva === 'cadastrar' && styles.tabTextActive,
                  ]}
                >
                  Criar Nova Conta
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formBox}>
              <Text style={styles.formTitle}>
                {abaAtiva === 'entrar'
                  ? 'Acesso do Paciente'
                  : 'Cadastro de Paciente'}
              </Text>
              <Text style={styles.formSubtitle}>
                {abaAtiva === 'entrar'
                  ? 'Entre com seu e-mail ou CPF para gerenciar seus medicamentos e receitas.'
                  : 'Preencha seus dados para começar a organizar sua saúde.'}
              </Text>

              {abaAtiva === 'entrar' ? (
                <>
                  <Text style={styles.label}>E-mail *</Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nome@clinica.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.input}
                  />

                  <Text style={styles.label}>Senha *</Text>
                  <TextInput
                    value={senha}
                    onChangeText={setSenha}
                    placeholder="Digite sua senha"
                    secureTextEntry
                    style={styles.input}
                  />

                  {erro ? <Text style={styles.erro}>{erro}</Text> : null}

                  <TouchableOpacity
                    style={[styles.submitBtn, enviando && { opacity: 0.7 }]}
                    onPress={entrar}
                    disabled={enviando}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.submitBtnText}>
                      {enviando ? 'Entrando...' : 'Entrar no Portal'}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <View style={styles.cadCima}>
                    <View style={styles.NomeEmail}>
                      <View style={styles.campo}>
                        <Text style={styles.label}>Nome *</Text>
                        <TextInput
                          value={nome}
                          onChangeText={setNome}
                          placeholder="Seu nome"
                          style={styles.input}
                        />
                      </View>

                      <View style={styles.campo}>
                        <Text style={styles.label}>E-mail *</Text>
                        <TextInput
                          value={email}
                          onChangeText={setEmail}
                          placeholder="nome@clinica.com"
                          autoCapitalize="none"
                          keyboardType="email-address"
                          style={styles.input}
                        />
                      </View>
                    </View>

                    <View style={styles.CpfWhatsapp}>
                      <View style={styles.campo}>
                        <Text style={styles.label}>CPF *</Text>
                        <TextInput
                          value={cpf}
                          onChangeText={(texto) => setCpf(formatarCpf(texto))}
                          placeholder="000.000.000-00"
                          autoCapitalize="none"
                          keyboardType="numeric"
                          maxLength={14}
                          style={styles.input}
                        />
                      </View>

                      <View style={styles.campo}>
                        <Text style={styles.label}>WhatsApp *</Text>
                        <TextInput
                          value={whatsapp}
                          onChangeText={(texto) =>
                            setWhatsapp(formatarWhatsapp(texto))
                          }
                          placeholder="(00) 00000-0000"
                          autoCapitalize="none"
                          keyboardType="phone-pad"
                          maxLength={15}
                          style={styles.input}
                        />
                      </View>
                    </View>
                  </View>

                  <View style={styles.Endereco}>
                    <Text style={styles.Titulo}>Endereço pelo CEP</Text>

                    <View style={styles.Cep}>
                      <View style={styles.campoCep}>
                        <Text style={styles.label}>CEP *</Text>
                        <TextInput
                          value={cep}
                          onChangeText={(texto) => {
                            const cepFormatado = formatarCep(texto);
                            setCep(cepFormatado);

                            const numeros = cepFormatado.replace(/\D/g, '');
                            if (numeros.length === 8) {
                              handleBuscarCep(numeros);
                            }
                          }}
                          placeholder="00000-000"
                          autoCapitalize="none"
                          keyboardType="numeric"
                          maxLength={9}
                          style={styles.input}
                        />
                      </View>

                      <TouchableOpacity
                        style={styles.botaoCep}
                        onPress={() => {
                          Keyboard.dismiss();
                          handleBuscarCep(cep);
                        }}
                        disabled={buscandoCep}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.botaoCepTexto}>
                          {buscandoCep ? 'Buscando...' : 'Buscar'}
                        </Text>
                      </TouchableOpacity>

                      <Text style={styles.Buscar}>
                        Digite os 8 dígitos do CEP para preencher
                      </Text>
                    </View>

                    <View style={styles.EnderecoInputs}>
                      <View style={styles.RuaNumero}>
                        <View style={styles.campo}>
                          <Text style={styles.label}>Rua/Logradouro *</Text>
                          <TextInput
                            value={rua}
                            onChangeText={setRua}
                            placeholder="Rua/Avenida"
                            autoCapitalize="words"
                            style={styles.input}
                          />
                        </View>

                        <View style={styles.campoPequeno}>
                          <Text style={styles.label}>Número *</Text>
                          <TextInput
                            value={numero}
                            onChangeText={(texto) =>
                              setNumero(texto.replace(/\D/g, ''))
                            }
                            placeholder="120"
                            autoCapitalize="none"
                            keyboardType="numeric"
                            style={styles.input}
                          />
                        </View>
                      </View>

                      <View style={styles.ComplBaiCidUf}>
                        <View style={styles.campo}>
                          <Text style={styles.label}>Complemento</Text>
                          <TextInput
                            value={complemento}
                            onChangeText={setComplemento}
                            placeholder="Apto/Casa"
                            autoCapitalize="none"
                            style={styles.input}
                          />
                        </View>

                        <View style={styles.campo}>
                          <Text style={styles.label}>Bairro *</Text>
                          <TextInput
                            value={bairro}
                            onChangeText={setBairro}
                            placeholder="Bairro"
                            autoCapitalize="words"
                            style={styles.input}
                          />
                        </View>
                      </View>

                      <View style={styles.ComplBaiCidUf}>
                        <View style={styles.campo}>
                          <Text style={styles.label}>Cidade *</Text>
                          <TextInput
                            value={cidade}
                            onChangeText={setCidade}
                            placeholder="Cidade"
                            autoCapitalize="words"
                            style={styles.input}
                          />
                        </View>

                        <View style={styles.campoPequeno}>
                          <Text style={styles.label}>UF *</Text>
                          <TextInput
                            value={uf}
                            onChangeText={(texto) =>
                              setUf(
                                texto.replace(/[^a-zA-Z]/g, '').toUpperCase()
                              )
                            }
                            placeholder="SP"
                            autoCapitalize="characters"
                            maxLength={2}
                            style={styles.input}
                          />
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={styles.Senha}>
                    <Text style={styles.label}>Crie sua senha *</Text>
                    <TextInput
                      value={senha}
                      onChangeText={setSenha}
                      placeholder="Mínimo 6 caracteres"
                      secureTextEntry
                      style={styles.input}
                    />
                  </View>

                  {erro ? <Text style={styles.erro}>{erro}</Text> : null}

                  <TouchableOpacity
                    style={[styles.submitBtn, enviando && { opacity: 0.7 }]}
                    onPress={cadastrar}
                    disabled={enviando}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.submitBtnText}>
                      {enviando ? 'Cadastrando...' : 'Finalizar Cadastro'}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    backgroundColor: '#1B3B6F',
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 96,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoImg: {
    width: 110,
    height: 110,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerRightMobile: {
    width: '100%',
    justifyContent: 'flex-start',
    gap: 6,
  },
  fontBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  fontBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  mainContainer: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    flexDirection: 'column',
    gap: 24,
  },
  mainContainerDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardAzulogin: {
    borderRadius: 16,
    padding: 28,
    justifyContent: 'center',
  },
  cardAzulDesktop: {
    flex: 0.85,
    maxWidth: 420,
    paddingVertical: 36,
    paddingHorizontal: 32,
  },
  cardLogoBox: {
    width: 156,
    height: 66,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 24,
  },
  cardLogoImg: {
    width: 180,
    height: 180,
  },
  cardAzulTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 34,
    marginBottom: 16,
  },
  cardAzulDesc: {
    color: '#E2E8F0',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  listaContainer: {
    gap: 12,
  },
  itemLista: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  cardBranco: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardBrancoDesktop: {
    flex: 1.35,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#1E467A',
  },
  formBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 24,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 6,
  },
  formSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 20,
  },
  cadCima: {
    marginBottom: 8,
  },
  NomeEmail: {
    flexDirection: 'row',
    gap: 12,
  },
  CpfWhatsapp: {
    flexDirection: 'row',
    gap: 12,
  },
  campo: {
    flex: 1,
  },
  campoPequeno: {
    width: 90,
  },
  campoCep: {
    width: 140,
  },
  Endereco: {
    marginTop: 8,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  Titulo: {
    color: '#1E467A',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  Cep: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
    textAlign: 'center',
  },
  Buscar: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 28,
  },
  EnderecoInputs: {
    marginTop: 6,
  },
  RuaNumero: {
    flexDirection: 'row',
    gap: 12,
  },
  ComplBaiCidUf: {
    flexDirection: 'row',
    gap: 12,
  },
  Senha: {
    marginTop: 1,
    paddingTop: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 6,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  erro: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: '#2f855a',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  botaoCep: {
    height: 46,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderRadius: 8,
    backgroundColor: '#1E467A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoCepTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  linkBotao: {
    marginTop: 16,
  },
  link: {
    textAlign: 'center',
    color: '#1E467A',
    fontWeight: 'bold',
    fontSize: 14,
  },
});