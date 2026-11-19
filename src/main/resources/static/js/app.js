// ponto de entrada: rotas, layout (menu lateral no desktop, abas no celular) e controle de sessao

import { sessao, quandoSessaoExpirar } from './api.js';
import { ir, sair } from './nav.js';
import { html, render, icon, iniciais, toast, erroPagina } from './ui.js';
import * as entrada from './pages/entrada.js';
import * as tutores from './pages/tutores.js';
import * as pets from './pages/pets.js';
import * as prontuarios from './pages/prontuarios.js';
import * as conta from './pages/conta.js';

const VET = 'VETERINARIO';
const ADMIN = 'ADMIN';

// a ordem importa: "/tutores/novo" antes de "/tutores/:id"
const ROTAS = [
  { padrao: '/login', pagina: entrada.login, publica: true },
  { padrao: '/cadastro', pagina: entrada.cadastro, publica: true },
  { padrao: '/tutores', pagina: tutores.lista, papel: VET, menu: 'tutores' },
  { padrao: '/tutores/novo', pagina: tutores.formulario, papel: VET, menu: 'tutores' },
  { padrao: '/tutores/:id', pagina: tutores.detalhe, papel: VET, menu: 'tutores' },
  { padrao: '/tutores/:id/editar', pagina: tutores.formulario, papel: VET, menu: 'tutores' },
  { padrao: '/pets', pagina: pets.lista, papel: VET, menu: 'pets' },
  { padrao: '/pets/novo', pagina: pets.formulario, papel: VET, menu: 'pets' },
  { padrao: '/pets/:id', pagina: pets.detalhe, papel: VET, menu: 'pets' },
  { padrao: '/pets/:id/editar', pagina: pets.formulario, papel: VET, menu: 'pets' },
  { padrao: '/prontuarios', pagina: prontuarios.lista, papel: VET, menu: 'prontuarios' },
  { padrao: '/prontuarios/novo', pagina: prontuarios.formulario, papel: VET, menu: 'prontuarios' },
  { padrao: '/prontuarios/:id', pagina: prontuarios.detalhe, papel: VET, menu: 'prontuarios' },
  { padrao: '/perfil', pagina: conta.perfil, papel: VET, menu: 'perfil' },
  { padrao: '/admin', pagina: conta.admin, papel: ADMIN, menu: 'admin' },
];

const MENUS = {
  [VET]: [
    { id: 'tutores', texto: 'Tutores', icone: 'users' },
    { id: 'pets', texto: 'Pets', icone: 'paw' },
    { id: 'prontuarios', texto: 'Prontuários', icone: 'clipboard' },
    { id: 'perfil', texto: 'Perfil', icone: 'user' },
  ],
  [ADMIN]: [
    { id: 'admin', texto: 'Veterinários', icone: 'stethoscope' },
  ],
};

const inicioDe = (s) => (s?.papel === ADMIN ? '/admin' : '/tutores');

function lerHash() {
  const [caminho, busca = ''] = (location.hash.slice(1) || '/').split('?');
  return { caminho, query: Object.fromEntries(new URLSearchParams(busca)) };
}

function casar(padrao, caminho) {
  const a = padrao.split('/');
  const b = caminho.split('/');
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

function montarPublico(view) {
  const app = document.getElementById('app');
  delete app.dataset.usuario;
  render(app, html`<div class="publico"></div>`);
  app.firstElementChild.append(view);
}

function montarApp(s, menuAtivo, view) {
  const app = document.getElementById('app');
  if (app.dataset.usuario !== s.login) {
    const itens = MENUS[s.papel];
    const links = itens.map((m) => html`<a href="#/${m.id}" data-menu="${m.id}">${icon(m.icone)}<span>${m.texto}</span></a>`);
    render(app, html`<div class="shell">
      <aside class="lateral">
        <div class="marca">${icon('paw', 22)}<span>ClínicaVet</span></div>
        <nav class="menu" aria-label="Menu principal">${links}</nav>
        <div class="lateral-rodape">
          <span class="avatar" aria-hidden="true">${iniciais(s.nome)}</span>
          <span class="quem"><strong>${s.nome}</strong><span>${s.papel === ADMIN ? 'Administrador' : s.login}</span></span>
          <button type="button" class="btn btn-fantasma btn-peq btn-icone" data-sair aria-label="Sair" title="Sair">${icon('logout', 18)}</button>
        </div>
      </aside>
      <main class="conteudo" id="conteudo"></main>
      <nav class="abas" aria-label="Menu principal">
        ${links}
        ${s.papel === ADMIN ? html`<button type="button" data-sair>${icon('logout')}<span>Sair</span></button>` : ''}
      </nav>
    </div>`);
    app.querySelectorAll('[data-sair]').forEach((b) => b.addEventListener('click', sair));
    app.dataset.usuario = s.login;
  }
  app.querySelectorAll('[data-menu]').forEach((a) => {
    if (a.dataset.menu === menuAtivo) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  app.querySelector('#conteudo').replaceChildren(view);
}

async function navegar() {
  const s = sessao.get();
  const { caminho, query } = lerHash();

  let rota = null;
  let params = null;
  for (const r of ROTAS) {
    params = casar(r.padrao, caminho);
    if (params) { rota = r; break; }
  }
  if (!rota) return ir(s ? inicioDe(s) : '/login');
  if (!rota.publica && !s) return ir('/login');
  if (rota.publica && s) return ir(inicioDe(s));
  if (rota.papel && rota.papel !== s.papel) return ir(inicioDe(s));

  // cada navegacao ganha um container novo: se o usuario sair da pagina antes do fim
  // de uma requisicao, o resultado e desenhado num elemento que ja nao esta na tela
  const view = document.createElement('div');
  if (rota.publica) montarPublico(view);
  else montarApp(s, rota.menu, view);
  window.scrollTo(0, 0);

  const carregar = async () => {
    try {
      await rota.pagina({ view, params, query, sessao: s });
    } catch (e) {
      if (!e.expirou) erroPagina(view, e, carregar);
    }
    const titulo = view.querySelector('h1');
    document.title = titulo ? `${titulo.textContent.trim()} · ClínicaVet` : 'ClínicaVet';
    // leva o foco ao titulo para leitores de tela anunciarem a nova pagina
    if (titulo && view.isConnected && !view.contains(document.activeElement)) {
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
    }
  };
  await carregar();
}

let avisouExpiracao = false;
quandoSessaoExpirar(() => {
  if (!sessao.get()) return;
  sessao.limpar();
  if (!avisouExpiracao) {
    avisouExpiracao = true;
    toast('Sua sessão expirou. Entre novamente.', 'erro');
    setTimeout(() => { avisouExpiracao = false; }, 2000);
  }
  document.getElementById('app').replaceChildren();
  ir('/login');
});

window.addEventListener('hashchange', navegar);
navegar();
