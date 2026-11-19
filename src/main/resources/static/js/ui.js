// utilitarios da interface: template com escape automatico, icones, campos de formulario,
// validacao, toasts, modal de confirmacao e formatacao de valores

/* ---------- template seguro ---------- */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

class Html {
  constructor(texto) { this.texto = texto; }
  toString() { return this.texto; }
}
export const raw = (texto) => new Html(texto);

function juntar(v) {
  if (v instanceof Html) return v.texto;
  if (Array.isArray(v)) return v.map(juntar).join('');
  if (v === null || v === undefined || v === false) return '';
  return esc(v);
}

// html`...`: todo valor interpolado e escapado (protege contra XSS), exceto outros html`` e raw()
export function html(partes, ...valores) {
  let saida = partes[0];
  valores.forEach((v, i) => { saida += juntar(v) + partes[i + 1]; });
  return new Html(saida);
}

export function render(el, conteudo) {
  el.innerHTML = juntar(conteudo);
  return el;
}

/* ---------- icones (traco, 24x24) ---------- */

const ICONES = {
  paw: '<circle cx="8" cy="5.5" r="1.8"/><circle cx="16" cy="5.5" r="1.8"/><circle cx="4.5" cy="11" r="1.8"/><circle cx="19.5" cy="11" r="1.8"/><path d="M12 11c2.6 0 4.8 2.9 5.4 5 .6 2.1-.6 3.8-2.4 3.8-1.2 0-1.9-.7-3-.7s-1.8.7-3 .7c-1.8 0-3-1.7-2.4-3.8.6-2.1 2.8-5 5.4-5Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  stethoscope: '<path d="M5 3v5a5 5 0 0 0 10 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="m3 3 18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6A17.7 17.7 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
};

export function icon(nome, tamanho = 20) {
  return raw(`<svg class="icon" width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome]}</svg>`);
}

/* ---------- blocos de pagina ---------- */

export function cabecalho({ titulo, sub, voltar, acoes }) {
  return html`<header class="pag-cab">
    ${voltar ? html`<a class="voltar" href="${voltar}">${icon('chevronLeft', 18)}Voltar</a>` : ''}
    <div class="pag-cab-linha">
      <div><h1>${titulo}</h1>${sub ? html`<p class="sub">${sub}</p>` : ''}</div>
      ${acoes ? html`<div class="pag-acoes">${acoes}</div>` : ''}
    </div>
  </header>`;
}

export function vazio({ icone, titulo, texto, acao }) {
  return html`<div class="vazio">
    <div class="vazio-icone">${icon(icone, 24)}</div>
    <h2>${titulo}</h2>
    <p>${texto}</p>
    ${acao || ''}
  </div>`;
}

export function carregando(view) {
  render(view, html`<div class="carregando-pagina" role="status"><span class="spinner"></span><span class="sr">Carregando…</span></div>`);
}

export function erroPagina(view, erro, tentarDeNovo) {
  render(view, html`<div class="vazio">
    <div class="vazio-icone">${icon('alert', 24)}</div>
    <h1 class="vazio-titulo">Não foi possível carregar</h1>
    <p>${erro.message}</p>
    <button type="button" class="btn btn-sec" id="tentar">Tentar novamente</button>
  </div>`);
  view.querySelector('#tentar').addEventListener('click', tentarDeNovo);
}

export function campoBusca(placeholder) {
  return html`<div class="busca">
    ${icon('search', 18)}
    <label class="sr" for="busca">${placeholder}</label>
    <input id="busca" type="search" placeholder="${placeholder}" autocomplete="off" enterkeyhint="search">
  </div>`;
}

