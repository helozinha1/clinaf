import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { FontScaleProvider } from './components/AccessibleText';
import Login from './components/Login';
import PaginaInicial from './components/PaginaInicial';
import { api, clearToken, setToken } from './services/api';

<<<<<<< HEAD
function formatarDataBr(dataIso) {
  if (!dataIso) return '';
  const match = String(dataIso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dataIso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function montarUsuario(perfil, userFallback = {}) {
  const emergencia = [
    perfil?.contato_emergencia_nome,
    perfil?.contato_emergencia_telefone,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    ...perfil,
    id: userFallback?.id || perfil?.user_id,
    nome: perfil?.nome || userFallback?.user_metadata?.nome || userFallback?.email || '',
    email: perfil?.email || userFallback?.email || '',
    cpf: perfil?.cpf || '',
    cep: perfil?.cep || '',
    cns: perfil?.numero_sus || '',
    sangue: perfil?.tipo_sanguineo || '',
    nascimento: formatarDataBr(perfil?.data_nascimento),
    emergencia,
  };
}

export default function App() {
  const [tela, setTela] = useState('login');
  const [usuario, setUsuario] = useState(null);
=======
export default function App() {
  const [tela, setTela] = useState('login');
  const [usuario, setUsuario] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const appRootRef = useRef(null);
  const { width } = useWindowDimensions();
  const [fatorFonte, setFatorFonte] = useState(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return 1;
    const salvo = Number(window.localStorage.getItem('clinaf_zoom'));
    return salvo >= 0.9 && salvo <= 1.3 ? salvo : 1;
  });
  const fatorFonteTexto =
    Platform.OS !== 'web' || width < 768 ? fatorFonte : 1;

  useEffect(() => {
    if (Platform.OS !== 'web' || !appRootRef.current) return;

    appRootRef.current.style.zoom =
      width < 768 ? '1' : String(fatorFonte);
    window.localStorage.setItem('clinaf_zoom', String(fatorFonte));

    return () => {
      if (appRootRef.current) appRootRef.current.style.zoom = '1';
    };
  }, [fatorFonte, width]);

  function diminuirFonte() {
    setFatorFonte((atual) => Math.max(0.9, Number((atual - 0.1).toFixed(1))));
  }

  function aumentarFonte() {
    setFatorFonte((atual) => Math.min(1.3, Number((atual + 0.1).toFixed(1))));
  }
>>>>>>> a47998662436d528963949c1a5b0d6e1e2fb586e

  async function entrar(email, senha) {
    try {
      const dadosLogin = await api.auth.login(email.trim(), senha);
      const token = dadosLogin?.access_token || dadosLogin?.session?.access_token;

      if (!token) {
        return 'Não foi possível obter o token de acesso.';
      }

      setToken(token);

      let perfil = dadosLogin?.perfil || null;
      try {
        const dadosMe = await api.auth.me();
        perfil = dadosMe?.perfil || perfil;
      } catch {
        // Segue com os dados básicos do auth se o perfil ainda não existir
      }

      setUsuario(montarUsuario(perfil, dadosLogin?.user));
      setTela('inicio');
      return '';
    } catch (erro) {
      clearToken();
      return erro.message || 'E-mail ou senha inválidos.';
    }
  }

  async function cadastrar(dados) {
    try {
      const dadosRegistro = await api.auth.register({
        nome: dados.nome.trim(),
        email: dados.email.trim(),
        cpf: dados.cpf.trim(),
        telefone: dados.whatsapp?.trim() || null,
        senha: dados.senha,
        cep: dados.cep?.trim() || null,
        logradouro: dados.rua?.trim() || null,
        numero: dados.numero?.trim() || null,
        complemento: dados.complemento?.trim() || null,
        bairro: dados.bairro?.trim() || null,
        cidade: dados.cidade?.trim() || null,
        estado: dados.uf?.trim() || null,
      });

      const token =
        dadosRegistro?.access_token || dadosRegistro?.session?.access_token;

      if (token) {
        setToken(token);
      }

      setUsuario(
        montarUsuario(dadosRegistro?.perfil || dados, dadosRegistro?.user)
      );
      setTela('inicio');
      return '';
    } catch (erro) {
      clearToken();
      return erro.message || 'Erro ao realizar cadastro.';
    }
  }

  async function sair() {
    try {
      await api.auth.logout();
    } catch {
      // Ignora erro de logout no servidor e encerra sessão local
    } finally {
      clearToken();
      setUsuario(null);
      setTela('login');
    }
  }

  if (tela === 'login') {
    return (
      <View
        ref={appRootRef}
        style={[
          { flex: 1 },
        ]}
      >
        <StatusBar style="dark" />
        <FontScaleProvider factor={fatorFonteTexto}>
          <Login
            onEntrar={entrar}
            onCadastrar={cadastrar}
            fatorFonte={fatorFonte}
            onDiminuirFonte={diminuirFonte}
            onNormalizarFonte={() => setFatorFonte(1)}
            onAumentarFonte={aumentarFonte}
          />
        </FontScaleProvider>
      </View>
    );
  }

  return (
    <View
      ref={appRootRef}
      style={[
        { flex: 1 },
      ]}
    >
      <StatusBar style="light" />
      <FontScaleProvider factor={fatorFonteTexto}>
        <PaginaInicial
          usuario={usuario}
          onSair={sair}
          fatorFonte={fatorFonte}
          onDiminuirFonte={diminuirFonte}
          onNormalizarFonte={() => setFatorFonte(1)}
          onAumentarFonte={aumentarFonte}
        />
      </FontScaleProvider>
    </View>
  );
}
