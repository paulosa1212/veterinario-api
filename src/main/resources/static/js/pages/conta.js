// conta: perfil do veterinario logado e tela do ADMIN (gerenciar veterinarios)

import { api, sessao } from '../api.js';
import { sair } from '../nav.js';
import {
  html, render, icon, cabecalho, vazio, carregando, campo, campoBusca, ligarBusca, validar, mostrarErroApi,
  conflitoNoCampo, ocupado, toast, confirmar, texto, soDigitos, mascaraCpf, hojeISO, dataBR, normalizar, iniciais,
} from '../ui.js';

export async function perfil({ view }) {
  carregando(view);
  const vet = await api('/veterinarios/me');
  const s = sessao.get();

  render(view, html`
    ${cabecalho({ titulo: 'Meu perfil', sub: `Conectado como ${s.login}` })}
    <form id="form" class="cartao" novalidate>
      <section class="secao">
        <h2>Dados profissionais</h2>
        <div class="grade">
          ${campo({ nome: 'nome', rotulo: 'Nome completo', valor: vet.nome, largura: '2', attrs: { required: true, minlength: 3, maxlength: 50, autocomplete: 'name' } })}
          ${campo({ nome: 'crmvt', rotulo: 'CRMV', valor: vet.crmvt, attrs: { required: true, minlength: 3, maxlength: 30 } })}
          ${campo({ nome: 'cpf', rotulo: 'CPF', valor: mascaraCpf(vet.cpf), attrs: { required: true, inputmode: 'numeric', 'data-mascara': 'cpf', pattern: '\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}', 'data-erro': 'Digite os 11 números do CPF.' } })}
          ${campo({ nome: 'dataNascimento', rotulo: 'Data de nascimento', tipo: 'date', valor: vet.dataNascimento, attrs: { required: true, max: hojeISO() } })}
          ${campo({ nome: 'especializacao', rotulo: 'Especialização', valor: vet.especializacao, attrs: { required: true, minlength: 3, maxlength: 30 } })}
        </div>
      </section>
      <div class="form-acoes">
        <button class="btn btn-pri" type="submit">Salvar alterações</button>
      </div>
    </form>
    <section class="bloco">
      <div class="cartao bloco-cab">
        <div><h2>Sair da conta</h2><p class="sub">Encerra a sessão neste navegador.</p></div>
        <button type="button" class="btn btn-sec" id="sair">${icon('logout', 18)}Sair</button>
      </div>
    </section>`);

  view.querySelector('#sair').addEventListener('click', sair);

  const form = view.querySelector('#form');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!validar(form)) return;
    const corpo = {
      nome: texto(form, 'nome'),
      crmvt: texto(form, 'crmvt'),
      cpf: soDigitos(texto(form, 'cpf')),
      dataNascimento: texto(form, 'dataNascimento'),
      especializacao: texto(form, 'especializacao'),
    };
    await ocupado(form.querySelector('[type=submit]'), async () => {
      try {
        await api('/veterinarios/me', { metodo: 'PUT', corpo });
        sessao.salvar({ ...sessao.get(), nome: corpo.nome });
        const nome = document.querySelector('.lateral-rodape .quem strong');
        if (nome) nome.textContent = corpo.nome;
        toast('Perfil atualizado.');
      } catch (erro) {
        mostrarErroApi(form, conflitoNoCampo(erro, [
          { contem: 'cpf', campo: 'cpf', mensagem: 'Este CPF já está cadastrado para outro veterinário.' },
          { contem: 'crmv', campo: 'crmvt', mensagem: 'Este CRMV já está cadastrado para outro veterinário.' },
        ]));
      }
    });
  });
}

export async function admin({ view }) {
  carregando(view);
  const vets = (await api('/veterinarios')).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  render(view, html`
    ${cabecalho({ titulo: 'Veterinários', sub: vets.length ? `${vets.length} ${vets.length === 1 ? 'veterinário cadastrado' : 'veterinários cadastrados'}` : null })}
    ${vets.length ? html`
      ${campoBusca('Buscar por nome, CRMV ou especialização')}
      <ul class="lista">${vets.map((v) => html`<li data-busca="${normalizar(`${v.nome} ${v.crmvt} ${v.especializacao}`)}">
        <div class="linha">
          <span class="avatar" aria-hidden="true">${iniciais(v.nome)}</span>
          <span class="linha-texto">
            <strong>${v.nome}</strong>
            <span class="muted">CRMV ${v.crmvt} · ${v.especializacao} · desde ${dataBR(v.dataCadastro)}</span>
          </span>
          <button type="button" class="btn btn-sec btn-peq btn-icone btn-icone-perigo" data-excluir="${v.id}" data-nome="${v.nome}"
            aria-label="Excluir ${v.nome}" title="Excluir">${icon('trash', 16)}</button>
        </div>
      </li>`)}</ul>
      <p class="vazio-busca" id="nada" hidden>Nenhum veterinário encontrado.</p>` : vazio({
      icone: 'stethoscope',
      titulo: 'Nenhum veterinário cadastrado',
      texto: 'Os veterinários criam a própria conta pela tela de cadastro.',
    })}`);
  ligarBusca(view);

  view.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-excluir]');
    if (!b) return;
    const ok = await confirmar({
      titulo: 'Excluir veterinário?',
      texto: `${b.dataset.nome} e o login dele serão removidos permanentemente.`,
    });
    if (!ok) return;
    try {
      await api(`/veterinarios/${b.dataset.excluir}`, { metodo: 'DELETE' });
      b.closest('li').remove();
      toast('Veterinário excluído.');
    } catch (erro) {
      if (erro.expirou) return;
      toast(erro.status === 409 ? 'Este veterinário tem tutores ou atendimentos e não pode ser excluído.' : erro.message, 'erro');
    }
  });
}
