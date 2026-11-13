import * as api from '../api.js';
import {
  ESCORE_CORPORAL, ESPECIE, HIDRATACAO, MUCOSAS, PROBABILIDADE, TIPO_ATENDIMENTO, rotulo,
} from '../enums.js';
import {
  abrirModal, blocoId, botaoAcao, cabecalho, campo, carregando, confirmar, enviar, erroCarregar, esc,
  formatarData, formatarNumero, hojeIso, icone, numero, opcoes, paginacao, porNome, rodapeLista, texto, toast, vazio,
} from '../ui.js';

const POR_PAGINA = 10;

const nomePet = pet => `${pet.nome} (${rotulo(ESPECIE, pet.especie)})`;

const dado = (titulo, valor, largo = false) => `
  <div${largo ? ' class="largo"' : ''}><dt>${esc(titulo)}</dt><dd>${esc(valor || '—')}</dd></div>`;

const sinal = (titulo, valor) => `
  <div class="sinal"><small>${esc(titulo)}</small><strong>${esc(valor)}</strong></div>`;

const secao = (titulo, conteudo) => `
  <section class="secao-prontuario"><h4>${esc(titulo)}</h4>${conteudo}</section>`;

function desenharSugestao(sugestao, segundos) {
  const listaSimples = (titulo, itens) => (itens?.length ? `
    <div>
      <h5>${esc(titulo)}</h5>
      <ul>${itens.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
    </div>` : '');

  const diagnosticos = (sugestao.diagnosticos ?? []).map((d, i) => `
    <article class="diagnostico">
      <div class="diagnostico-topo">
        <strong>${i + 1}. ${esc(d.doenca)}</strong>
        <span class="etiqueta etiqueta-${esc(String(d.probabilidade ?? '').toLowerCase())}">${esc(rotulo(PROBABILIDADE, d.probabilidade))}</span>
      </div>
      <p>${esc(d.justificativa)}</p>
    </article>`).join('');

  return `
    <section class="ia">
      <header class="ia-cabecalho">
        <h4>${icone('brilho')}Sugestão de diagnóstico</h4>
        <small>gerada em ${segundos} s</small>
      </header>
      <p class="ia-aviso">Apoio à decisão clínica: as hipóteses precisam ser revisadas pelo médico veterinário.</p>
      <div class="diagnosticos">${diagnosticos || '<p class="texto-suave">Nenhum diagnóstico sugerido.</p>'}</div>
      <div class="ia-colunas">
        ${listaSimples('Exames recomendados', sugestao.examesRecomendados)}
        ${listaSimples('Sinais de alerta', sugestao.sinaisDeAlerta)}
      </div>
      ${sugestao.observacoes ? `<div class="ia-obs"><h5>Observações</h5><p>${esc(sugestao.observacoes)}</p></div>` : ''}
    </section>`;
}

