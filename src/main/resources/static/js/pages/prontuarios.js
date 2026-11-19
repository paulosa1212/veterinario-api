// prontuarios: lista paginada, registro de atendimento, detalhe e apoio ao diagnostico com IA

import { api } from '../api.js';
import { ir } from '../nav.js';
import {
  html, render, icon, cabecalho, vazio, carregando, campo, selecao, validar, mostrarErroApi, ocupado,
  toast, confirmar, texto, numero, rotulo, opcoesDe, dataBR, decimal, peso, hojeISO, idade,
} from '../ui.js';
import { linhaProntuario, seloTipo } from './comum.js';

const POR_PAGINA = 15;

export async function lista({ view, query }) {
  carregando(view);
  const pagina = Math.max(1, Number(query.pagina) || 1);
  const [dados, pets] = await Promise.all([
    api(`/prontuarios?page=${pagina - 1}&size=${POR_PAGINA}&sort=dataAtendimento,desc&sort=dataCadastro,desc`),
    api('/pets'),
  ]);
  const nomePet = Object.fromEntries(pets.map((p) => [p.id, p.nome]));
  const itens = dados.content ?? [];
  const info = dados.page ?? dados; // o Spring pode devolver a paginacao na raiz ou em "page"
  const totalPaginas = info.totalPages ?? 1;
  const total = info.totalElements ?? itens.length;
  const novo = html`<a class="btn btn-pri" href="#/prontuarios/novo">${icon('plus', 18)}<span class="btn-rotulo">Novo atendimento</span></a>`;

  render(view, html`
    ${cabecalho({ titulo: 'Prontuários', sub: total ? `${total} ${total === 1 ? 'atendimento registrado' : 'atendimentos registrados'}` : null, acoes: novo })}
    ${itens.length ? html`
      <ul class="lista">${itens.map((p) => linhaProntuario(p, { titulo: nomePet[p.petId] ?? 'Pet', detalhe: p.queixaPrincipal }))}</ul>
      ${totalPaginas > 1 ? html`<nav class="paginacao" aria-label="Paginação">
        ${pagina > 1 ? html`<a class="btn btn-sec btn-peq" href="#/prontuarios?pagina=${pagina - 1}">${icon('chevronLeft', 16)}Anterior</a>` : html`<span></span>`}
        <span>Página ${pagina} de ${totalPaginas}</span>
        ${pagina < totalPaginas ? html`<a class="btn btn-sec btn-peq" href="#/prontuarios?pagina=${pagina + 1}">Próxima${icon('chevronRight', 16)}</a>` : html`<span></span>`}
      </nav>` : ''}` : vazio({
      icone: 'clipboard',
      titulo: 'Nenhum atendimento ainda',
      texto: pets.length ? 'Registre o primeiro atendimento de um dos seus pets.' : 'Para registrar um atendimento, cadastre antes o tutor e o pet.',
      acao: pets.length
        ? html`<a class="btn btn-pri" href="#/prontuarios/novo">${icon('plus', 18)}Novo atendimento</a>`
        : html`<a class="btn btn-pri" href="#/tutores/novo">${icon('plus', 18)}Cadastrar tutor</a>`,
    })}`);
}

