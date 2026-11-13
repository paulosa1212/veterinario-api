import * as api from '../api.js';
import {
  abrirModal, blocoId, botaoAcao, cabecalho, campo, carregando, confirmar, debounce, enviar, erroCarregar,
  esc, formatarCpf, formatarData, hojeIso, icone, paginacao, porNome, rodapeLista, texto, toast, vazio,
} from '../ui.js';

const POR_PAGINA = 10;

export function render(raiz, params) {
  const filtro = { nome: '', pagina: 0 };
  let versao = 0;

  raiz.innerHTML = `
    ${cabecalho('Veterinários', 'Equipe responsável pelos atendimentos',
      `<button type="button" class="botao botao-primario" id="novo">${icone('mais')}Novo veterinário</button>`)}
    <div class="barra-filtros">
      <label class="campo-busca">
        ${icone('busca')}
        <input type="search" id="filtro-nome" placeholder="Buscar por nome" aria-label="Buscar por nome" autocomplete="off">
      </label>
    </div>
    <section class="cartao" id="lista"></section>`;

  const lista = raiz.querySelector('#lista');
  const inputNome = raiz.querySelector('#filtro-nome');

  async function carregar() {
    const atual = ++versao;
    lista.innerHTML = carregando();
    try {
      if (filtro.nome) {
        const pagina = api.lerPagina(await api.veterinarios.porNome(filtro.nome, filtro.pagina, POR_PAGINA));
        if (atual === versao) desenhar(pagina.itens, pagina);
      } else {
        const todos = await api.veterinarios.listar();
        if (atual === versao) desenhar(todos.sort(porNome));
      }
    } catch (erro) {
      if (atual === versao) lista.innerHTML = erroCarregar(erro);
    }
  }

  function desenhar(veterinarios, pagina) {
    if (!veterinarios.length) {
      lista.innerHTML = filtro.nome
        ? vazio('Nenhum veterinário encontrado', 'Tente outro nome.')
        : vazio('Nenhum veterinário cadastrado', 'Clique em "Novo veterinário" para começar.');
      return;
    }
    lista.innerHTML = `
      <table class="tabela">
        <thead>
          <tr><th>Nome</th><th>CRMV</th><th>CPF</th><th>Especialização</th><th>Cadastro</th><th><span class="sr-only">Ações</span></th></tr>
        </thead>
        <tbody>
          ${veterinarios.map(v => `
            <tr>
              <td class="celula-titulo"><button type="button" class="link" data-acao="ver" data-id="${esc(v.id)}">${esc(v.nome)}</button></td>
              <td data-label="CRMV">${esc(v.crmvt)}</td>
              <td data-label="CPF">${esc(formatarCpf(v.cpf))}</td>
              <td data-label="Especialização">${esc(v.especializacao || '—')}</td>
              <td data-label="Cadastro">${esc(formatarData(v.dataCadastro))}</td>
              <td class="acoes">
                ${botaoAcao('prontuarios', v.id, 'prancheta', 'Ver prontuários')}
                ${botaoAcao('editar', v.id, 'editar', 'Editar')}
                ${botaoAcao('excluir', v.id, 'lixeira', 'Excluir', v.nome)}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      ${pagina ? paginacao(pagina) : rodapeLista(veterinarios.length, 'veterinário', 'veterinários')}`;
  }

  async function verDetalhes(id) {
    const { caixa } = abrirModal({ titulo: 'Detalhes do veterinário', corpo: carregando() });
    const corpo = caixa.querySelector('.modal-corpo');
    try {
      const vet = await api.veterinarios.buscar(id);
      corpo.innerHTML = `
        <h3 class="detalhe-titulo">${esc(vet.nome)}</h3>
        <dl class="lista-dados">
          <div><dt>CRMV</dt><dd>${esc(vet.crmvt)}</dd></div>
          <div><dt>CPF</dt><dd>${esc(formatarCpf(vet.cpf))}</dd></div>
          <div><dt>Especialização</dt><dd>${esc(vet.especializacao || '—')}</dd></div>
          <div><dt>Nascimento</dt><dd>${esc(formatarData(vet.dataNascimento))}</dd></div>
          <div><dt>Cadastro</dt><dd>${esc(formatarData(vet.dataCadastro))}</dd></div>
          <div class="largo"><dt>ID</dt><dd>${blocoId(vet.id)}</dd></div>
        </dl>
        <div class="secao-titulo">
          <h4>Atendimentos</h4>
          <a class="botao botao-pequeno" href="#/prontuarios?veterinario=${esc(vet.id)}">Ver prontuários</a>
        </div>`;
    } catch (erro) {
      corpo.innerHTML = erroCarregar(erro);
    }
  }

  async function abrirFormulario(id) {
    let vet = null;
    if (id) {
      try {
        vet = await api.veterinarios.buscar(id);
      } catch (erro) {
        toast(erro.message, 'erro');
        return;
      }
    }

    const { caixa, fechar } = abrirModal({
      titulo: vet ? 'Editar veterinário' : 'Novo veterinário',
      formulario: true,
      corpo: `
        <div class="grade">
          ${campo('Nome', `<input name="nome" value="${esc(vet?.nome)}" autocomplete="off">`, { obrigatorio: true, largo: true })}
          ${campo('CRMV', `<input name="crmvt" value="${esc(vet?.crmvt)}" placeholder="Ex.: SP-12345">`, { obrigatorio: true })}
          ${campo('CPF', `<input name="cpf" value="${esc(vet?.cpf)}" inputmode="numeric" placeholder="000.000.000-00">`,
            { obrigatorio: true, dica: 'Pontos e traço são removidos antes de enviar' })}
          ${campo('Data de nascimento', `<input type="date" name="dataNascimento" value="${esc(vet?.dataNascimento)}" max="${hojeIso()}">`, { obrigatorio: true })}
          ${campo('Especialização', `<input name="especializacao" value="${esc(vet?.especializacao)}" placeholder="Ex.: Clínica geral">`, { obrigatorio: true })}
        </div>`,
      rodape: `
        <button type="button" class="botao" data-fechar>Cancelar</button>
        <button type="submit" class="botao botao-primario">${vet ? 'Salvar alterações' : 'Cadastrar veterinário'}</button>`,
    });

    caixa.addEventListener('submit', async e => {
      e.preventDefault();
      const dados = new FormData(caixa);
      const dto = {
        nome: texto(dados.get('nome')),
        crmvt: texto(dados.get('crmvt')),
        cpf: texto(String(dados.get('cpf')).replace(/[.\-\s]/g, '')),
        dataNascimento: texto(dados.get('dataNascimento')),
        especializacao: texto(dados.get('especializacao')),
      };
      const ok = await enviar(caixa, () => (vet ? api.veterinarios.atualizar(id, dto) : api.veterinarios.criar(dto)));
      if (!ok) return;
      fechar();
      toast(vet ? 'Veterinário atualizado' : 'Veterinário cadastrado');
      carregar();
    });
  }

  async function excluir(id, nome) {
    const confirmado = await confirmar({
      titulo: 'Excluir veterinário',
      mensagem: `Excluir "${nome}"? Essa ação não pode ser desfeita.`,
    });
    if (!confirmado) return;
    try {
      await api.veterinarios.excluir(id);
      toast('Veterinário excluído');
      carregar();
    } catch (erro) {
      toast(erro.message, 'erro');
    }
  }

  inputNome.addEventListener('input', debounce(() => {
    filtro.nome = inputNome.value.trim();
    filtro.pagina = 0;
    carregar();
  }));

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
    else if (acao === 'prontuarios') location.hash = `#/prontuarios?veterinario=${encodeURIComponent(id)}`;
    else if (acao === 'editar') abrirFormulario(id);
    else if (acao === 'excluir') excluir(id, nome);
  });

  carregar();
  if (params.get('novo')) {
    history.replaceState(null, '', '#/veterinarios');
    abrirFormulario();
  }
}
