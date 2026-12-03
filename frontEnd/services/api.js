import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';

function obterScriptUrl() {
  try {
    const turbo = TurboModuleRegistry?.get?.('SourceCode');
    const urlTurbo = turbo?.getConstants?.()?.scriptURL;
    if (typeof urlTurbo === 'string' && urlTurbo) return urlTurbo;
  } catch {
    // Ignora se TurboModule não estiver disponível
  }

  try {
    const urlConst = NativeModules?.SourceCode?.getConstants?.()?.scriptURL;
    if (typeof urlConst === 'string' && urlConst) return urlConst;
  } catch {
    // Ignora fallback
  }

  const urlLegacy = NativeModules?.SourceCode?.scriptURL;
  if (typeof urlLegacy === 'string' && urlLegacy) return urlLegacy;

  return null;
}

function resolverBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname;
    const ehLocal =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
    if (ehLocal) {
      return `http://${host}:3000/api`;
    }
    return `${window.location.origin}/api`;
  }

  const scriptURL = obterScriptUrl();
  if (typeof scriptURL === 'string') {
    const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
    const host = match?.[1];
    if (
      host &&
      host !== 'localhost' &&
      host !== '127.0.0.1' &&
      !host.endsWith('.exp.direct')
    ) {
      return `http://${host}:3000/api`;
    }
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api';
  }

  return 'http://localhost:3000/api';
}

export const API_BASE_URL = resolverBaseUrl();
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  console.log('[ClinAF API]', API_BASE_URL);
}

export function allSettledSeguro(promises) {
  return Promise.all(
    promises.map((p) =>
      Promise.resolve(p).then(
        (value) => ({ status: 'fulfilled', value }),
        (reason) => ({ status: 'rejected', reason })
      )
    )
  );
}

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
  const { method = 'GET', body, headers = {}, precisaAuth = true, timeoutMs = 15000 } = opcoes;

  const cabecalhos = { ...headers };
  const ehFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (!ehFormData && body !== undefined && !cabecalhos['Content-Type']) {
    cabecalhos['Content-Type'] = 'application/json';
  }

  if (precisaAuth && tokenAtual) {
    cabecalhos.Authorization = `Bearer ${tokenAtual}`;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  let resposta;
  try {
    resposta = await fetch(`${API_BASE_URL}${caminho}`, {
      method,
      headers: cabecalhos,
      body: body === undefined ? undefined : ehFormData ? body : JSON.stringify(body),
      ...(controller ? { signal: controller.signal } : {}),
    });
  } catch (erro) {
    if (erro?.name === 'AbortError') {
      throw new Error(`Tempo esgotado ao conectar ao servidor (${API_BASE_URL}). Verifique se o celular e o PC estão na mesma rede.`);
    }
    throw new Error(`Não foi possível conectar ao servidor (${API_BASE_URL}). Verifique se o backend está rodando.`);
  } finally {
    if (timer) clearTimeout(timer);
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

function montarFormDataDocumento(dados, arquivo) {
  const formData = new FormData();
  Object.entries(dados || {}).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') {
      formData.append(chave, String(valor));
    }
  });

  if (arquivo) {
    if (arquivo.file) {
      formData.append('arquivo', arquivo.file, arquivo.nome || arquivo.file.name);
    } else if (arquivo.uri && Platform.OS !== 'web') {
      formData.append('arquivo', {
        uri: arquivo.uri,
        name: arquivo.nome || 'documento',
        type:
          arquivo.mimeType ||
          (arquivo.tipo === 'pdf' ? 'application/pdf' : 'image/jpeg'),
      });
    }
  }

  return formData;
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
    criar: (dados, arquivo = null) => {
      const temArquivoParaEnvio = Boolean(
        arquivo && (arquivo.file || (arquivo.uri && Platform.OS !== 'web'))
      );
      return requisitar('/documentos', {
        method: 'POST',
        body: temArquivoParaEnvio
          ? montarFormDataDocumento(dados, arquivo)
          : dados,
      });
    },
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

  anvisa: {
    buscarMedicamentos: (q, limite = 20) =>
      requisitar(
        `/anvisa/medicamentos?q=${encodeURIComponent(q || '')}&limite=${limite}`,
        { precisaAuth: false }
      ),
    buscarPorRegistro: (registro) =>
      requisitar(`/anvisa/medicamentos/registro/${encodeURIComponent(registro)}`, {
        precisaAuth: false,
      }),
    listarClasses: () =>
      requisitar('/anvisa/classes', { precisaAuth: false }),
  },
};
