// Utilitários de interface: ícones, formatação, blocos de HTML, modais, toasts e formulários.
import { ErroApi } from './api.js';

const ICONES = {
  inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  usuarios: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M22 21v-1a6 6 0 0 0-4-5.65"/>',
  pata: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.05Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  estetoscopio: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  prancheta: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h6"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  lixeira: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
  olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  fechar: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  atividade: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  brilho: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
  anterior: '<path d="m15 18-6-6 6-6"/>',
  proxima: '<path d="m9 18 6-6-6-6"/>',
  alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
};

export function icone(nome) {
  return `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nome] ?? ''}</svg>`;
}

export function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// ---------- formatação ----------

export function formatarData(valor) {
  if (!valor) return '—';
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : String(valor);
}

export function ehDataIso(valor) {
  return /^\d{4}-\d{2}-\d{2}$/.test(valor ?? '');
}

export function idade(dataIso) {
  if (!ehDataIso(dataIso)) return '';
  const [ano, mes, dia] = dataIso.split('-').map(Number);
  const hoje = new Date();
  let meses = (hoje.getFullYear() - ano) * 12 + (hoje.getMonth() + 1 - mes);
  if (hoje.getDate() < dia) meses--;
  if (meses < 0) return '';
  if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  const anos = Math.floor(meses / 12);
  return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
}

export function formatarCpf(cpf) {
  const digitos = String(cpf ?? '').replace(/\D/g, '');
  return digitos.length === 11
    ? digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
    : String(cpf ?? '—');
}

export function formatarNumero(valor, sufixo = '') {
  if (valor === null || valor === undefined || valor === '') return '—';
  return `${Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}${sufixo}`;
}

export function hojeIso() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

export function porNome(a, b) {
  return (a.nome ?? '').localeCompare(b.nome ?? '', 'pt-BR');
}

export function contem(valor, busca) {
  return !busca || (valor ?? '').toLowerCase().includes(busca.toLowerCase());
}

export function debounce(funcao, espera = 300) {
  let temporizador;
  return (...args) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcao(...args), espera);
  };
}

// ---------- leitura de formulário (campo vazio vira null) ----------

export function texto(valor) {
  const limpo = String(valor ?? '').trim();
  return limpo === '' ? null : limpo;
}

export function numero(valor) {
  const limpo = String(valor ?? '').trim().replace(',', '.');
  return limpo === '' ? null : Number(limpo);
}

// ---------- blocos de HTML ----------

export function cabecalho(titulo, subtitulo, acoes = '') {
  return `
    <header class="pagina-cabecalho">
      <div>
        <h1>${esc(titulo)}</h1>
        <p>${esc(subtitulo)}</p>
      </div>
      ${acoes}
    </header>`;
}

export function campo(rotulo, controle, { obrigatorio = false, largo = false, dica = '' } = {}) {
  return `
    <label class="campo${largo ? ' largo' : ''}">
      <span class="rotulo">${esc(rotulo)}${obrigatorio ? ' <span class="obrigatorio">*</span>' : ''}</span>
      ${controle}
      ${dica ? `<small class="dica">${esc(dica)}</small>` : ''}
    </label>`;
}

// mapa { valor: rótulo } → <option>s; mantém um valor atual que não esteja no mapa
export function opcoes(mapa, selecionado, textoVazio = 'Selecione…') {
  const atual = selecionado === null || selecionado === undefined ? '' : String(selecionado);
  const itens = Object.entries(mapa);
  if (atual && !(atual in mapa)) itens.push([atual, atual]);
  return `<option value="">${esc(textoVazio)}</option>` + itens
    .map(([valor, rotulo]) => `<option value="${esc(valor)}"${valor === atual ? ' selected' : ''}>${esc(rotulo)}</option>`)
    .join('');
}

