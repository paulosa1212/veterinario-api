// tutores: lista com busca, cadastro/edicao (telefones e endereco) e detalhe com os pets

import { api } from '../api.js';
import { ir } from '../nav.js';
import {
  html, render, icon, cabecalho, vazio, carregando, campo, campoBusca, ligarBusca,
  validar, mostrarErroApi, ocupado, toast, confirmar, texto, normalizar, iniciais, dataBR, soDigitos,
} from '../ui.js';
import { linhaPet } from './comum.js';

const ordenarPorNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

export async function lista({ view }) {
  carregando(view);
  const tutores = (await api('/tutores')).sort(ordenarPorNome);
  const novo = html`<a class="btn btn-pri" href="#/tutores/novo">${icon('plus', 18)}<span class="btn-rotulo">Novo tutor</span></a>`;

  render(view, html`
    ${cabecalho({ titulo: 'Tutores', sub: tutores.length ? `${tutores.length} ${tutores.length === 1 ? 'tutor cadastrado' : 'tutores cadastrados'}` : null, acoes: novo })}
    ${tutores.length ? html`
      ${campoBusca('Buscar por nome, telefone ou cidade')}
      <ul class="lista">${tutores.map(linhaTutor)}</ul>
      <p class="vazio-busca" id="nada" hidden>Nenhum tutor encontrado.</p>` : vazio({
      icone: 'users',
      titulo: 'Nenhum tutor ainda',
      texto: 'Cadastre o primeiro tutor para começar a registrar pets e atendimentos.',
      acao: html`<a class="btn btn-pri" href="#/tutores/novo">${icon('plus', 18)}Cadastrar tutor</a>`,
    })}`);
  ligarBusca(view);
}

function linhaTutor(t) {
  const telefones = t.telefone ?? [];
  const busca = normalizar(`${t.nome} ${telefones.join(' ')} ${telefones.map(soDigitos).join(' ')} ${t.endereco?.cidade ?? ''}`);
  const detalhes = [telefones[0], t.endereco?.cidade].filter(Boolean).join(' · ');
  return html`<li data-busca="${busca}">
    <a class="linha" href="#/tutores/${t.id}">
      <span class="avatar" aria-hidden="true">${iniciais(t.nome)}</span>
      <span class="linha-texto"><strong>${t.nome}</strong><span class="muted">${detalhes}</span></span>
      ${icon('chevronRight', 18)}
    </a>
  </li>`;
}

export async function detalhe({ view, params }) {
  carregando(view);
  const [t, pets] = await Promise.all([api(`/tutores/${params.id}`), api(`/pets/tutor/${params.id}`)]);
  const e = t.endereco;

  render(view, html`
    ${cabecalho({
      titulo: t.nome,
      sub: `Cadastrado em ${dataBR(t.dataCadastro)}`,
      voltar: '#/tutores',
      acoes: html`
        <a class="btn btn-sec" href="#/tutores/${t.id}/editar">${icon('edit', 18)}<span class="btn-rotulo">Editar</span></a>
        <button type="button" class="btn btn-sec btn-icone btn-icone-perigo" id="excluir" aria-label="Excluir tutor" title="Excluir tutor">${icon('trash', 18)}</button>`,
    })}
    <div class="cartao">
      <dl class="dados">
        <div><dt>${(t.telefone ?? []).length > 1 ? 'Telefones' : 'Telefone'}</dt><dd>${(t.telefone ?? []).map((tel) => html`<a href="tel:${soDigitos(tel)}">${tel}</a>`)}</dd></div>
        ${e ? html`<div><dt>Endereço</dt><dd>${e.rua}, ${e.numero}${e.complemento ? ` – ${e.complemento}` : ''}<br>${e.bairro} · ${e.cidade}</dd></div>` : ''}
      </dl>
    </div>
    <section class="bloco" aria-labelledby="titulo-pets">
      <div class="bloco-cab">
        <h2 id="titulo-pets">Pets</h2>
        <a class="btn btn-sec btn-peq" href="#/pets/novo?tutor=${t.id}">${icon('plus', 16)}Adicionar pet</a>
      </div>
      ${pets.length ? html`<ul class="lista">${pets.sort(ordenarPorNome).map((p) => linhaPet(p))}</ul>`
        : html`<p class="vazio-mini">Nenhum pet cadastrado para este tutor.</p>`}
    </section>`);

  view.querySelector('#excluir').addEventListener('click', async () => {
    const ok = await confirmar({
      titulo: 'Excluir tutor?',
      texto: `${t.nome} será removido permanentemente. Essa ação não pode ser desfeita.`,
    });
    if (!ok) return;
    try {
      await api(`/tutores/${t.id}`, { metodo: 'DELETE' });
      toast('Tutor excluído.');
      ir('/tutores');
    } catch (erro) {
      if (erro.expirou) return;
      toast(erro.status === 409 ? 'Este tutor tem pets cadastrados. Exclua os pets antes de excluir o tutor.' : erro.message, 'erro');
    }
  });
}

