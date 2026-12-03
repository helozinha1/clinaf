import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import Login from './components/Login';
import PaginaInicial from './components/PaginaInicial';

const USUARIO_TESTE = {
  nome: 'Dra. Ana Lima',
  email: 'teste@clinaf.com',
  senha: '123456',
};

export default function App() {
  const [tela, setTela] = useState('login');
  const [usuario, setUsuario] = useState(null);
  const [usuarios, setUsuarios] = useState([USUARIO_TESTE]);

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