export function botaoAcao(acao, id, nomeIcone, titulo, nome = '') {
  return `
    <button type="button" class="botao-icone${acao === 'excluir' ? ' perigo' : ''}" data-acao="${acao}"
      data-id="${esc(id)}" data-nome="${esc(nome)}" title="${esc(titulo)}" aria-label="${esc(titulo)}">${icone(nomeIcone)}</button>`;
}

export function blocoId(id) {
  return `
    <span class="bloco-id">
      <code>${esc(id)}</code>
      <button type="button" class="botao-icone botao-mini" data-copiar="${esc(id)}" title="Copiar ID" aria-label="Copiar ID">${icone('copiar')}</button>
    </span>`;
}

export function carregando(mensagem = 'Carregando…') {
  return `<div class="estado"><span class="spinner"></span><span>${esc(mensagem)}</span></div>`;
}

export function vazio(titulo, detalhe = '') {
  return `
    <div class="estado">
      ${icone('busca')}
      <strong>${esc(titulo)}</strong>
      ${detalhe ? `<p>${esc(detalhe)}</p>` : ''}
    </div>`;
}

export function erroCarregar(erro) {
  return `
    <div class="alerta alerta-erro">
      ${icone('alerta')}
      <div><strong>Não foi possível carregar.</strong> ${erro.status ? `(${erro.status}) ` : ''}${esc(erro.message)}</div>
    </div>`;
}

export function rodapeLista(total, singular, plural) {
  return `<div class="paginacao"><span>${total} ${total === 1 ? singular : plural}</span></div>`;
}

export function paginacao({ pagina, totalPaginas, total }) {
  const varias = totalPaginas > 1;
  return `
    <div class="paginacao">
      <span>${total} ${total === 1 ? 'resultado' : 'resultados'}${varias ? ` · página ${pagina + 1} de ${totalPaginas}` : ''}</span>
      ${varias ? `
        <div class="paginacao-botoes">
          <button type="button" class="botao botao-pequeno" data-pagina="${pagina - 1}"${pagina <= 0 ? ' disabled' : ''}>${icone('anterior')}Anterior</button>
          <button type="button" class="botao botao-pequeno" data-pagina="${pagina + 1}"${pagina >= totalPaginas - 1 ? ' disabled' : ''}>Próxima${icone('proxima')}</button>
        </div>` : ''}
    </div>`;
}

// ---------- toasts ----------

export function toast(mensagem, tipo = 'sucesso') {
  const area = document.getElementById('toasts');
  const item = document.createElement('div');
  item.className = `toast toast-${tipo}`;
  item.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
  item.innerHTML = `${icone(tipo === 'erro' ? 'alerta' : 'check')}<span>${esc(mensagem)}</span>`;
  area.append(item);

  // o container é um popover: reabri-lo coloca os toasts acima de qualquer modal aberto
  if (area.showPopover) {
    if (area.matches(':popover-open')) area.hidePopover();
    area.showPopover();
  }

  setTimeout(() => {
    item.classList.add('saindo');
    setTimeout(() => {
      item.remove();
      if (!area.children.length && area.hidePopover && area.matches(':popover-open')) area.hidePopover();
    }, 200);
  }, tipo === 'erro' ? 5000 : 3000);
}

// ---------- modais ----------

