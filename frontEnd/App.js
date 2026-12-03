import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import Login from './components/Login';
import PaginaInicial from './components/PaginaInicial';
import { api, clearToken, setToken } from './services/api';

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
      <>
        <StatusBar style="dark" />
        <Login onEntrar={entrar} onCadastrar={cadastrar} />
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <PaginaInicial
        usuario={usuario}
        onSair={sair}
      />
    </>
  );
}
