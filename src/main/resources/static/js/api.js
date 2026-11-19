// comunicacao com a API: guarda a sessao (login + credencial) e envia o header Authorization em cada requisicao

const CHAVE = 'clinicavet.sessao';
let memoria = null;

export class ApiError extends Error {
  constructor(status, mensagem, campos = []) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
    // true quando a sessao expirou: o app ja redireciona para o login, as telas nao mostram nada
    this.expirou = false;
  }
}

// a sessao fica no sessionStorage: some ao fechar a aba
export const sessao = {
  get() {
    if (memoria) return memoria;
    try { memoria = JSON.parse(sessionStorage.getItem(CHAVE)); } catch { memoria = null; }
    return memoria;
  },
  salvar(dados) {
    memoria = dados;
    try { sessionStorage.setItem(CHAVE, JSON.stringify(dados)); } catch { /* segue so em memoria */ }
  },
  limpar() {
    memoria = null;
    try { sessionStorage.removeItem(CHAVE); } catch { /* nada a limpar */ }
  },
};

let aoExpirar = () => {};
export function quandoSessaoExpirar(fn) { aoExpirar = fn; }

function base64(texto) {
  let binario = '';
  new TextEncoder().encode(texto).forEach((b) => { binario += String.fromCharCode(b); });
  return btoa(binario);
}

function mensagemPadrao(status) {
  if (status === 403) return 'Você não tem permissão para esta ação.';
  if (status === 404) return 'Registro não encontrado.';
  if (status === 409) return 'Não foi possível concluir: há um conflito com dados existentes.';
  if (status === 422 || status === 400) return 'Revise os dados informados.';
  if (status >= 500) return 'O servidor teve um problema. Tente novamente em instantes.';
  return 'Algo deu errado. Tente novamente.';
}

// faz a requisicao e devolve o JSON; em 201 devolve { id } lido do header Location
export async function api(caminho, { metodo = 'GET', corpo, credencial, sinal } = {}) {
  const headers = { Accept: 'application/json' };
  if (corpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = credencial ?? sessao.get()?.token;
  if (token) headers.Authorization = `Basic ${token}`;

  let res;
  try {
    res = await fetch(caminho, {
      method: metodo,
      headers,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: sinal,
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Verifique sua conexão.');
  }

  // credencial explicita = tentativa de login: quem chamou trata o 401
  if (res.status === 401 && !credencial) {
    aoExpirar();
    const erro = new ApiError(401, 'Sua sessão expirou. Entre novamente.');
    erro.expirou = true;
    throw erro;
  }

  const texto = await res.text();
  let dados = null;
  if (texto) {
    try { dados = JSON.parse(texto); } catch { dados = null; }
  }

  if (!res.ok) {
    throw new ApiError(res.status, dados?.mensagem || mensagemPadrao(res.status), dados?.erroCampos || []);
  }
  if (res.status === 201) {
    const local = res.headers.get('Location');
    return { id: local ? local.split('/').pop() : null };
  }
  return dados;
}

// testa a credencial e descobre o papel: veterinario tem perfil em /veterinarios/me; ADMIN acessa /veterinarios
export async function entrar(login, senha) {
  const credencial = base64(`${login}:${senha}`);
  try {
    const vet = await api('/veterinarios/me', { credencial });
    const dados = { token: credencial, login, papel: 'VETERINARIO', nome: vet.nome };
    sessao.salvar(dados);
    return dados;
  } catch (e) {
    if (e.status === 401) throw new ApiError(401, 'Login ou senha incorretos.');
    if (e.status !== 403) throw e;
  }
  await api('/veterinarios', { credencial });
  const dados = { token: credencial, login, papel: 'ADMIN', nome: login };
  sessao.salvar(dados);
  return dados;
}
