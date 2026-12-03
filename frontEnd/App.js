import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { FontScaleProvider } from './components/AccessibleText';
import Login from './components/Login';
import PaginaInicial from './components/PaginaInicial';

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

  function entrar(email, senha) {
    const encontrado = usuarios.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase()
        && item.senha === senha
    );

    if (!encontrado) {
      return 'E-mail ou senha inválidos.';
    }

    setUsuario(encontrado);
    setTela('inicio');
    return '';
  }

  function cadastrar(dados) {
    const jaExiste = usuarios.some(
      (item) => item.email.toLowerCase() === dados.email.trim().toLowerCase()
    );

    if (jaExiste) {
      return 'Já existe uma conta com este e-mail.';
    }

    const novoUsuario = {
      nome: dados.nome.trim(),
      email: dados.email.trim(),
      senha: dados.senha,
      cep: dados.cep,
    };

    setUsuarios((atual) => [...atual, novoUsuario]);
    setUsuario(novoUsuario);
    setTela('inicio');
    return '';
  }

  function sair() {
    setUsuario(null);
    setTela('login');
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
