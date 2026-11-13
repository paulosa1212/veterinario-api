import * as api from '../api.js';
import { ESPECIE, rotulo } from '../enums.js';
import {
  abrirModal, blocoId, botaoAcao, cabecalho, campo, carregando, confirmar, debounce, enviar, erroCarregar,
  esc, formatarData, icone, paginacao, porNome, rodapeLista, texto, toast, vazio,
} from '../ui.js';

const POR_PAGINA = 10;

function resumoEndereco(endereco) {
  if (!endereco) return '—';
  return [endereco.bairro, endereco.cidade].filter(Boolean).join(' · ') || '—';
}

function enderecoCompleto(e) {
  if (!e) return '—';
  const rua = [e.rua, e.numero].filter(Boolean).join(', ');
  return `${rua}${e.complemento ? ` (${e.complemento})` : ''}\n${[e.bairro, e.cidade].filter(Boolean).join(' · ')}`;
}

const linhaTelefone = valor => `
  <div class="campo">
    <div class="linha-telefone">
      <input value="${esc(valor)}" inputmode="tel" placeholder="(00) 00000-0000" aria-label="Telefone">
      <button type="button" class="botao-icone" data-remover-telefone aria-label="Remover telefone">${icone('fechar')}</button>
    </div>
  </div>`;

