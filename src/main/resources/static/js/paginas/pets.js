import * as api from '../api.js';
import { CASTRADO, ESPECIE, SEXO, rotulo } from '../enums.js';
import {
  abrirModal, blocoId, botaoAcao, cabecalho, campo, carregando, confirmar, contem, debounce, ehDataIso, enviar,
  erroCarregar, esc, formatarData, formatarNumero, hojeIso, icone, idade, numero, opcoes, porNome, rodapeLista,
  texto, toast, vazio,
} from '../ui.js';

function sexoECastracao(pet) {
  const sexo = rotulo(SEXO, pet.sexo);
  if (pet.castrado === 'SIM') return `${sexo} · ${pet.sexo === 'FEMEA' ? 'castrada' : 'castrado'}`;
  return sexo;
}

function nascimento(pet) {
  const anos = idade(pet.dataNascimento);
  return `${formatarData(pet.dataNascimento)}${anos ? ` (${anos})` : ''}`;
}

export function render(raiz, params) {
  const filtro = { nome: '', raca: '', tutor: params.get('tutor') ?? '' };
  let tutores = [];
  let tutoresPorId = new Map();
  let versao = 0;

  raiz.innerHTML = `
    ${cabecalho('Pets', 'Animais atendidos na clínica',
      `<button type="button" class="botao botao-primario" id="novo">${icone('mais')}Novo pet</button>`)}
    <div class="barra-filtros">
      <label class="campo-busca">
        ${icone('busca')}
        <input type="search" id="filtro-nome" placeholder="Nome do pet" aria-label="Nome do pet" autocomplete="off">
      </label>
      <label class="campo-busca">
        ${icone('busca')}
        <input type="search" id="filtro-raca" placeholder="Raça" aria-label="Raça" autocomplete="off">
      </label>
      <select id="filtro-tutor" class="select-filtro" aria-label="Filtrar por tutor">
        <option value="">Todos os tutores</option>
      </select>
      <button type="button" class="botao botao-fantasma" id="limpar" hidden>Limpar filtros</button>
    </div>
    <section class="cartao" id="lista">${carregando()}</section>`;

  const lista = raiz.querySelector('#lista');
  const inputNome = raiz.querySelector('#filtro-nome');
  const inputRaca = raiz.querySelector('#filtro-raca');
  const selectTutor = raiz.querySelector('#filtro-tutor');
  const botaoLimpar = raiz.querySelector('#limpar');

  // com tutor selecionado usa GET /pets/tutor/{id}; só com texto usa GET /pets/pesquisa
  async function carregar() {
    const atual = ++versao;
    botaoLimpar.hidden = !filtro.nome && !filtro.raca && !filtro.tutor;
    lista.innerHTML = carregando();
    try {
      let pets;
      if (filtro.tutor) {
        pets = (await api.pets.porTutor(filtro.tutor))
          .filter(p => contem(p.nome, filtro.nome) && contem(p.raca, filtro.raca));
      } else if (filtro.nome || filtro.raca) {
        pets = await api.pets.pesquisar(filtro.nome, filtro.raca);
      } else {
        pets = await api.pets.listar();
      }
      if (atual === versao) desenhar(pets.sort(porNome));
    } catch (erro) {
      if (atual === versao) lista.innerHTML = erroCarregar(erro);
    }
  }

  function desenhar(pets) {
    if (!pets.length) {
      lista.innerHTML = filtro.nome || filtro.raca || filtro.tutor
        ? vazio('Nenhum pet encontrado', 'Tente mudar os filtros.')
        : vazio('Nenhum pet cadastrado', 'Clique em "Novo pet" para começar.');
      return;
    }
    lista.innerHTML = `
      <table class="tabela">
        <thead>
          <tr><th>Nome</th><th>Espécie · raça</th><th>Sexo</th><th>Nascimento</th><th>Peso</th><th>Tutor</th><th><span class="sr-only">Ações</span></th></tr>
        </thead>
        <tbody>
          ${pets.map(p => `
            <tr>
              <td class="celula-titulo"><button type="button" class="link" data-acao="ver" data-id="${esc(p.id)}">${esc(p.nome)}</button></td>
              <td data-label="Espécie · raça">${esc(`${rotulo(ESPECIE, p.especie)} · ${p.raca ?? '—'}`)}</td>
              <td data-label="Sexo">${esc(sexoECastracao(p))}</td>
              <td data-label="Nascimento">${esc(nascimento(p))}</td>
              <td data-label="Peso">${esc(formatarNumero(p.peso, ' kg'))}</td>
              <td data-label="Tutor">${esc(tutoresPorId.get(p.tutorId)?.nome ?? '—')}</td>
              <td class="acoes">
                ${botaoAcao('prontuarios', p.id, 'prancheta', 'Ver prontuários')}
                ${botaoAcao('editar', p.id, 'editar', 'Editar')}
                ${botaoAcao('excluir', p.id, 'lixeira', 'Excluir', p.nome)}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      ${rodapeLista(pets.length, 'pet', 'pets')}`;
  }

  async function verDetalhes(id) {
    const { caixa } = abrirModal({ titulo: 'Detalhes do pet', corpo: carregando() });
    const corpo = caixa.querySelector('.modal-corpo');
    try {
      const [pet, prontuarios] = await Promise.all([api.pets.buscar(id), api.prontuarios.porPet(id)]);
      corpo.innerHTML = `
        <h3 class="detalhe-titulo">${esc(pet.nome)}</h3>
        <dl class="lista-dados">
          <div><dt>Espécie</dt><dd>${esc(rotulo(ESPECIE, pet.especie))}</dd></div>
          <div><dt>Raça</dt><dd>${esc(pet.raca || '—')}</dd></div>
          <div><dt>Sexo</dt><dd>${esc(rotulo(SEXO, pet.sexo))}</dd></div>
          <div><dt>Castrado</dt><dd>${esc(rotulo(CASTRADO, pet.castrado))}</dd></div>
          <div><dt>Nascimento</dt><dd>${esc(nascimento(pet))}</dd></div>
          <div><dt>Peso</dt><dd>${esc(formatarNumero(pet.peso, ' kg'))}</dd></div>
          <div><dt>Pelagem</dt><dd>${esc(pet.corPelagem || '—')}</dd></div>
          <div><dt>Tutor</dt><dd>${esc(tutoresPorId.get(pet.tutorId)?.nome ?? '—')}</dd></div>
          <div class="largo"><dt>ID</dt><dd>${blocoId(pet.id)}</dd></div>
        </dl>
        <div class="secao-titulo">
          <h4>Prontuários (${prontuarios.length})</h4>
          <div class="botoes">
            <a class="botao botao-pequeno" href="#/prontuarios?pet=${esc(pet.id)}">Ver histórico</a>
            <a class="botao botao-pequeno" href="#/prontuarios?novo=1&pet=${esc(pet.id)}">${icone('mais')}Novo atendimento</a>
          </div>
        </div>`;
    } catch (erro) {
      corpo.innerHTML = erroCarregar(erro);
    }
  }

  async function abrirFormulario(id) {
    let pet = null;
    if (id) {
      try {
        pet = await api.pets.buscar(id);
      } catch (erro) {
        toast(erro.message, 'erro');
        return;
      }
    }

    const opcoesTutores = Object.fromEntries(tutores.map(t => [t.id, t.nome]));
    // dataNascimento é String na API: se não estiver no formato aaaa-mm-dd, edita como texto para não perder o valor
    const nascimentoComoTexto = pet?.dataNascimento && !ehDataIso(pet.dataNascimento);

    const { caixa, fechar } = abrirModal({
      titulo: pet ? 'Editar pet' : 'Novo pet',
      formulario: true,
      corpo: `
        ${tutores.length ? '' : `
          <div class="alerta alerta-aviso">
            ${icone('alerta')}
            <div>Nenhum tutor cadastrado. <a href="#/tutores?novo=1">Cadastre um tutor</a> antes de cadastrar o pet.</div>
          </div>`}
        <div class="grade">
          ${campo('Nome', `<input name="nome" value="${esc(pet?.nome)}" autocomplete="off">`, { obrigatorio: true })}
          ${campo('Tutor', `<select name="tutorId">${opcoes(opcoesTutores, pet?.tutorId ?? filtro.tutor)}</select>`, { obrigatorio: true })}
          ${campo('Espécie', `<select name="especie">${opcoes(ESPECIE, pet?.especie)}</select>`, { obrigatorio: true })}
          ${campo('Raça', `<input name="raca" value="${esc(pet?.raca)}" placeholder="Ex.: SRD, Labrador">`, { obrigatorio: true })}
          ${campo('Sexo', `<select name="sexo">${opcoes(SEXO, pet?.sexo)}</select>`, { obrigatorio: true })}
          ${campo('Castrado', `<select name="castrado">${opcoes(CASTRADO, pet?.castrado)}</select>`, { obrigatorio: true })}
          ${campo('Data de nascimento', nascimentoComoTexto
            ? `<input name="dataNascimento" value="${esc(pet.dataNascimento)}">`
            : `<input type="date" name="dataNascimento" value="${esc(pet?.dataNascimento)}" max="${hojeIso()}">`, { obrigatorio: true })}
          ${campo('Peso (kg)', `<input type="number" name="peso" value="${esc(pet?.peso)}" step="0.001" min="0" inputmode="decimal">`, { obrigatorio: true })}
          ${campo('Cor da pelagem', `<input name="corPelagem" value="${esc(pet?.corPelagem)}">`, { largo: true })}
        </div>`,
      rodape: `
        <button type="button" class="botao" data-fechar>Cancelar</button>
        <button type="submit" class="botao botao-primario">${pet ? 'Salvar alterações' : 'Cadastrar pet'}</button>`,
    });

    caixa.addEventListener('submit', async e => {
      e.preventDefault();
      const dados = new FormData(caixa);
      const dto = {
        nome: texto(dados.get('nome')),
        especie: texto(dados.get('especie')),
        raca: texto(dados.get('raca')),
        sexo: texto(dados.get('sexo')),
        dataNascimento: texto(dados.get('dataNascimento')),
        castrado: texto(dados.get('castrado')),
        corPelagem: texto(dados.get('corPelagem')),
        peso: numero(dados.get('peso')),
        tutorId: texto(dados.get('tutorId')),
      };
      const ok = await enviar(caixa, () => (pet ? api.pets.atualizar(id, dto) : api.pets.criar(dto)));
      if (!ok) return;
      fechar();
      toast(pet ? 'Pet atualizado' : 'Pet cadastrado');
      carregar();
    });
  }

  async function excluir(id, nome) {
    const confirmado = await confirmar({
      titulo: 'Excluir pet',
      mensagem: `Excluir "${nome}"? Essa ação não pode ser desfeita.`,
    });
    if (!confirmado) return;
    try {
      await api.pets.excluir(id);
      toast('Pet excluído');
      carregar();
    } catch (erro) {
      toast(erro.message, 'erro');
    }
  }

  const aoDigitar = debounce(() => {
    filtro.nome = inputNome.value.trim();
    filtro.raca = inputRaca.value.trim();
    carregar();
  });
  inputNome.addEventListener('input', aoDigitar);
  inputRaca.addEventListener('input', aoDigitar);

  selectTutor.addEventListener('change', () => {
    filtro.tutor = selectTutor.value;
    carregar();
  });

  botaoLimpar.addEventListener('click', () => {
    Object.assign(filtro, { nome: '', raca: '', tutor: '' });
    inputNome.value = '';
    inputRaca.value = '';
    selectTutor.value = '';
    carregar();
  });

  raiz.querySelector('#novo').addEventListener('click', () => abrirFormulario());

  lista.addEventListener('click', e => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const { acao, id, nome } = botao.dataset;
    if (acao === 'ver') verDetalhes(id);
    else if (acao === 'prontuarios') location.hash = `#/prontuarios?pet=${encodeURIComponent(id)}`;
    else if (acao === 'editar') abrirFormulario(id);
    else if (acao === 'excluir') excluir(id, nome);
  });

  // a lista de tutores serve para o filtro, para o formulário e para mostrar o nome do tutor na tabela
  (async () => {
    try {
      tutores = (await api.tutores.listar()).sort(porNome);
    } catch (erro) {
      lista.innerHTML = erroCarregar(erro);
      return;
    }
    tutoresPorId = new Map(tutores.map(t => [t.id, t]));
    selectTutor.insertAdjacentHTML('beforeend',
      tutores.map(t => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join(''));
    selectTutor.value = filtro.tutor;
    filtro.tutor = selectTutor.value;

    carregar();
    if (params.get('novo')) {
      history.replaceState(null, '', `#/pets${filtro.tutor ? `?tutor=${encodeURIComponent(filtro.tutor)}` : ''}`);
      abrirFormulario();
    }
  })();
}
