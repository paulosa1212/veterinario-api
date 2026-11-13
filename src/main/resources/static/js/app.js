// Ponto de entrada: monta o layout, cuida das rotas (#/pagina?parametros) e do painel de requisições.
import * as api from './api.js';
import { esc, icone, toast } from './ui.js';
import * as inicio from './paginas/inicio.js';
import * as tutores from './paginas/tutores.js';
import * as pets from './paginas/pets.js';
import * as veterinarios from './paginas/veterinarios.js';
import * as prontuarios from './paginas/prontuarios.js';

const PAGINAS = {
  inicio: { modulo: inicio, titulo: 'Início' },
  tutores: { modulo: tutores, titulo: 'Tutores' },
  pets: { modulo: pets, titulo: 'Pets' },
  veterinarios: { modulo: veterinarios, titulo: 'Veterinários' },
  prontuarios: { modulo: prontuarios, titulo: 'Prontuários' },
};

const sidebar = document.getElementById('sidebar');
const sidebarFundo = document.getElementById('sidebar-fundo');
const painel = document.getElementById('painel-req');

function menu(aberto) {
  sidebar.classList.toggle('aberto', aberto);
  sidebarFundo.hidden = !aberto;
}

function rotear() {
  const [caminho, consulta = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const nome = PAGINAS[caminho] ? caminho : 'inicio';

  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  document.querySelectorAll('[data-rota]').forEach(link => {
    const ativo = link.dataset.rota === nome;
    link.classList.toggle('ativo', ativo);
    if (ativo) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  menu(false);

  // um <main> novo a cada navegação descarta os listeners da página anterior
  const anterior = document.getElementById('conteudo');
  const raiz = anterior.cloneNode(false);
  anterior.replaceWith(raiz);

  document.title = `${PAGINAS[nome].titulo} · ClínicaVet`;
  window.scrollTo(0, 0);
  PAGINAS[nome].modulo.render(raiz, new URLSearchParams(consulta));
}

// ---------- painel de requisições ----------

function classeStatus(status) {
  if (status >= 200 && status < 300) return 'ok';
  if (status >= 400 && status < 500) return 'aviso';
  return 'erro';
}

const comoTexto = valor => (typeof valor === 'string' ? valor : JSON.stringify(valor, null, 2));

function itemRequisicao(r) {
  const bloco = (titulo, conteudo) => `<h3>${titulo}</h3><pre>${esc(conteudo)}</pre>`;
  return `
    <details class="req">
      <summary>
        <span class="metodo metodo-${r.metodo.toLowerCase()}">${r.metodo}</span>
        <span class="req-caminho" title="${esc(r.caminho)}">${esc(r.caminho)}</span>
        <span class="req-status status-${classeStatus(r.status)}">${r.status || 'falhou'}</span>
      </summary>
      <div class="req-detalhe">
        <p class="req-meta">${r.hora.toLocaleTimeString('pt-BR')} · ${r.ms} ms</p>
        ${r.location ? bloco('Location', r.location) : ''}
        ${r.enviado !== undefined ? bloco('Corpo enviado', comoTexto(r.enviado)) : ''}
        ${bloco('Resposta', r.resposta === null || r.resposta === '' ? '(sem corpo)' : comoTexto(r.resposta))}
      </div>
    </details>`;
}

function iniciarPainel() {
  const lista = painel.querySelector('.req-lista');
  const contadores = document.querySelectorAll('[data-contador-req]');
  const semRegistros = '<p class="req-vazio">Nenhuma requisição ainda. Use as telas e cada chamada à API aparece aqui.</p>';
  lista.innerHTML = semRegistros;

  api.aoRegistrar(registro => {
    if (registro) {
      lista.querySelector('.req-vazio')?.remove();
      lista.insertAdjacentHTML('afterbegin', itemRequisicao(registro));
      while (lista.children.length > api.LIMITE_REGISTROS) lista.lastElementChild.remove();
    } else {
      lista.innerHTML = semRegistros;
    }
    const total = api.listarRegistros().length;
    contadores.forEach(contador => {
      contador.textContent = total;
      contador.hidden = total === 0;
    });
  });

  painel.querySelector('[data-limpar-req]').addEventListener('click', () => api.limparRegistros());
}

// ---------- eventos globais ----------

document.addEventListener('click', async e => {
  if (e.target.closest('[data-abrir-requisicoes]')) {
    menu(false);
    painel.classList.toggle('aberto');
  } else if (e.target.closest('[data-fechar-painel]')) {
    painel.classList.remove('aberto');
  } else if (e.target.closest('[data-copiar]')) {
    try {
      await navigator.clipboard.writeText(e.target.closest('[data-copiar]').dataset.copiar);
      toast('ID copiado');
    } catch {
      toast('Não foi possível copiar', 'erro');
    }
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    painel.classList.remove('aberto');
    menu(false);
  }
});

document.getElementById('abrir-menu').addEventListener('click', () => menu(true));
sidebarFundo.addEventListener('click', () => menu(false));

document.querySelectorAll('[data-icone]').forEach(elemento => {
  elemento.outerHTML = icone(elemento.dataset.icone);
});

iniciarPainel();
window.addEventListener('hashchange', rotear);
rotear();