export function render(raiz, params) {
  const filtro = {
    modo: params.get('veterinario') ? 'veterinario' : 'pet',
    pet: params.get('pet') ?? '',
    veterinario: params.get('veterinario') ?? '',
    pagina: 0,
  };
  let pets = [];
  let veterinarios = [];
  let petsPorId = new Map();
  let vetsPorId = new Map();
  let versao = 0;

  raiz.innerHTML = `
    ${cabecalho('Prontuários', 'Histórico clínico dos atendimentos',
      `<button type="button" class="botao botao-primario" id="novo">${icone('mais')}Novo prontuário</button>`)}
    <div class="barra-filtros">
      <div class="segmentado" role="group" aria-label="Buscar prontuários">
        <button type="button" data-modo="pet">Por pet</button>
        <button type="button" data-modo="veterinario">Por veterinário</button>
        <button type="button" data-modo="id">Por ID</button>
      </div>
      <select id="filtro-pet" class="select-filtro" aria-label="Pet"></select>
      <select id="filtro-vet" class="select-filtro" aria-label="Veterinário"></select>
      <form id="filtro-id" class="busca-id">
        <input id="campo-id" placeholder="UUID do prontuário" aria-label="ID do prontuário" autocomplete="off">
        <button type="submit" class="botao">${icone('busca')}Buscar</button>
      </form>
    </div>
    <section class="cartao" id="lista">${carregando()}</section>`;

  const lista = raiz.querySelector('#lista');
  const selectPet = raiz.querySelector('#filtro-pet');
  const selectVet = raiz.querySelector('#filtro-vet');
  const formId = raiz.querySelector('#filtro-id');
  const inputId = raiz.querySelector('#campo-id');

  function atualizarFiltros() {
    raiz.querySelectorAll('[data-modo]').forEach(botao => {
      const ativo = botao.dataset.modo === filtro.modo;
      botao.classList.toggle('ativo', ativo);
      botao.setAttribute('aria-pressed', ativo);
    });
    selectPet.hidden = filtro.modo !== 'pet';
    selectVet.hidden = filtro.modo !== 'veterinario';
    formId.hidden = filtro.modo !== 'id';

    // mantém o filtro na URL para sobreviver a um F5
    const consulta = filtro.modo === 'pet' && filtro.pet ? `?pet=${encodeURIComponent(filtro.pet)}`
      : filtro.modo === 'veterinario' && filtro.veterinario ? `?veterinario=${encodeURIComponent(filtro.veterinario)}` : '';
    history.replaceState(null, '', `#/prontuarios${consulta}`);
  }

  // a API não tem "listar todos": os prontuários são buscados por pet, por veterinário (paginado) ou por ID
  async function carregar() {
    const atual = ++versao;
    if (filtro.modo === 'id') {
      lista.innerHTML = vazio('Busque um prontuário pelo ID', 'O ID aparece nos detalhes do prontuário e no header Location do cadastro.');
      return;
    }
    const selecionado = filtro.modo === 'pet' ? filtro.pet : filtro.veterinario;
    if (!selecionado) {
      lista.innerHTML = filtro.modo === 'pet'
        ? vazio('Selecione um pet', 'Os atendimentos do pet escolhido aparecem aqui.')
        : vazio('Selecione um veterinário', 'Os atendimentos do veterinário escolhido aparecem aqui.');
      return;
    }

    lista.innerHTML = carregando();
    try {
      if (filtro.modo === 'pet') {
        const itens = await api.prontuarios.porPet(filtro.pet);
        itens.sort((a, b) => (b.dataAtendimento ?? '').localeCompare(a.dataAtendimento ?? ''));
        if (atual === versao) desenhar(itens);
      } else {
        const pagina = api.lerPagina(await api.prontuarios.porVeterinario(filtro.veterinario, filtro.pagina, POR_PAGINA));
        if (atual === versao) desenhar(pagina.itens, pagina);
      }
    } catch (erro) {
      if (atual === versao) lista.innerHTML = erroCarregar(erro);
    }
  }

  function desenhar(itens, pagina) {
    if (!itens.length) {
      lista.innerHTML = vazio('Nenhum prontuário encontrado',
        filtro.modo === 'pet' ? 'Este pet ainda não tem atendimentos registrados.' : 'Este veterinário ainda não tem atendimentos registrados.');
      return;
    }
    lista.innerHTML = `
      <table class="tabela">
        <thead>
          <tr><th>Data</th><th>Tipo</th><th>Pet</th><th>Veterinário</th><th>Queixa principal</th><th><span class="sr-only">Ações</span></th></tr>
        </thead>
        <tbody>
          ${itens.map(p => `
            <tr>
              <td class="celula-titulo"><button type="button" class="link" data-acao="ver" data-id="${esc(p.id)}">${esc(formatarData(p.dataAtendimento))}</button></td>
              <td data-label="Tipo"><span class="etiqueta etiqueta-primaria">${esc(rotulo(TIPO_ATENDIMENTO, p.tipoAtendimento))}</span></td>
              <td data-label="Pet">${esc(petsPorId.get(p.petId)?.nome ?? '—')}</td>
              <td data-label="Veterinário">${esc(vetsPorId.get(p.veterinarioId)?.nome ?? '—')}</td>
              <td data-label="Queixa"><span class="truncar">${esc(p.queixaPrincipal || '—')}</span></td>
              <td class="acoes">
                ${botaoAcao('ver', p.id, 'olho', 'Ver prontuário')}
                ${botaoAcao('excluir', p.id, 'lixeira', 'Excluir')}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      ${pagina ? paginacao(pagina) : rodapeLista(itens.length, 'atendimento', 'atendimentos')}`;
  }

  async function verDetalhes(id) {
    const { caixa, fechar } = abrirModal({ titulo: 'Prontuário', corpo: carregando(), tamanho: 'grande' });
    const corpo = caixa.querySelector('.modal-corpo');
    let p;
    try {
      p = await api.prontuarios.buscar(id);
    } catch (erro) {
      corpo.innerHTML = erroCarregar(erro);
      return;
    }
    const pet = petsPorId.get(p.petId);
    const vet = vetsPorId.get(p.veterinarioId);

    corpo.innerHTML = `
      <div class="prontuario-topo">
        <div>
          <span class="etiqueta etiqueta-primaria">${esc(rotulo(TIPO_ATENDIMENTO, p.tipoAtendimento))}</span>
          <h3 class="detalhe-titulo">${esc(pet?.nome ?? 'Pet')} · ${esc(formatarData(p.dataAtendimento))}</h3>
          <p class="texto-suave">
            ${pet ? `${esc(rotulo(ESPECIE, pet.especie))} · ${esc(pet.raca)} · ` : ''}Atendido por ${esc(vet?.nome ?? '—')}
          </p>
        </div>
        <div class="botoes">
          <button type="button" class="botao botao-primario" data-ia>${icone('brilho')}Sugerir diagnóstico (IA)</button>
          <button type="button" class="botao botao-perigo-contorno" data-excluir>${icone('lixeira')}Excluir</button>
        </div>
      </div>

      <div class="area-ia"></div>

      ${secao('Anamnese', `
        <dl class="lista-dados">
          ${dado('Queixa principal', p.queixaPrincipal, true)}
          ${dado('Anamnese', p.anamnese, true)}
          ${dado('Medicamentos em uso', p.medicamentoEmUso)}
          ${dado('Alimentação', p.alimentacao)}
        </dl>`)}

      ${secao('Exame físico', `
        <div class="sinais">
          ${sinal('Peso', formatarNumero(p.peso, ' kg'))}
          ${sinal('Temperatura', formatarNumero(p.temperatura, ' °C'))}
          ${sinal('Freq. cardíaca', formatarNumero(p.frequenciaCardiaca, ' bpm'))}
          ${sinal('Freq. respiratória', formatarNumero(p.frequenciaRespiratoria, ' mpm'))}
          ${sinal('TPC', formatarNumero(p.tpc, ' s'))}
          ${sinal('Mucosas', rotulo(MUCOSAS, p.mucosas))}
          ${sinal('Hidratação', rotulo(HIDRATACAO, p.hidratacao))}
          ${sinal('Escore corporal', p.escoreCorporal != null ? `${p.escoreCorporal} / 9` : '—')}
        </div>
        ${p.exameFisicoObservacoes ? `<dl class="lista-dados">${dado('Observações', p.exameFisicoObservacoes, true)}</dl>` : ''}`)}

      ${secao('Diagnóstico e conduta', `
        <dl class="lista-dados">
          ${dado('Diagnóstico presuntivo', p.diagnosticoPresuntivo)}
          ${dado('Diagnóstico definitivo', p.diagnosticoDefinitivo)}
          ${dado('Exames solicitados', p.examesSolicitados, true)}
          ${dado('Prescrição', p.prescricao, true)}
          ${dado('Orientações ao tutor', p.orientacaoTutor, true)}
        </dl>`)}

      <p class="rodape-detalhe">ID ${blocoId(p.id)} · registrado em ${esc(formatarData(p.dataCadastro))}</p>`;

    const areaIa = corpo.querySelector('.area-ia');
    const botaoIa = corpo.querySelector('[data-ia]');

    botaoIa.addEventListener('click', async () => {
      botaoIa.disabled = true;
      const inicio = Date.now();
      const segundos = () => Math.round((Date.now() - inicio) / 1000);
      areaIa.innerHTML = `
        <div class="ia ia-carregando">
          <span class="spinner"></span>
          <div>
            <strong>Consultando a IA… <span data-tempo>0 s</span></strong>
            <p>O modelo roda localmente no Ollama e pode levar alguns minutos.</p>
          </div>
        </div>`;
      const tempo = areaIa.querySelector('[data-tempo]');
      const relogio = setInterval(() => { tempo.textContent = `${segundos()} s`; }, 1000);
      try {
        const sugestao = await api.prontuarios.sugerirDiagnostico(id);
        areaIa.innerHTML = desenharSugestao(sugestao, segundos());
      } catch (erro) {
        areaIa.innerHTML = `
          <div class="alerta alerta-erro">
            ${icone('alerta')}
            <div><strong>Não foi possível gerar a sugestão.</strong> ${erro.status ? `(${erro.status}) ` : ''}${esc(erro.message)}</div>
          </div>`;
      } finally {
        clearInterval(relogio);
        botaoIa.disabled = false;
        botaoIa.innerHTML = `${icone('brilho')}Gerar novamente`;
      }
    });

    corpo.querySelector('[data-excluir]').addEventListener('click', async () => {
      if (await excluir(p.id)) fechar();
    });
  }

  function abrirFormulario() {
    const opcoesPets = Object.fromEntries(pets.map(p => [p.id, nomePet(p)]));
    const opcoesVets = Object.fromEntries(veterinarios.map(v => [v.id, v.nome]));
    const petInicial = filtro.modo === 'pet' ? filtro.pet : '';
    const vetInicial = filtro.modo === 'veterinario' ? filtro.veterinario : '';

    const { caixa, fechar } = abrirModal({
      titulo: 'Novo prontuário',
      tamanho: 'grande',
      formulario: true,
      corpo: `
        ${pets.length && veterinarios.length ? '' : `
          <div class="alerta alerta-aviso">
            ${icone('alerta')}
            <div>Para registrar um atendimento é preciso ter ao menos um
              <a href="#/pets?novo=1">pet</a> e um <a href="#/veterinarios?novo=1">veterinário</a> cadastrados.</div>
          </div>`}
        <fieldset class="grupo">
          <legend>Atendimento</legend>
          <div class="grade">
            ${campo('Pet', `<select name="petId">${opcoes(opcoesPets, petInicial)}</select>`, { obrigatorio: true })}
            ${campo('Veterinário', `<select name="veterinarioId">${opcoes(opcoesVets, vetInicial)}</select>`, { obrigatorio: true })}
            ${campo('Data do atendimento', `<input type="date" name="dataAtendimento" value="${hojeIso()}" max="${hojeIso()}">`, { obrigatorio: true })}
            ${campo('Tipo de atendimento', `<select name="tipoAtendimento">${opcoes(TIPO_ATENDIMENTO, 'CONSULTA')}</select>`, { obrigatorio: true })}
          </div>
        </fieldset>
        <fieldset class="grupo">
          <legend>Anamnese</legend>
          <div class="grade">
            ${campo('Queixa principal', '<input name="queixaPrincipal" placeholder="Ex.: vômito há 2 dias">', { obrigatorio: true, largo: true })}
            ${campo('Anamnese', '<textarea name="anamnese" rows="3" placeholder="Histórico, evolução dos sinais, ambiente, contactantes…"></textarea>', { obrigatorio: true, largo: true })}
            ${campo('Medicamentos em uso', '<input name="medicamentoEmUso">')}
            ${campo('Alimentação', '<input name="alimentacao">')}
          </div>
        </fieldset>
        <fieldset class="grupo">
          <legend>Exame físico</legend>
          <div class="grade grade-4">
            ${campo('Peso (kg)', '<input type="number" name="peso" step="0.001" min="0" inputmode="decimal">', { obrigatorio: true })}
            ${campo('Temperatura (°C)', '<input type="number" name="temperatura" step="0.1" inputmode="decimal" placeholder="38.5">')}
            ${campo('FC (bpm)', '<input type="number" name="frequenciaCardiaca" step="1" inputmode="numeric">', { obrigatorio: true })}
            ${campo('FR (mpm)', '<input type="number" name="frequenciaRespiratoria" step="1" inputmode="numeric">', { obrigatorio: true })}
            ${campo('TPC (s)', '<input type="number" name="tpc" step="1" inputmode="numeric">')}
            ${campo('Mucosas', `<select name="mucosas">${opcoes(MUCOSAS, null, 'Não avaliado')}</select>`)}
            ${campo('Hidratação', `<select name="hidratacao">${opcoes(HIDRATACAO, null, 'Não avaliado')}</select>`)}
            ${campo('Escore corporal', `<select name="escoreCorporal">${opcoes(ESCORE_CORPORAL, null, 'Não avaliado')}</select>`)}
            ${campo('Observações do exame físico', '<textarea name="exameFisicoObservacoes" rows="2"></textarea>', { largo: true })}
          </div>
        </fieldset>
        <fieldset class="grupo">
          <legend>Diagnóstico e conduta</legend>
          <div class="grade">
            ${campo('Diagnóstico presuntivo', '<input name="diagnosticoPresuntivo">')}
            ${campo('Diagnóstico definitivo', '<input name="diagnosticoDefinitivo">')}
            ${campo('Exames solicitados', '<textarea name="examesSolicitados" rows="2"></textarea>', { largo: true })}
            ${campo('Prescrição', '<textarea name="prescricao" rows="2"></textarea>', { largo: true })}
            ${campo('Orientações ao tutor', '<textarea name="orientacaoTutor" rows="2"></textarea>', { largo: true })}
          </div>
        </fieldset>`,
      rodape: `
        <button type="button" class="botao" data-fechar>Cancelar</button>
        <button type="submit" class="botao botao-primario">Registrar atendimento</button>`,
    });

    // sugere o peso do cadastro do pet enquanto o usuário não digitar outro valor
    const selectPetForm = caixa.querySelector('[name="petId"]');
    const inputPeso = caixa.querySelector('[name="peso"]');
    const sugerirPeso = () => {
      const pet = petsPorId.get(selectPetForm.value);
      if (pet && (!inputPeso.value || inputPeso.dataset.automatico)) {
        inputPeso.value = pet.peso ?? '';
        inputPeso.dataset.automatico = 'sim';
      }
    };
    selectPetForm.addEventListener('change', sugerirPeso);
    inputPeso.addEventListener('input', () => delete inputPeso.dataset.automatico);
    sugerirPeso();

    caixa.addEventListener('submit', async e => {
      e.preventDefault();
      const dados = new FormData(caixa);
      const dto = {
        petId: texto(dados.get('petId')),
        veterinarioId: texto(dados.get('veterinarioId')),
        dataAtendimento: texto(dados.get('dataAtendimento')),
        tipoAtendimento: texto(dados.get('tipoAtendimento')),
        queixaPrincipal: texto(dados.get('queixaPrincipal')),
        anamnese: texto(dados.get('anamnese')),
        medicamentoEmUso: texto(dados.get('medicamentoEmUso')),
        alimentacao: texto(dados.get('alimentacao')),
        peso: numero(dados.get('peso')),
        temperatura: numero(dados.get('temperatura')),
        frequenciaCardiaca: numero(dados.get('frequenciaCardiaca')),
        frequenciaRespiratoria: numero(dados.get('frequenciaRespiratoria')),
        tpc: numero(dados.get('tpc')),
        mucosas: texto(dados.get('mucosas')),
        hidratacao: texto(dados.get('hidratacao')),
        escoreCorporal: numero(dados.get('escoreCorporal')),
        exameFisicoObservacoes: texto(dados.get('exameFisicoObservacoes')),
        diagnosticoPresuntivo: texto(dados.get('diagnosticoPresuntivo')),
        diagnosticoDefinitivo: texto(dados.get('diagnosticoDefinitivo')),
        examesSolicitados: texto(dados.get('examesSolicitados')),
        prescricao: texto(dados.get('prescricao')),
        orientacaoTutor: texto(dados.get('orientacaoTutor')),
      };
      const resposta = await enviar(caixa, () => api.prontuarios.criar(dto));
      if (!resposta) return;
      fechar();
      toast('Atendimento registrado');

      // mostra o histórico do pet atendido e abre o prontuário recém-criado
      Object.assign(filtro, { modo: 'pet', pet: dto.petId, pagina: 0 });
      selectPet.value = dto.petId;
      atualizarFiltros();
      carregar();
      const novoId = api.idDaLocation(resposta.location);
      if (novoId) verDetalhes(novoId);
    });
  }

  async function excluir(id) {
    const confirmado = await confirmar({
      titulo: 'Excluir prontuário',
      mensagem: 'Este prontuário será removido permanentemente.',
    });
    if (!confirmado) return false;
    try {
      await api.prontuarios.excluir(id);
      toast('Prontuário excluído');
      carregar();
      return true;
    } catch (erro) {
      toast(erro.message, 'erro');
      return false;
    }
  }

  raiz.querySelector('.segmentado').addEventListener('click', e => {
    const botao = e.target.closest('[data-modo]');
    if (!botao) return;
    filtro.modo = botao.dataset.modo;
    filtro.pagina = 0;
    atualizarFiltros();
    carregar();
    if (filtro.modo === 'id') inputId.focus();
  });

  selectPet.addEventListener('change', () => {
    filtro.pet = selectPet.value;
    atualizarFiltros();
    carregar();
  });

  selectVet.addEventListener('change', () => {
    filtro.veterinario = selectVet.value;
    filtro.pagina = 0;
    atualizarFiltros();
    carregar();
  });

  formId.addEventListener('submit', e => {
    e.preventDefault();
    const id = inputId.value.trim();
    if (id) verDetalhes(id);
  });

  raiz.querySelector('#novo').addEventListener('click', () => abrirFormulario());

  lista.addEventListener('click', e => {
    const botaoPagina = e.target.closest('[data-pagina]');
    if (botaoPagina) {
      filtro.pagina = Number(botaoPagina.dataset.pagina);
      carregar();
      return;
    }
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    if (botao.dataset.acao === 'ver') verDetalhes(botao.dataset.id);
    else if (botao.dataset.acao === 'excluir') excluir(botao.dataset.id);
  });

  // pets e veterinários alimentam os filtros, o formulário e os nomes exibidos na tabela
  (async () => {
    try {
      [pets, veterinarios] = await Promise.all([api.pets.listar(), api.veterinarios.listar()]);
    } catch (erro) {
      lista.innerHTML = erroCarregar(erro);
      return;
    }
    pets.sort(porNome);
    veterinarios.sort(porNome);
    petsPorId = new Map(pets.map(p => [p.id, p]));
    vetsPorId = new Map(veterinarios.map(v => [v.id, v]));

    filtro.pet = petsPorId.has(filtro.pet) ? filtro.pet : '';
    filtro.veterinario = vetsPorId.has(filtro.veterinario) ? filtro.veterinario : '';
    selectPet.innerHTML = opcoes(Object.fromEntries(pets.map(p => [p.id, nomePet(p)])), filtro.pet, 'Selecione um pet…');
    selectVet.innerHTML = opcoes(Object.fromEntries(veterinarios.map(v => [v.id, v.nome])), filtro.veterinario, 'Selecione um veterinário…');

    atualizarFiltros();
    carregar();
    if (params.get('novo')) abrirFormulario();
  })();
}