export async function formulario({ view, query }) {
  carregando(view);
  const [pets, tutores] = await Promise.all([api('/pets'), api('/tutores')]);
  const nomeTutor = Object.fromEntries(tutores.map((t) => [t.id, t.nome]));
  const petsPorId = Object.fromEntries(pets.map((p) => [p.id, p]));
  pets.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const petInicial = petsPorId[query.pet];
  const voltar = petInicial ? `#/pets/${petInicial.id}` : '#/prontuarios';

  if (!pets.length) {
    render(view, html`
      ${cabecalho({ titulo: 'Novo atendimento', voltar })}
      ${vazio({
        icone: 'paw',
        titulo: 'Cadastre um pet primeiro',
        texto: 'O atendimento é registrado no prontuário de um pet.',
        acao: html`<a class="btn btn-pri" href="#/pets/novo">${icon('plus', 18)}Cadastrar pet</a>`,
      })}`);
    return;
  }

  render(view, html`
    ${cabecalho({ titulo: 'Novo atendimento', voltar })}
    <form id="form" class="cartao" novalidate>
      <div class="aviso">${icon('alert', 18)}<span>Revise antes de salvar: o prontuário não pode ser editado depois de registrado.</span></div>

      <section class="secao">
        <h2>Atendimento</h2>
        <div class="grade">
          ${selecao({ nome: 'petId', rotulo: 'Pet', valor: petInicial?.id, largura: '2', vazio: 'Selecione o pet',
            opcoes: pets.map((p) => [p.id, `${p.nome} — ${nomeTutor[p.tutorId] ?? 'tutor'}`]), attrs: { required: true } })}
          ${campo({ nome: 'dataAtendimento', rotulo: 'Data', tipo: 'date', valor: hojeISO(), attrs: { required: true, max: hojeISO() } })}
          ${selecao({ nome: 'tipoAtendimento', rotulo: 'Tipo', valor: 'CONSULTA', opcoes: opcoesDe('tipo'), attrs: { required: true } })}
        </div>
      </section>

      <section class="secao">
        <h2>Anamnese</h2>
        ${campo({ nome: 'queixaPrincipal', rotulo: 'Queixa principal', attrs: { required: true, maxlength: 255, placeholder: 'Ex.: vômito há 2 dias' } })}
        ${campo({ nome: 'anamnese', rotulo: 'Histórico', tipo: 'textarea', attrs: { required: true, rows: 4, placeholder: 'Início, evolução, sinais observados pelo tutor…' } })}
        <div class="grade">
          ${campo({ nome: 'medicamentoEmUso', rotulo: 'Medicamentos em uso', attrs: { maxlength: 255 } })}
          ${campo({ nome: 'alimentacao', rotulo: 'Alimentação', attrs: { maxlength: 255 } })}
        </div>
      </section>

      <section class="secao">
        <h2>Exame físico</h2>
        <div class="grade grade-4">
          ${campo({ nome: 'peso', rotulo: 'Peso', tipo: 'number', valor: petInicial?.peso, unidade: 'kg', attrs: { required: true, min: 0.001, max: 999.999, step: 0.001, inputmode: 'decimal' } })}
          ${campo({ nome: 'temperatura', rotulo: 'Temperatura', tipo: 'number', unidade: '°C', attrs: { min: 10, max: 45, step: 0.1, inputmode: 'decimal' } })}
          ${campo({ nome: 'frequenciaCardiaca', rotulo: 'Freq. cardíaca', tipo: 'number', unidade: 'bpm', attrs: { required: true, min: 1, max: 1000, step: 1, inputmode: 'numeric' } })}
          ${campo({ nome: 'frequenciaRespiratoria', rotulo: 'Freq. respiratória', tipo: 'number', unidade: 'mpm', attrs: { required: true, min: 1, max: 300, step: 1, inputmode: 'numeric' } })}
          ${campo({ nome: 'tpc', rotulo: 'TPC', tipo: 'number', unidade: 's', attrs: { min: 0, max: 10, step: 1, inputmode: 'numeric' } })}
          ${selecao({ nome: 'mucosas', rotulo: 'Mucosas', opcoes: opcoesDe('mucosas'), vazio: '—' })}
          ${selecao({ nome: 'hidratacao', rotulo: 'Hidratação', opcoes: opcoesDe('hidratacao'), vazio: '—' })}
          ${selecao({ nome: 'escoreCorporal', rotulo: 'Escore corporal', opcoes: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, `${n} de 9`]), vazio: '—' })}
        </div>
        ${campo({ nome: 'exameFisicoObservacoes', rotulo: 'Observações do exame', tipo: 'textarea', attrs: { rows: 3 } })}
      </section>

      <section class="secao">
        <h2>Diagnóstico e conduta</h2>
        <div class="grade">
          ${campo({ nome: 'diagnosticoPresuntivo', rotulo: 'Diagnóstico presuntivo', attrs: { maxlength: 500 } })}
          ${campo({ nome: 'diagnosticoDefinitivo', rotulo: 'Diagnóstico definitivo', attrs: { maxlength: 500 } })}
        </div>
        ${campo({ nome: 'examesSolicitados', rotulo: 'Exames solicitados', tipo: 'textarea', attrs: { rows: 2 } })}
        ${campo({ nome: 'prescricao', rotulo: 'Prescrição', tipo: 'textarea', attrs: { rows: 3 } })}
        ${campo({ nome: 'orientacaoTutor', rotulo: 'Orientações ao tutor', tipo: 'textarea', attrs: { rows: 3 } })}
      </section>

      <div class="form-acoes">
        <a class="btn btn-sec" href="${voltar}">Cancelar</a>
        <button class="btn btn-pri" type="submit">Registrar atendimento</button>
      </div>
    </form>`);

  const form = view.querySelector('#form');

  // ao escolher o pet, sugere o ultimo peso conhecido (se o campo ainda nao foi preenchido)
  form.elements.petId.addEventListener('change', () => {
    const pet = petsPorId[form.elements.petId.value];
    if (pet && !form.elements.peso.value) form.elements.peso.value = pet.peso;
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!validar(form)) return;
    const corpo = {
      petId: texto(form, 'petId'),
      dataAtendimento: texto(form, 'dataAtendimento'),
      tipoAtendimento: texto(form, 'tipoAtendimento'),
      queixaPrincipal: texto(form, 'queixaPrincipal'),
      anamnese: texto(form, 'anamnese'),
      medicamentoEmUso: texto(form, 'medicamentoEmUso'),
      alimentacao: texto(form, 'alimentacao'),
      peso: numero(form, 'peso'),
      temperatura: numero(form, 'temperatura'),
      frequenciaCardiaca: numero(form, 'frequenciaCardiaca'),
      frequenciaRespiratoria: numero(form, 'frequenciaRespiratoria'),
      tpc: numero(form, 'tpc'),
      mucosas: texto(form, 'mucosas'),
      hidratacao: texto(form, 'hidratacao'),
      escoreCorporal: numero(form, 'escoreCorporal'),
      exameFisicoObservacoes: texto(form, 'exameFisicoObservacoes'),
      diagnosticoPresuntivo: texto(form, 'diagnosticoPresuntivo'),
      diagnosticoDefinitivo: texto(form, 'diagnosticoDefinitivo'),
      examesSolicitados: texto(form, 'examesSolicitados'),
      prescricao: texto(form, 'prescricao'),
      orientacaoTutor: texto(form, 'orientacaoTutor'),
    };
    await ocupado(form.querySelector('[type=submit]'), async () => {
      try {
        const { id } = await api('/prontuarios', { metodo: 'POST', corpo });
        toast('Atendimento registrado.');
        ir(id ? `/prontuarios/${id}` : `/pets/${corpo.petId}`);
      } catch (erro) {
        mostrarErroApi(form, erro);
      }
    });
  });
}

