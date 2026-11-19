// pets: lista com busca, cadastro/edicao e detalhe com o historico de atendimentos

import { api } from '../api.js';
import { ir } from '../nav.js';
import {
  html, render, icon, cabecalho, vazio, carregando, campo, selecao, opcoesBotao, campoBusca, ligarBusca,
  validar, mostrarErroApi, ocupado, toast, confirmar, texto, numero, rotulo, opcoesDe, idade, dataBR,
  peso, hojeISO, soDigitos,
} from '../ui.js';
import { linhaPet, linhaProntuario } from './comum.js';

const ordenarPorNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

export async function lista({ view }) {
  carregando(view);
  const [pets, tutores] = await Promise.all([api('/pets'), api('/tutores')]);
  const nomeTutor = Object.fromEntries(tutores.map((t) => [t.id, t.nome]));
  pets.sort(ordenarPorNome);
  const novo = html`<a class="btn btn-pri" href="#/pets/novo">${icon('plus', 18)}<span class="btn-rotulo">Novo pet</span></a>`;

  render(view, html`
    ${cabecalho({ titulo: 'Pets', sub: pets.length ? `${pets.length} ${pets.length === 1 ? 'pet cadastrado' : 'pets cadastrados'}` : null, acoes: novo })}
    ${pets.length ? html`
      ${campoBusca('Buscar por nome, raça, espécie ou tutor')}
      <ul class="lista">${pets.map((p) => linhaPet(p, nomeTutor[p.tutorId]))}</ul>
      <p class="vazio-busca" id="nada" hidden>Nenhum pet encontrado.</p>` : vazio({
      icone: 'paw',
      titulo: 'Nenhum pet ainda',
      texto: tutores.length ? 'Cadastre o primeiro pet de um dos seus tutores.' : 'Antes de cadastrar um pet, cadastre o tutor responsável por ele.',
      acao: tutores.length
        ? html`<a class="btn btn-pri" href="#/pets/novo">${icon('plus', 18)}Cadastrar pet</a>`
        : html`<a class="btn btn-pri" href="#/tutores/novo">${icon('plus', 18)}Cadastrar tutor</a>`,
    })}`);
  ligarBusca(view);
}

export async function detalhe({ view, params }) {
  carregando(view);
  const pet = await api(`/pets/${params.id}`);
  const [tutor, prontuarios] = await Promise.all([api(`/tutores/${pet.tutorId}`), api(`/prontuarios/pet/${pet.id}`)]);
  prontuarios.sort((a, b) => b.dataAtendimento.localeCompare(a.dataAtendimento));
  const anos = idade(pet.dataNascimento);

  render(view, html`
    ${cabecalho({
      titulo: pet.nome,
      sub: `${rotulo('especie', pet.especie)} · ${pet.raca}`,
      voltar: '#/pets',
      acoes: html`
        <a class="btn btn-sec" href="#/pets/${pet.id}/editar">${icon('edit', 18)}<span class="btn-rotulo">Editar</span></a>
        <button type="button" class="btn btn-sec btn-icone btn-icone-perigo" id="excluir" aria-label="Excluir pet" title="Excluir pet">${icon('trash', 18)}</button>`,
    })}
    <div class="cartao">
      <dl class="dados">
        <div><dt>Sexo</dt><dd>${rotulo('sexo', pet.sexo)}</dd></div>
        <div><dt>Idade</dt><dd>${anos ?? '—'}${anos ? html` <span class="muted">(${dataBR(pet.dataNascimento)})</span>` : ''}</dd></div>
        <div><dt>Peso</dt><dd>${peso(pet.peso) ?? '—'}</dd></div>
        <div><dt>Castrado</dt><dd>${pet.castrado || '—'}</dd></div>
        <div><dt>Pelagem</dt><dd>${pet.corPelagem || '—'}</dd></div>
        <div><dt>Tutor</dt><dd><a href="#/tutores/${tutor.id}">${tutor.nome}</a>${tutor.telefone?.[0] ? html`<a class="muted" href="tel:${soDigitos(tutor.telefone[0])}">${tutor.telefone[0]}</a>` : ''}</dd></div>
      </dl>
    </div>
    <section class="bloco" aria-labelledby="titulo-hist">
      <div class="bloco-cab">
        <h2 id="titulo-hist">Atendimentos</h2>
        <a class="btn btn-pri btn-peq" href="#/prontuarios/novo?pet=${pet.id}">${icon('plus', 16)}Novo atendimento</a>
      </div>
      ${prontuarios.length ? html`<ul class="lista">${prontuarios.map((p) => linhaProntuario(p, {
        titulo: p.queixaPrincipal,
        detalhe: p.diagnosticoDefinitivo || p.diagnosticoPresuntivo || 'Sem diagnóstico registrado',
      }))}</ul>`
        : html`<p class="vazio-mini">Nenhum atendimento registrado para ${pet.nome}.</p>`}
    </section>`);

  view.querySelector('#excluir').addEventListener('click', async () => {
    const ok = await confirmar({
      titulo: 'Excluir pet?',
      texto: `${pet.nome} será removido permanentemente. Essa ação não pode ser desfeita.`,
    });
    if (!ok) return;
    try {
      await api(`/pets/${pet.id}`, { metodo: 'DELETE' });
      toast('Pet excluído.');
      ir(`/tutores/${tutor.id}`);
    } catch (erro) {
      if (erro.expirou) return;
      toast(erro.status === 409 ? 'Este pet tem atendimentos registrados e não pode ser excluído.' : erro.message, 'erro');
    }
  });
}