function linhaTelefone(valor, indice, total) {
  // cada telefone num .campo proprio: o erro aparece embaixo do telefone certo
  return html`<div class="campo campo-tel"><div class="tel-linha">
    <input name="telefone[${indice}]" type="tel" inputmode="tel" autocomplete="tel" data-mascara="tel"
      value="${valor ?? ''}" placeholder="(00) 00000-0000" required minlength="8" maxlength="20"
      aria-label="Telefone ${indice + 1}">
    ${total > 1 ? html`<button type="button" class="btn btn-sec btn-icone" data-remover="${indice}" aria-label="Remover telefone ${indice + 1}">${icon('x', 18)}</button>` : ''}
  </div></div>`;
}

export async function formulario({ view, params }) {
  const editando = Boolean(params.id);
  carregando(view);
  const t = editando ? await api(`/tutores/${params.id}`) : { nome: '', telefone: [''], endereco: {} };
  let telefones = t.telefone?.length ? [...t.telefone] : [''];
  const e = t.endereco ?? {};
  const voltar = editando ? `#/tutores/${t.id}` : '#/tutores';

  render(view, html`
    ${cabecalho({ titulo: editando ? 'Editar tutor' : 'Novo tutor', voltar })}
    <form id="form" class="cartao" novalidate>
      <section class="secao">
        <h2>Dados do tutor</h2>
        ${campo({ nome: 'nome', rotulo: 'Nome completo', valor: t.nome, attrs: { required: true, minlength: 3, maxlength: 50, autocomplete: 'off' } })}
        <fieldset class="campo">
          <legend>Telefones</legend>
          <div id="telefones"></div>
          <button type="button" class="btn btn-link" id="add-tel">${icon('plus', 16)}Adicionar outro telefone</button>
        </fieldset>
      </section>
      <section class="secao">
        <h2>Endereço</h2>
        <div class="grade">
          ${campo({ nome: 'endereco.rua', rotulo: 'Rua', valor: e.rua, largura: '2', attrs: { required: true, minlength: 3, maxlength: 30, autocomplete: 'address-line1' } })}
          ${campo({ nome: 'endereco.numero', rotulo: 'Número', valor: e.numero, attrs: { required: true, maxlength: 10, autocomplete: 'off' } })}
          ${campo({ nome: 'endereco.complemento', rotulo: 'Complemento', valor: e.complemento, attrs: { maxlength: 60, autocomplete: 'address-line2' } })}
          ${campo({ nome: 'endereco.bairro', rotulo: 'Bairro', valor: e.bairro, attrs: { required: true, minlength: 3, maxlength: 30 } })}
          ${campo({ nome: 'endereco.cidade', rotulo: 'Cidade', valor: e.cidade, attrs: { required: true, minlength: 3, maxlength: 50, autocomplete: 'address-level2' } })}
        </div>
      </section>
      <div class="form-acoes">
        <a class="btn btn-sec" href="${voltar}">Cancelar</a>
        <button class="btn btn-pri" type="submit">${editando ? 'Salvar alterações' : 'Cadastrar tutor'}</button>
      </div>
    </form>`);

  const form = view.querySelector('#form');
  const caixaTel = view.querySelector('#telefones');

  // os nomes telefone[0], telefone[1]... batem com os erros que a API devolve
  function desenharTelefones() {
    render(caixaTel, telefones.map((tel, i) => linhaTelefone(tel, i, telefones.length)));
  }
  const lerTelefones = () => [...caixaTel.querySelectorAll('input')].map((i) => i.value);

  desenharTelefones();
  view.querySelector('#add-tel').addEventListener('click', () => {
    telefones = [...lerTelefones(), ''];
    desenharTelefones();
    caixaTel.querySelector('.campo-tel:last-child input').focus();
  });
  caixaTel.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-remover]');
    if (!b) return;
    telefones = lerTelefones().filter((_, i) => i !== Number(b.dataset.remover));
    desenharTelefones();
    caixaTel.querySelector('input').focus();
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!validar(form)) return;
    const corpo = {
      nome: texto(form, 'nome'),
      telefone: lerTelefones().map((v) => v.trim()).filter(Boolean),
      endereco: {
        rua: texto(form, 'endereco.rua'),
        numero: texto(form, 'endereco.numero'),
        complemento: texto(form, 'endereco.complemento'),
        bairro: texto(form, 'endereco.bairro'),
        cidade: texto(form, 'endereco.cidade'),
      },
    };
    await ocupado(form.querySelector('[type=submit]'), async () => {
      try {
        if (editando) {
          await api(`/tutores/${t.id}`, { metodo: 'PUT', corpo });
          toast('Alterações salvas.');
          ir(`/tutores/${t.id}`);
        } else {
          const { id } = await api('/tutores', { metodo: 'POST', corpo });
          toast('Tutor cadastrado.');
          ir(id ? `/tutores/${id}` : '/tutores');
        }
      } catch (erro) {
        mostrarErroApi(form, erro);
      }
    });
  });
}