// monta um bloco de dados ignorando campos vazios; textos longos ocupam a linha inteira
function secaoDados(titulo, itens) {
  const preenchidos = itens.filter(([, valor]) => valor !== null && valor !== undefined && valor !== '');
  if (!preenchidos.length) return '';
  return html`<section class="secao-ver">
    <h2>${titulo}</h2>
    <dl class="dados">
      ${preenchidos.map(([nome, valor, longo]) => html`<div${longo ? html` class="longo"` : ''}><dt>${nome}</dt><dd>${valor}</dd></div>`)}
    </dl>
  </section>`;
}

const comUnidade = (v, unidade) => (v === null || v === undefined ? null : `${decimal(v)} ${unidade}`);

export async function detalhe({ view, params }) {
  carregando(view);
  const p = await api(`/prontuarios/${params.id}`);
  const pet = await api(`/pets/${p.petId}`);
  const anos = idade(pet.dataNascimento);

  render(view, html`
    ${cabecalho({
      titulo: `${pet.nome} · ${dataBR(p.dataAtendimento)}`,
      sub: html`${seloTipo(p.tipoAtendimento)} <span class="muted">${rotulo('especie', pet.especie)} · ${pet.raca}${anos ? ` · ${anos}` : ''}</span>`,
      voltar: `#/pets/${pet.id}`,
      acoes: html`
        <button type="button" class="btn btn-sec" id="imprimir">${icon('printer', 18)}<span class="btn-rotulo">Imprimir</span></button>
        <button type="button" class="btn btn-sec btn-icone btn-icone-perigo" id="excluir" aria-label="Excluir atendimento" title="Excluir atendimento">${icon('trash', 18)}</button>`,
    })}
    <div class="cartao">
      ${secaoDados('Anamnese', [
        ['Queixa principal', p.queixaPrincipal, true],
        ['Histórico', p.anamnese, true],
        ['Medicamentos em uso', p.medicamentoEmUso],
        ['Alimentação', p.alimentacao],
      ])}
      ${secaoDados('Exame físico', [
        ['Peso', peso(p.peso)],
        ['Temperatura', comUnidade(p.temperatura, '°C')],
        ['Freq. cardíaca', comUnidade(p.frequenciaCardiaca, 'bpm')],
        ['Freq. respiratória', comUnidade(p.frequenciaRespiratoria, 'mpm')],
        ['TPC', comUnidade(p.tpc, 's')],
        ['Mucosas', p.mucosas && rotulo('mucosas', p.mucosas)],
        ['Hidratação', p.hidratacao && rotulo('hidratacao', p.hidratacao)],
        ['Escore corporal', p.escoreCorporal ? `${p.escoreCorporal} de 9` : null],
        ['Observações', p.exameFisicoObservacoes, true],
      ])}
      ${secaoDados('Diagnóstico e conduta', [
        ['Diagnóstico presuntivo', p.diagnosticoPresuntivo],
        ['Diagnóstico definitivo', p.diagnosticoDefinitivo],
        ['Exames solicitados', p.examesSolicitados, true],
        ['Prescrição', p.prescricao, true],
        ['Orientações ao tutor', p.orientacaoTutor, true],
      ])}
    </div>
    <section class="cartao ia" aria-labelledby="titulo-ia">
      <div class="ia-cab">
        <div>
          <h2 id="titulo-ia">${icon('sparkles', 18)}Apoio ao diagnóstico</h2>
          <p class="sub">A IA analisa os dados clínicos deste atendimento e sugere hipóteses. Dados do tutor não são enviados.</p>
        </div>
        <button type="button" class="btn btn-sec" id="ia-btn">${icon('sparkles', 18)}Sugerir diagnósticos</button>
      </div>
      <div class="ia-corpo" id="ia-corpo" aria-live="polite"></div>
    </section>`);

  view.querySelector('#imprimir').addEventListener('click', () => window.print());

  view.querySelector('#excluir').addEventListener('click', async () => {
    const ok = await confirmar({
      titulo: 'Excluir atendimento?',
      texto: `O atendimento de ${pet.nome} em ${dataBR(p.dataAtendimento)} será removido permanentemente.`,
    });
    if (!ok) return;
    try {
      await api(`/prontuarios/${p.id}`, { metodo: 'DELETE' });
      toast('Atendimento excluído.');
      ir(`/pets/${pet.id}`);
    } catch (erro) {
      if (!erro.expirou) toast(erro.message, 'erro');
    }
  });

  ligarIA(view, p.id);
}

function ligarIA(view, prontuarioId) {
  const botao = view.querySelector('#ia-btn');
  const corpo = view.querySelector('#ia-corpo');

  botao.addEventListener('click', async () => {
    const controle = new AbortController();
    const inicio = Date.now();
    botao.hidden = true;
    render(corpo, html`<div class="ia-espera">
      <span class="spinner"></span>
      <span>Analisando o prontuário… <span id="ia-tempo">0s</span><br><span class="muted">Modelos locais podem levar alguns minutos.</span></span>
      <button type="button" class="btn btn-fantasma btn-peq" id="ia-cancelar">Cancelar</button>
    </div>`);
    const relogio = setInterval(() => {
      const el = corpo.querySelector('#ia-tempo');
      if (!el || !view.isConnected) return clearInterval(relogio);
      const s = Math.round((Date.now() - inicio) / 1000);
      el.textContent = s < 60 ? `${s}s` : `${Math.floor(s / 60)}min ${s % 60}s`;
    }, 1000);
    corpo.querySelector('#ia-cancelar').addEventListener('click', () => controle.abort());
    // saiu da pagina: cancela a requisicao
    window.addEventListener('hashchange', () => controle.abort(), { once: true });

    try {
      const r = await api(`/prontuarios/${prontuarioId}/sugestoes-diagnostico`, { metodo: 'POST', sinal: controle.signal });
      render(corpo, resultadoIA(r));
      render(botao, html`${icon('sparkles', 18)}Gerar novamente`);
    } catch (erro) {
      if (erro.name === 'AbortError') render(corpo, '');
      else if (!erro.expirou) {
        render(corpo, html`<div class="form-alerta" role="alert">${icon('alert', 18)}<span>${erro.message}</span></div>`);
        render(botao, html`${icon('sparkles', 18)}Tentar novamente`);
      }
    } finally {
      clearInterval(relogio);
      botao.hidden = false;
    }
  });
}

function resultadoIA(r) {
  const corDe = { ALTA: 'selo-perigo', MEDIA: 'selo-aviso', BAIXA: '' };
  const listaSimples = (titulo, itens, classe = '') => (itens?.length
    ? html`<h3>${titulo}</h3><ul class="marcadores ${classe}">${itens.map((i) => html`<li>${i}</li>`)}</ul>`
    : '');
  return html`
    <h3>Hipóteses diagnósticas</h3>
    ${r.diagnosticos?.length ? html`<ol class="diags">${r.diagnosticos.map((d) => html`<li class="diag">
      <div class="diag-titulo"><strong>${d.doenca}</strong><span class="selo ${corDe[d.probabilidade] ?? ''}">Probabilidade ${rotulo('probabilidade', d.probabilidade).toLowerCase()}</span></div>
      <p>${d.justificativa}</p>
    </li>`)}</ol>` : html`<p class="muted">Nenhuma hipótese sugerida.</p>`}
    ${listaSimples('Exames recomendados', r.examesRecomendados)}
    ${listaSimples('Sinais de alerta', r.sinaisDeAlerta, 'alertas')}
    ${r.observacoes ? html`<h3>Observações</h3><p>${r.observacoes}</p>` : ''}
    <p class="ia-nota">Sugestões geradas por IA para apoiar o raciocínio clínico. A avaliação e a conduta são de responsabilidade do médico veterinário.</p>`;
}