// filtra na hora os itens da lista (cada <li> tem data-busca com o texto normalizado)
export function ligarBusca(view) {
  const input = view.querySelector('#busca');
  const itens = [...view.querySelectorAll('[data-busca]')];
  const nada = view.querySelector('#nada');
  if (!input) return;
  input.addEventListener('input', () => {
    const termo = normalizar(input.value.trim());
    let visiveis = 0;
    itens.forEach((li) => {
      const ok = li.dataset.busca.includes(termo);
      li.hidden = !ok;
      if (ok) visiveis++;
    });
    if (nada) nada.hidden = visiveis > 0;
  });
}

/* ---------- campos de formulario ---------- */

const idDe = (nome) => `c-${nome.replace(/[^\w-]/g, '-')}`;

function atributos(obj = {}) {
  return raw(Object.entries(obj)
    .filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`))
    .join(''));
}

function rotuloDe(id, rotulo, obrigatorio) {
  return html`<label for="${id}">${rotulo}${obrigatorio ? '' : html` <span class="opcional">(opcional)</span>`}</label>`;
}

function dicaDe(id, dica) {
  return dica ? html`<p class="dica" id="${id}-dica">${dica}</p>` : '';
}

const descricao = (id, dica) => (dica ? raw(` aria-describedby="${id}-dica" data-dica="${id}-dica"`) : '');

// campo de texto/numero/data; campos sem "required" mostram "(opcional)" no rotulo
export function campo({ nome, rotulo, tipo = 'text', valor, dica, unidade, largura, attrs = {} }) {
  const id = idDe(nome);
  let controle;
  if (tipo === 'textarea') {
    controle = html`<textarea id="${id}" name="${nome}"${atributos(attrs)}${descricao(id, dica)}>${valor ?? ''}</textarea>`;
  } else {
    controle = html`<input id="${id}" name="${nome}" type="${tipo}" value="${valor ?? ''}"${atributos(attrs)}${descricao(id, dica)}>`;
    if (unidade) controle = html`<div class="com-unidade">${controle}<span class="unidade" aria-hidden="true">${unidade}</span></div>`;
  }
  return html`<div class="campo${largura ? ` campo-${largura}` : ''}">
    ${rotuloDe(id, rotulo, attrs.required)}
    ${controle}
    ${dicaDe(id, dica)}
  </div>`;
}

export function campoSenha({ nome, rotulo, dica, attrs = {} }) {
  const id = idDe(nome);
  return html`<div class="campo">
    ${rotuloDe(id, rotulo, true)}
    <div class="senha">
      <input id="${id}" name="${nome}" type="password"${atributos({ required: true, ...attrs })}${descricao(id, dica)}>
      <button type="button" class="senha-ver" aria-label="Mostrar senha" aria-pressed="false">${icon('eye', 18)}</button>
    </div>
    ${dicaDe(id, dica)}
  </div>`;
}

export function selecao({ nome, rotulo, opcoes, valor, vazio = 'Selecione', dica, largura, attrs = {} }) {
  const id = idDe(nome);
  return html`<div class="campo${largura ? ` campo-${largura}` : ''}">
    ${rotuloDe(id, rotulo, attrs.required)}
    <select id="${id}" name="${nome}"${atributos(attrs)}${descricao(id, dica)}>
      <option value="">${vazio}</option>
      ${opcoes.map(([v, t]) => html`<option value="${v}"${String(v) === String(valor ?? '') ? raw(' selected') : ''}>${t}</option>`)}
    </select>
    ${dicaDe(id, dica)}
  </div>`;
}

// grupo de botoes de opcao (Macho/Femea, Sim/Nao)
export function opcoesBotao({ nome, rotulo, opcoes, valor, obrigatorio = true }) {
  return html`<fieldset class="campo">
    <legend>${rotulo}${obrigatorio ? '' : html` <span class="opcional">(opcional)</span>`}</legend>
    <div class="segmentado">
      ${opcoes.map(([v, t]) => html`<label><input type="radio" name="${nome}" value="${v}"${v === valor ? raw(' checked') : ''}${obrigatorio ? raw(' required') : ''}><span>${t}</span></label>`)}
    </div>
  </fieldset>`;
}

/* ---------- leitura e validacao de formularios ---------- */

export function texto(form, nome) {
  const v = form.elements[nome]?.value?.trim();
  return v ? v : null;
}

export function numero(form, nome) {
  const v = form.elements[nome]?.value;
  return v === '' || v === undefined ? null : Number(v);
}

function mensagemDe(el) {
  const v = el.validity;
  if (v.customError) return el.validationMessage;
  // data/numero digitado pela metade: o valor fica vazio, mas a mensagem certa e "invalido"
  if (v.badInput) return el.type === 'date' ? 'Data incompleta ou inválida.' : 'Valor inválido.';
  if (v.valueMissing) return el.type === 'radio' || el.tagName === 'SELECT' ? 'Escolha uma opção.' : 'Campo obrigatório.';
  if (v.tooShort) return `Use pelo menos ${el.minLength} caracteres.`;
  if (v.tooLong) return `Use no máximo ${el.maxLength} caracteres.`;
  if (v.rangeOverflow) return el.type === 'date' ? 'A data não pode ser no futuro.' : `O valor máximo é ${el.max}.`;
  if (v.rangeUnderflow) return `O valor mínimo é ${el.min}.`;
  if (v.stepMismatch) return 'Use menos casas decimais.';
  if (v.patternMismatch) return el.dataset.erro || 'Formato inválido.';
  return el.validationMessage;
}

function restaurarDescricao(el) {
  if (el.dataset.dica) el.setAttribute('aria-describedby', el.dataset.dica);
  else el.removeAttribute('aria-describedby');
}

export function marcarErro(form, nome, mensagem) {
  const el = form.querySelector(`[name="${CSS.escape(nome)}"]`);
  if (!el) return null;
  const caixa = el.closest('.campo') || el.parentElement;
  caixa.querySelector('.campo-erro')?.remove();
  const p = document.createElement('p');
  p.className = 'campo-erro';
  p.id = `${idDe(nome)}-erro`;
  p.textContent = mensagem;
  caixa.append(p);
  const alvos = el.type === 'radio' ? form.querySelectorAll(`[name="${CSS.escape(nome)}"]`) : [el];
  alvos.forEach((a) => {
    a.setAttribute('aria-invalid', 'true');
    a.setAttribute('aria-describedby', [a.dataset.dica, p.id].filter(Boolean).join(' '));
  });
  return el;
}

export function limparErros(form) {
  form.querySelectorAll('.campo-erro').forEach((p) => p.remove());
  form.querySelectorAll('[aria-invalid]').forEach((el) => { el.removeAttribute('aria-invalid'); restaurarDescricao(el); });
  form.querySelector('.form-alerta')?.remove();
}

function alertaForm(form, mensagem) {
  const div = document.createElement('div');
  div.className = 'form-alerta';
  div.setAttribute('role', 'alert');
  div.textContent = mensagem;
  form.prepend(div);
}

// valida com as regras do HTML (required, minlength, max...) e mostra a mensagem embaixo de cada campo
export function validar(form) {
  limparErros(form);
  form.querySelectorAll('[data-mascara="cpf"]').forEach((el) => {
    el.setCustomValidity(el.value && !cpfValido(el.value) ? 'CPF inválido. Confira os números.' : '');
  });
  const vistos = new Set();
  let primeiro = null;
  for (const el of form.elements) {
    if (!el.name || !el.willValidate || vistos.has(el.name) || el.checkValidity()) continue;
    vistos.add(el.name);
    marcarErro(form, el.name, mensagemDe(el));
    primeiro ??= el;
  }
  primeiro?.focus();
  return !primeiro;
}

const capitalizar = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// mostra o erro da API: erros de campo (422) embaixo de cada campo; o resto num alerta no topo
export function mostrarErroApi(form, erro) {
  if (erro.expirou) return;
  limparErros(form);
  const soltos = [];
  let primeiro = null;
  for (const { campo: nome, mensagem } of erro.campos || []) {
    const el = marcarErro(form, nome, capitalizar(mensagem));
    if (el) primeiro ??= el;
    else soltos.push(capitalizar(mensagem));
  }
  if (soltos.length) alertaForm(form, soltos.join(' '));
  else if (!primeiro) alertaForm(form, capitalizar(erro.message));
  primeiro?.focus();
}

// transforma um 409 da API (ex.: "CPF ja cadastrado") em erro no campo certo
export function conflitoNoCampo(erro, regras) {
  if (erro.status !== 409) return erro;
  const msg = (erro.message || '').toLowerCase();
  const regra = regras.find((r) => msg.includes(r.contem));
  if (regra) erro.campos = [{ campo: regra.campo, mensagem: regra.mensagem }];
  return erro;
}

// desativa o botao e mostra carregando enquanto a acao roda (evita envio duplicado)
export async function ocupado(botao, acao) {
  botao.disabled = true;
  botao.classList.add('carregando');
  botao.setAttribute('aria-busy', 'true');
  try {
    return await acao();
  } finally {
    botao.disabled = false;
    botao.classList.remove('carregando');
    botao.removeAttribute('aria-busy');
  }
}

/* ---------- comportamentos globais ---------- */

// mostrar/ocultar senha
document.addEventListener('click', (e) => {
  const botao = e.target.closest('.senha-ver');
  if (!botao) return;
  const input = botao.parentElement.querySelector('input');
  const mostrar = input.type === 'password';
  input.type = mostrar ? 'text' : 'password';
  botao.setAttribute('aria-pressed', String(mostrar));
  botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
  render(botao, icon(mostrar ? 'eyeOff' : 'eye', 18));
});

// mascaras de CPF e telefone (ao apagar, nao reformata para nao "travar" o cursor)
document.addEventListener('input', (e) => {
  const el = e.target;
  const tipo = el.dataset?.mascara;
  if (tipo && !e.inputType?.startsWith('delete')) {
    el.value = tipo === 'cpf' ? mascaraCpf(el.value) : mascaraTel(el.value);
  }
});

// ao corrigir um campo com erro, o erro some
function limparAoEditar(e) {
  const el = e.target;
  if (!el.matches?.('[aria-invalid]')) return;
  const caixa = el.closest('.campo');
  caixa?.querySelector('.campo-erro')?.remove();
  (caixa || el).querySelectorAll?.('[aria-invalid]').forEach((i) => { i.removeAttribute('aria-invalid'); restaurarDescricao(i); });
  el.removeAttribute('aria-invalid');
  restaurarDescricao(el);
  if (el.dataset.mascara === 'cpf') el.setCustomValidity('');
}
document.addEventListener('input', limparAoEditar);
document.addEventListener('change', limparAoEditar);

/* ---------- toasts e confirmacao ---------- */

export function toast(mensagem, tipo = 'ok') {
  const caixa = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = `toast${tipo === 'erro' ? ' toast-erro' : ''}`;
  t.textContent = mensagem;
  caixa.append(t);
  setTimeout(() => {
    t.classList.add('saindo');
    setTimeout(() => t.remove(), 300);
  }, tipo === 'erro' ? 6000 : 3500);
}

// modal acessivel (Esc fecha, foco preso dentro); resolve true se confirmar
export function confirmar({ titulo, texto: mensagem, acao = 'Excluir', perigo = true }) {
  return new Promise((resolve) => {
    const anterior = document.activeElement;
    const fundo = document.createElement('div');
    fundo.className = 'modal-fundo';
    render(fundo, html`<div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-titulo" aria-describedby="modal-texto">
      <h2 id="modal-titulo">${titulo}</h2>
      <p id="modal-texto">${mensagem}</p>
      <div class="modal-acoes">
        <button type="button" class="btn btn-sec" data-resposta="nao">Cancelar</button>
        <button type="button" class="btn ${perigo ? 'btn-perigo' : 'btn-pri'}" data-resposta="sim">${acao}</button>
      </div>
    </div>`);
    const botoes = [...fundo.querySelectorAll('button')];

    function fechar(resposta) {
      document.removeEventListener('keydown', teclado);
      fundo.remove();
      anterior?.focus?.();
      resolve(resposta);
    }
    function teclado(e) {
      if (e.key === 'Escape') fechar(false);
      if (e.key === 'Tab') {
        const i = botoes.indexOf(document.activeElement);
        const proximo = e.shiftKey ? (i <= 0 ? botoes.length - 1 : i - 1) : (i + 1) % botoes.length;
        e.preventDefault();
        botoes[proximo].focus();
      }
    }
    fundo.addEventListener('click', (e) => {
      if (e.target === fundo) return fechar(false);
      const b = e.target.closest('[data-resposta]');
      if (b) fechar(b.dataset.resposta === 'sim');
    });
    document.addEventListener('keydown', teclado);
    document.body.append(fundo);
    botoes[0].focus();
  });
}

/* ---------- formatacao ---------- */

export const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');

export const normalizar = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function iniciais(nome) {
  const partes = String(nome ?? '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (partes[0][0] + ultima).toUpperCase();
}

export function hojeISO() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// "2026-10-30" -> "30/10/2026" sem passar por Date (evita erro de fuso horario)
export function dataBR(iso) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso ?? '')) return iso || '—';
  return iso.slice(0, 10).split('-').reverse().join('/');
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export function diaMes(iso) {
  const [, m, d] = (iso ?? '').slice(0, 10).split('-');
  return { dia: d ?? '', mes: MESES[Number(m) - 1] ?? '', ano: (iso ?? '').slice(0, 4) };
}

export function idade(iso) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso ?? '')) return null;
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  const hoje = new Date();
  let meses = (hoje.getFullYear() - a) * 12 + (hoje.getMonth() + 1 - m);
  if (hoje.getDate() < d) meses--;
  if (meses < 1) return 'menos de 1 mês';
  if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  const anos = Math.floor(meses / 12);
  return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
}

export const decimal = (n, casas = 3) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: casas });
export const peso = (n) => (n === null || n === undefined ? null : `${decimal(n)} kg`);

export function cpfValido(v) {
  const d = soDigitos(v);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const digito = (n) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

export function mascaraCpf(v) {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function mascaraTel(v) {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/* ---------- rotulos dos enums da API ---------- */

export const ROTULOS = {
  especie: { CANINA: 'Canina', FELINA: 'Felina', AVE: 'Ave', ROEDOR: 'Roedor', REPTIL: 'Réptil', OUTRA: 'Outra' },
  sexo: { MACHO: 'Macho', FEMEA: 'Fêmea' },
  tipo: { CONSULTA: 'Consulta', RETORNO: 'Retorno', EMERGENCIA: 'Emergência', VACINACAO: 'Vacinação', EXAME: 'Exame', CIRURGIA: 'Cirurgia' },
  mucosas: { NORMOCORADAS: 'Normocoradas', HIPOCORADAS: 'Hipocoradas', ICTERICAS: 'Ictéricas', CIANOTICAS: 'Cianóticas', CONGESTAS: 'Congestas' },
  hidratacao: { NORMAL: 'Normal', DESIDRATACAO_LEVE: 'Desidratação leve', MODERADA: 'Desidratação moderada', GRAVE: 'Desidratação grave' },
  probabilidade: { ALTA: 'Alta', MEDIA: 'Média', BAIXA: 'Baixa' },
};

export const rotulo = (grupo, valor) => ROTULOS[grupo]?.[valor] ?? valor ?? '—';
export const opcoesDe = (grupo) => Object.entries(ROTULOS[grupo]);