export function render(raiz, params) {
  const filtro = { nome: '', data: '', pagina: 0 };
  let versao = 0;

  raiz.innerHTML = `
    ${cabecalho('Tutores', 'Responsáveis pelos pets atendidos na clínica',
      `<button type="button" class="botao botao-primario" id="novo">${icone('mais')}Novo tutor</button>`)}
    <div class="barra-filtros">
      <label class="campo-busca">
        ${icone('busca')}
        <input type="search" id="filtro-nome" placeholder="Buscar por nome" aria-label="Buscar por nome" autocomplete="off">
      </label>
      <label class="filtro-rotulado">
        <span>Cadastrados em</span>
        <input type="date" id="filtro-data">
      </label>
      <button type="button" class="botao botao-fantasma" id="limpar" hidden>Limpar filtros</button>
    </div>
    <section class="cartao" id="lista"></section>`;

  const lista = raiz.querySelector('#lista');
  const inputNome = raiz.querySelector('#filtro-nome');
  const inputData = raiz.querySelector('#filtro-data');
  const botaoLimpar = raiz.querySelector('#limpar');

  async function carregar() {
    const atual = ++versao;
    botaoLimpar.hidden = !filtro.nome && !filtro.data;
    lista.innerHTML = carregando();
    try {
      if (filtro.nome) {
        const pagina = api.lerPagina(await api.tutores.porNome(filtro.nome, filtro.pagina, POR_PAGINA));
        if (atual === versao) desenhar(pagina.itens, pagina);
      } else if (filtro.data) {
        const encontrados = await api.tutores.porData(filtro.data);
        if (atual === versao) desenhar(encontrados.sort(porNome));
      } else {
        const todos = await api.tutores.listar();
        if (atual === versao) desenhar(todos.sort(porNome));
      }
    } catch (erro) {
      if (atual === versao) lista.innerHTML = erroCarregar(erro);
    }
  }

  function desenhar(tutores, pagina) {
    if (!tutores.length) {
      lista.innerHTML = filtro.nome || filtro.data
        ? vazio('Nenhum tutor encontrado', 'Tente outro nome ou outra data.')
        : vazio('Nenhum tutor cadastrado', 'Clique em "Novo tutor" para começar.');
      return;
    }
    lista.innerHTML = `
      <table class="tabela">
        <thead>
          <tr><th>Nome</th><th>Telefones</th><th>Endereço</th><th>Cadastro</th><th><span class="sr-only">Ações</span></th></tr>
        </thead>
        <tbody>
          ${tutores.map(t => `
            <tr>
              <td class="celula-titulo"><button type="button" class="link" data-acao="ver" data-id="${esc(t.id)}">${esc(t.nome)}</button></td>
              <td data-label="Telefones">${esc((t.telefone ?? []).join(', ') || '—')}</td>
              <td data-label="Endereço">${esc(resumoEndereco(t.endereco))}</td>
              <td data-label="Cadastro">${esc(formatarData(t.dataCadastro))}</td>
              <td class="acoes">
                ${botaoAcao('ver', t.id, 'olho', 'Ver detalhes')}
                ${botaoAcao('editar', t.id, 'editar', 'Editar')}
                ${botaoAcao('excluir', t.id, 'lixeira', 'Excluir', t.nome)}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      ${pagina ? paginacao(pagina) : rodapeLista(tutores.length, 'tutor', 'tutores')}`;
  }

  async function verDetalhes(id) {
    const { caixa } = abrirModal({ titulo: 'Detalhes do tutor', corpo: carregando() });
    const corpo = caixa.querySelector('.modal-corpo');
    try {
      const [tutor, petsDoTutor] = await Promise.all([api.tutores.buscar(id), api.pets.porTutor(id)]);
      corpo.innerHTML = `
        <h3 class="detalhe-titulo">${esc(tutor.nome)}</h3>
        <dl class="lista-dados">
          <div><dt>Telefones</dt><dd>${esc((tutor.telefone ?? []).join('\n') || '—')}</dd></div>
          <div><dt>Cadastro</dt><dd>${esc(formatarData(tutor.dataCadastro))}</dd></div>
          <div class="largo"><dt>Endereço</dt><dd>${esc(enderecoCompleto(tutor.endereco))}</dd></div>
          <div class="largo"><dt>ID</dt><dd>${blocoId(tutor.id)}</dd></div>
        </dl>
        <div class="secao-titulo">
          <h4>Pets (${petsDoTutor.length})</h4>
          <a class="botao botao-pequeno" href="#/pets?novo=1&tutor=${esc(tutor.id)}">${icone('mais')}Novo pet</a>
        </div>
        ${petsDoTutor.length ? `
          <ul class="lista-itens">
            ${petsDoTutor.sort(porNome).map(p => `
              <li>
                <a href="#/prontuarios?pet=${esc(p.id)}" title="Ver prontuários">
                  <strong>${esc(p.nome)}</strong>
                  <span>${esc(rotulo(ESPECIE, p.especie))} · ${esc(p.raca)}</span>
                  ${icone('proxima')}
                </a>
              </li>`).join('')}
          </ul>` : '<p class="texto-suave">Nenhum pet cadastrado para este tutor.</p>'}`;
    } catch (erro) {
      corpo.innerHTML = erroCarregar(erro);
    }
  }

  async function abrirFormulario(id) {
    let tutor = null;
    if (id) {
      try {
        tutor = await api.tutores.buscar(id);
      } catch (erro) {
        toast(erro.message, 'erro');
        return;
      }
    }
    const endereco = tutor?.endereco ?? {};

    const { caixa, fechar } = abrirModal({
      titulo: tutor ? 'Editar tutor' : 'Novo tutor',
      formulario: true,
      corpo: `
        <div class="grade">
          ${campo('Nome', `<input name="nome" value="${esc(tutor?.nome)}" autocomplete="off">`, { obrigatorio: true, largo: true })}
        </div>
        <fieldset class="grupo" data-campo="telefone">
          <legend>Telefones <span class="obrigatorio">*</span></legend>
          <div class="telefones">${(tutor?.telefone?.length ? tutor.telefone : ['']).map(linhaTelefone).join('')}</div>
          <button type="button" class="botao botao-pequeno botao-fantasma" data-adicionar-telefone>${icone('mais')}Adicionar telefone</button>
        </fieldset>
        <fieldset class="grupo">
          <legend>Endereço</legend>
          <div class="grade">
            ${campo('Rua', `<input name="endereco.rua" value="${esc(endereco.rua)}">`, { obrigatorio: true })}
            ${campo('Número', `<input name="endereco.numero" value="${esc(endereco.numero)}">`, { obrigatorio: true })}
            ${campo('Bairro', `<input name="endereco.bairro" value="${esc(endereco.bairro)}">`, { obrigatorio: true })}
            ${campo('Cidade', `<input name="endereco.cidade" value="${esc(endereco.cidade)}">`, { obrigatorio: true })}
            ${campo('Complemento', `<input name="endereco.complemento" value="${esc(endereco.complemento)}">`, { largo: true })}
          </div>
        </fieldset>`,
      rodape: `
        <button type="button" class="botao" data-fechar>Cancelar</button>
        <button type="submit" class="botao botao-primario">${tutor ? 'Salvar alterações' : 'Cadastrar tutor'}</button>`,
    });

    // os inputs de telefone se chamam telefone[0], telefone[1]... igual aos nomes que a API devolve nos erros
    const telefones = caixa.querySelector('.telefones');
    const atualizarTelefones = () => {
      const linhas = telefones.querySelectorAll('.campo');
      linhas.forEach((linha, i) => {
        linha.querySelector('input').name = `telefone[${i}]`;
        linha.querySelector('[data-remover-telefone]').hidden = linhas.length === 1;
      });
    };
    atualizarTelefones();

    caixa.addEventListener('click', e => {
      if (e.target.closest('[data-adicionar-telefone]')) {
        telefones.insertAdjacentHTML('beforeend', linhaTelefone(''));
        atualizarTelefones();
        telefones.lastElementChild.querySelector('input').focus();
      } else if (e.target.closest('[data-remover-telefone]')) {
        e.target.closest('.campo').remove();
        atualizarTelefones();
      }
    });

    caixa.addEventListener('submit', async e => {
      e.preventDefault();
      const dados = new FormData(caixa);
      const dto = {
        nome: texto(dados.get('nome')),
        telefone: [...telefones.querySelectorAll('input')].map(input => input.value.trim()),
        endereco: {
          rua: texto(dados.get('endereco.rua')),
          numero: texto(dados.get('endereco.numero')),
          bairro: texto(dados.get('endereco.bairro')),
          cidade: texto(dados.get('endereco.cidade')),
          complemento: texto(dados.get('endereco.complemento')),
        },
      };
      const ok = await enviar(caixa, () => (tutor ? api.tutores.atualizar(id, dto) : api.tutores.criar(dto)));
      if (!ok) return;
      fechar();
      toast(tutor ? 'Tutor atualizado' : 'Tutor cadastrado');
      carregar();
    });
  }

  async function excluir(id, nome) {
    const confirmado = await confirmar({
      titulo: 'Excluir tutor',
      mensagem: `Excluir "${nome}"? Essa ação não pode ser desfeita.`,
    });
    if (!confirmado) return;
    try {
      await api.tutores.excluir(id);
      toast('Tutor excluído');
      carregar();
    } catch (erro) {
      toast(erro.message, 'erro');
    }
  }

  inputNome.addEventListener('input', debounce(() => {
    filtro.nome = inputNome.value.trim();
    filtro.pagina = 0;
    if (filtro.nome) {
      filtro.data = '';
      inputData.value = '';
    }
    carregar();
  }));

  inputData.addEventListener('change', () => {
    filtro.data = inputData.value;
    if (filtro.data) {
      filtro.nome = '';
      inputNome.value = '';
    }
    carregar();
  });

  botaoLimpar.addEventListener('click', () => {
    Object.assign(filtro, { nome: '', data: '', pagina: 0 });
    inputNome.value = '';
    inputData.value = '';
    carregar();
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
    const { acao, id, nome } = botao.dataset;
    if (acao === 'ver') verDetalhes(id);
    else if (acao === 'editar') abrirFormulario(id);
    else if (acao === 'excluir') excluir(id, nome);
  });

  carregar();
  if (params.get('novo')) {
    history.replaceState(null, '', '#/tutores');
    abrirFormulario();
  }
}