export async function formulario({ view, params, query }) {
  const editando = Boolean(params.id);
  carregando(view);
  const [tutores, pet] = await Promise.all([
    api('/tutores'),
    editando ? api(`/pets/${params.id}`) : Promise.resolve({ tutorId: query.tutor }),
  ]);
  tutores.sort(ordenarPorNome);
  const voltar = editando ? `#/pets/${pet.id}` : (query.tutor ? `#/tutores/${query.tutor}` : '#/pets');

  if (!tutores.length) {
    render(view, html`
      ${cabecalho({ titulo: 'Novo pet', voltar })}
      ${vazio({
        icone: 'users',
        titulo: 'Cadastre um tutor primeiro',
        texto: 'Todo pet precisa de um tutor responsável.',
        acao: html`<a class="btn btn-pri" href="#/tutores/novo">${icon('plus', 18)}Cadastrar tutor</a>`,
      })}`);
    return;
  }

  render(view, html`
    ${cabecalho({ titulo: editando ? `Editar ${pet.nome}` : 'Novo pet', voltar })}
    <form id="form" class="cartao" novalidate>
      <section class="secao">
        <h2>Identificação</h2>
        <div class="grade">
          ${campo({ nome: 'nome', rotulo: 'Nome', valor: pet.nome, attrs: { required: true, maxlength: 255, autocomplete: 'off' } })}
          ${selecao({ nome: 'tutorId', rotulo: 'Tutor', valor: pet.tutorId, opcoes: tutores.map((t) => [t.id, t.nome]), vazio: 'Selecione o tutor', attrs: { required: true } })}
          ${selecao({ nome: 'especie', rotulo: 'Espécie', valor: pet.especie, opcoes: opcoesDe('especie'), attrs: { required: true } })}
          ${campo({ nome: 'raca', rotulo: 'Raça', valor: pet.raca, dica: 'Use SRD se não tiver raça definida.', attrs: { required: true, maxlength: 255 } })}
        </div>
        ${opcoesBotao({ nome: 'sexo', rotulo: 'Sexo', valor: pet.sexo, opcoes: opcoesDe('sexo') })}
      </section>
      <section class="secao">
        <h2>Características</h2>
        <div class="grade">
          ${campo({ nome: 'dataNascimento', rotulo: 'Data de nascimento', tipo: 'date', valor: pet.dataNascimento, dica: 'Se não souber o dia exato, use uma data aproximada.', attrs: { required: true, max: hojeISO() } })}
          ${campo({ nome: 'peso', rotulo: 'Peso', tipo: 'number', valor: pet.peso, unidade: 'kg', attrs: { required: true, min: 0.001, max: 999.999, step: 0.001, inputmode: 'decimal' } })}
          ${campo({ nome: 'corPelagem', rotulo: 'Cor da pelagem', valor: pet.corPelagem, attrs: { maxlength: 255 } })}
        </div>
        ${opcoesBotao({ nome: 'castrado', rotulo: 'Castrado', valor: pet.castrado, opcoes: [['Sim', 'Sim'], ['Não', 'Não']] })}
      </section>
      <div class="form-acoes">
        <a class="btn btn-sec" href="${voltar}">Cancelar</a>
        <button class="btn btn-pri" type="submit">${editando ? 'Salvar alterações' : 'Cadastrar pet'}</button>
      </div>
    </form>`);

  const form = view.querySelector('#form');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!validar(form)) return;
    const corpo = {
      nome: texto(form, 'nome'),
      tutorId: texto(form, 'tutorId'),
      especie: texto(form, 'especie'),
      raca: texto(form, 'raca'),
      sexo: form.elements.sexo.value,
      dataNascimento: texto(form, 'dataNascimento'),
      peso: numero(form, 'peso'),
      corPelagem: texto(form, 'corPelagem'),
      castrado: form.elements.castrado.value,
    };
    await ocupado(form.querySelector('[type=submit]'), async () => {
      try {
        if (editando) {
          await api(`/pets/${pet.id}`, { metodo: 'PUT', corpo });
          toast('Alterações salvas.');
          ir(`/pets/${pet.id}`);
        } else {
          const { id } = await api('/pets', { metodo: 'POST', corpo });
          toast('Pet cadastrado.');
          ir(id ? `/pets/${id}` : '/pets');
        }
      } catch (erro) {
        mostrarErroApi(form, erro);
      }
    });
  });
}