export function abrirModal({ titulo, corpo, rodape = '', tamanho = 'medio', formulario = false }) {
  const dialog = document.createElement('dialog');
  dialog.className = `modal modal-${tamanho}`;
  const tag = formulario ? 'form' : 'div';
  dialog.innerHTML = `
    <${tag} class="modal-caixa"${formulario ? ' novalidate' : ''}>
      <header class="modal-cabecalho">
        <h2>${esc(titulo)}</h2>
        <button type="button" class="botao-icone" data-fechar aria-label="Fechar">${icone('fechar')}</button>
      </header>
      <div class="modal-corpo">${corpo}</div>
      ${rodape ? `<footer class="modal-rodape">${rodape}</footer>` : ''}
    </${tag}>`;
  document.body.append(dialog);

  const caixa = dialog.firstElementChild;
  const fechar = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove());
  dialog.addEventListener('click', e => {
    if (e.target.closest('[data-fechar]')) fechar();
  });

  if (formulario) {
    // ao editar um campo com erro, o destaque some
    caixa.addEventListener('input', e => {
      e.target.classList.remove('invalido');
      e.target.closest('.campo')?.querySelectorAll('.erro-campo').forEach(erro => erro.remove());
    });
  } else {
    // clique fora da caixa fecha (formulários não fecham assim para não perder o que foi digitado)
    dialog.addEventListener('mousedown', e => {
      if (e.target === dialog) fechar();
    });
  }

  dialog.showModal();
  if (formulario) caixa.querySelector('.modal-corpo input, .modal-corpo select, .modal-corpo textarea')?.focus();
  return { dialog, caixa, fechar };
}

export function confirmar({ titulo, mensagem, botao = 'Excluir' }) {
  return new Promise(resolve => {
    let confirmado = false;
    const { dialog, fechar } = abrirModal({
      titulo,
      tamanho: 'pequeno',
      corpo: `<p class="texto-confirmacao">${esc(mensagem)}</p>`,
      rodape: `
        <button type="button" class="botao" data-fechar>Cancelar</button>
        <button type="button" class="botao botao-perigo" data-confirmar>${esc(botao)}</button>`,
    });
    dialog.querySelector('[data-confirmar]').addEventListener('click', () => {
      confirmado = true;
      fechar();
    });
    dialog.addEventListener('close', () => resolve(confirmado));
  });
}

// ---------- erros de formulário ----------

export function limparErros(form) {
  form.querySelectorAll('.erro-campo, .alerta-form').forEach(elemento => elemento.remove());
  form.querySelectorAll('.invalido').forEach(elemento => elemento.classList.remove('invalido'));
}

// Liga cada item de erroCampos ao input com o mesmo name (ou a um container com data-campo)
export function mostrarErros(form, erro) {
  limparErros(form);
  const corpo = form.querySelector('.modal-corpo') ?? form;
  const naoLocalizados = [];

  for (const { campo: nome, mensagem } of erro.campos ?? []) {
    const alvo = form.querySelector(`[name="${CSS.escape(nome)}"], [data-campo="${CSS.escape(nome)}"]`);
    if (!alvo) {
      naoLocalizados.push(`${nome}: ${mensagem}`);
      continue;
    }
    alvo.classList.add('invalido');
    const destino = alvo.matches('input, select, textarea') ? alvo.closest('.campo') ?? alvo.parentElement : alvo;
    destino.insertAdjacentHTML('beforeend', `<small class="erro-campo">${esc(mensagem)}</small>`);
  }

  corpo.insertAdjacentHTML('afterbegin', `
    <div class="alerta alerta-erro alerta-form" role="alert">
      ${icone('alerta')}
      <div>
        <strong>${erro.status ? `${erro.status} · ` : ''}${esc(erro.message)}</strong>
        ${erro.campos?.length ? '<p>Confira os campos destacados.</p>' : ''}
        ${naoLocalizados.length ? `<ul>${naoLocalizados.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>`);

  const primeiro = form.querySelector('.invalido');
  if (primeiro) {
    primeiro.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (primeiro.matches('input, select, textarea')) primeiro.focus({ preventScroll: true });
  } else {
    corpo.scrollTop = 0;
  }
}

// Envia o formulário mostrando "carregando" no botão; devolve a resposta ou null se deu erro
export async function enviar(form, acao) {
  const botao = form.querySelector('[type="submit"]');
  limparErros(form);
  botao.disabled = true;
  botao.classList.add('carregando');
  try {
    return (await acao()) ?? true;
  } catch (erro) {
    if (!(erro instanceof ErroApi)) console.error(erro);
    mostrarErros(form, erro);
    return null;
  } finally {
    botao.disabled = false;
    botao.classList.remove('carregando');
  }
}
