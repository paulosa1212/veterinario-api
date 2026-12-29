// Acesso à API. Toda chamada passa por requisitar() e fica registrada no painel "Requisições".

export const LIMITE_REGISTROS = 50;

const registros = [];
const ouvintes = new Set();

export function aoRegistrar(ouvinte) {
  ouvintes.add(ouvinte);
}

export function listarRegistros() {
  return registros;
}

export function limparRegistros() {
  registros.length = 0;
  ouvintes.forEach(ouvinte => ouvinte(null));
}

export class ErroApi extends Error {
  constructor(status, corpo) {
    super(extrairMensagem(status, corpo));
    this.status = status;
    this.corpo = corpo;
    // formato do GlobalExceptionHandler: { status, mensagem, erroCampos: [{ campo, mensagem }] }
    this.campos = Array.isArray(corpo?.erroCampos) ? corpo.erroCampos : [];
  }
}

const MENSAGENS_PADRAO = {
  400: 'Requisição inválida. Confira os dados enviados.',
  404: 'Recurso não encontrado.',
  405: 'Método não permitido.',
  409: 'Conflito com dados já existentes.',
  415: 'Formato de dados não suportado.',
  500: 'Erro interno na API. Veja o log do Spring.',
};

function extrairMensagem(status, corpo) {
  if (status === 0) return 'Não foi possível conectar à API. Verifique se ela está rodando.';
  if (corpo && typeof corpo === 'object') {
    const mensagem = corpo.mensagem || corpo.detail || corpo.message;
    if (mensagem) return mensagem;
  }
  if (typeof corpo === 'string' && corpo.trim() && !corpo.trim().startsWith('<') && corpo.length < 300) {
    return corpo;
  }
  return MENSAGENS_PADRAO[status] ?? `Erro ${status}`;
}

async function requisitar(metodo, caminho, corpo) {
  const registro = { metodo, caminho, enviado: corpo, hora: new Date() };
  const inicio = performance.now();
  const opcoes = { method: metodo, headers: { Accept: 'application/json' } };
  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(caminho, opcoes);
  } catch (erro) {
    registrar(registro, inicio, 0, `Falha de rede: ${erro.message}`);
    throw new ErroApi(0, null);
  }

  const texto = await resposta.text();
  let dados = null;
  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = texto;
    }
  }
  registro.location = resposta.headers.get('Location');
  registrar(registro, inicio, resposta.status, dados);

  if (!resposta.ok) throw new ErroApi(resposta.status, dados);
  return { dados, location: registro.location };
}

function registrar(registro, inicio, status, resposta) {
  registro.ms = Math.round(performance.now() - inicio);
  registro.status = status;
  registro.resposta = resposta;
  registros.unshift(registro);
  if (registros.length > LIMITE_REGISTROS) registros.pop();
  ouvintes.forEach(ouvinte => ouvinte(registro));
}

const get = async caminho => (await requisitar('GET', caminho)).dados;
const post = (caminho, corpo) => requisitar('POST', caminho, corpo);
const put = (caminho, corpo) => requisitar('PUT', caminho, corpo);
const del = caminho => requisitar('DELETE', caminho);

const id = valor => encodeURIComponent(valor);

function query(parametros) {
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== null && valor !== '') busca.append(chave, valor);
  }
  return busca.toString();
}

// O POST devolve 201 sem corpo; o id do registro criado vem no final do header Location
export function idDaLocation(location) {
  return location ? location.split('/').pop() : null;
}

// Page do Spring Data: aceita a serialização direta (PageImpl) e a via DTO ({ content, page: {...} })
export function lerPagina(pagina) {
  return {
    itens: pagina?.content ?? [],
    pagina: pagina?.number ?? pagina?.page?.number ?? 0,
    totalPaginas: pagina?.totalPages ?? pagina?.page?.totalPages ?? 1,
    total: pagina?.totalElements ?? pagina?.page?.totalElements ?? 0,
  };
}

export const tutores = {
  listar: () => get('/tutores'),
  buscar: tutorId => get(`/tutores/${id(tutorId)}`),
  porNome: (nome, page, size) => get(`/tutores/por-nome?${query({ nome, page, size, sort: 'nome,asc' })}`),
  porData: data => get(`/tutores/por-data?${query({ data })}`),
  criar: dto => post('/tutores', dto),
  atualizar: (tutorId, dto) => put(`/tutores/${id(tutorId)}`, dto),
  excluir: tutorId => del(`/tutores/${id(tutorId)}`),
};

export const pets = {
  listar: () => get('/pets'),
  buscar: petId => get(`/pets/${id(petId)}`),
  porTutor: tutorId => get(`/pets/tutor/${id(tutorId)}`),
  pesquisar: (nome, raca) => get(`/pets/pesquisa?${query({ nome, raca })}`),
  criar: dto => post('/pets', dto),
  atualizar: (petId, dto) => put(`/pets/${id(petId)}`, dto),
  excluir: petId => del(`/pets/${id(petId)}`),
};

export const veterinarios = {
  listar: () => get('/veterinarios'),
  buscar: vetId => get(`/veterinarios/${id(vetId)}`),
  porNome: (nome, page, size) => get(`/veterinarios/por-nome?${query({ nome, page, size, sort: 'nome,asc' })}`),
  criar: dto => post('/veterinarios', dto),
  atualizar: (vetId, dto) => put(`/veterinarios/${id(vetId)}`, dto),
  excluir: vetId => del(`/veterinarios/${id(vetId)}`),
};

export const prontuarios = {
  buscar: prontuarioId => get(`/prontuarios/${id(prontuarioId)}`),
  porPet: petId => get(`/prontuarios/pet/${id(petId)}`),
  porVeterinario: (vetId, page, size) =>
    get(`/prontuarios/veterinario/${id(vetId)}?${query({ page, size, sort: 'dataAtendimento,desc' })}`),
  criar: dto => post('/prontuarios', dto),
  excluir: prontuarioId => del(`/prontuarios/${id(prontuarioId)}`),
  sugerirDiagnostico: async prontuarioId => (await post(`/prontuarios/${id(prontuarioId)}/sugestoes-diagnostico`)).dados,
};
