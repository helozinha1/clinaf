import { Platform } from 'react-native';

function resolverBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:3000/api`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api';
  }

  return 'http://localhost:3000/api';
}

export const API_BASE_URL = resolverBaseUrl();

let tokenAtual = null;

export function setToken(token) {
  tokenAtual = token || null;
}

export function getToken() {
  return tokenAtual;
}

export function clearToken() {
  tokenAtual = null;
}

async function requisitar(caminho, opcoes = {}) {
  const { method = 'GET', body, headers = {}, precisaAuth = true } = opcoes;

  const cabecalhos = { ...headers };
  const ehFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (!ehFormData && body !== undefined && !cabecalhos['Content-Type']) {
    cabecalhos['Content-Type'] = 'application/json';
  }

  if (precisaAuth && tokenAtual) {
    cabecalhos.Authorization = `Bearer ${tokenAtual}`;
  }

  let resposta;
  try {
    resposta = await fetch(`${API_BASE_URL}${caminho}`, {
      method,
      headers: cabecalhos,
      body: body === undefined ? undefined : ehFormData ? body : JSON.stringify(body),
    });
  } catch (erro) {
    throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
  }

  let json = null;
  try {
    json = await resposta.json();
  } catch {
    json = null;
  }

  if (!resposta.ok || json?.success === false) {
    throw new Error(json?.message || `Erro na requisição (${resposta.status}).`);
  }

  return json?.data ?? json;
}

export const api = {
  auth: {
    login: (email, senha) =>
      requisitar('/auth/login', {
        method: 'POST',
        body: { email, senha },
        precisaAuth: false,
      }),
    register: (dados) =>
      requisitar('/auth/register', {
        method: 'POST',
        body: dados,
        precisaAuth: false,
      }),
    logout: () =>
      requisitar('/auth/logout', {
        method: 'POST',
      }),
    me: () => requisitar('/auth/me'),
  },

  perfil: {
    obter: () => requisitar('/perfil'),
    atualizar: (dados) =>
      requisitar('/perfil', {
        method: 'PUT',
        body: dados,
      }),
  },

  medicamentos: {
    listar: (ativo) => {
      const query = ativo !== undefined ? `?ativo=${ativo}` : '';
      return requisitar(`/medicamentos${query}`);
    },
    dosesHoje: () => requisitar('/medicamentos/doses-hoje'),
    criar: (dados) =>
      requisitar('/medicamentos', {
        method: 'POST',
        body: dados,
      }),
    atualizar: (id, dados) =>
      requisitar(`/medicamentos/${id}`, {
        method: 'PUT',
        body: dados,
      }),
    excluir: (id) =>
      requisitar(`/medicamentos/${id}`, {
        method: 'DELETE',
      }),
    confirmarDose: (id, data_hora_tomada) =>
      requisitar(`/medicamentos/${id}/confirmar-dose`, {
        method: 'PATCH',
        body: data_hora_tomada ? { data_hora_tomada } : {},
      }),
  },

  documentos: {
    listar: (tipo) => {
      const query = tipo ? `?tipo=${encodeURIComponent(tipo)}` : '';
      return requisitar(`/documentos${query}`);
    },
    criar: (dados) =>
      requisitar('/documentos', {
        method: 'POST',
        body: dados,
      }),
    excluir: (id) =>
      requisitar(`/documentos/${id}`, {
        method: 'DELETE',
      }),
  },

  consultas: {
    listar: (status) => {
      const query = status ? `?status=${encodeURIComponent(status)}` : '';
      return requisitar(`/consultas${query}`);
    },
    criar: (dados) =>
      requisitar('/consultas', {
        method: 'POST',
        body: dados,
      }),
    atualizar: (id, dados) =>
      requisitar(`/consultas/${id}`, {
        method: 'PUT',
        body: dados,
      }),
    excluir: (id) =>
      requisitar(`/consultas/${id}`, {
        method: 'DELETE',
      }),
  },

  alergias: {
    listar: () => requisitar('/alergias'),
    criar: (dados) =>
      requisitar('/alergias', {
        method: 'POST',
        body: dados,
      }),
    excluir: (id) =>
      requisitar(`/alergias/${id}`, {
        method: 'DELETE',
      }),
  },

  doencas: {
    listar: () => requisitar('/doencas'),
    criar: (dados) =>
      requisitar('/doencas', {
        method: 'POST',
        body: dados,
      }),
    atualizar: (id, dados) =>
      requisitar(`/doencas/${id}`, {
        method: 'PUT',
        body: dados,
      }),
    excluir: (id) =>
      requisitar(`/doencas/${id}`, {
        method: 'DELETE',
      }),
  },
};
