// telas publicas: login e cadastro do veterinario (2 etapas na tela, 1 requisicao no final)

import { api, entrar } from '../api.js';
import { ir } from '../nav.js';
import {
  html, render, icon, campo, campoSenha, validar, mostrarErroApi, conflitoNoCampo,
  ocupado, toast, texto, soDigitos, hojeISO, marcarErro,
} from '../ui.js';

const marca = html`<div class="marca">${icon('paw', 26)}<span>ClínicaVet</span></div>`;

export async function login({ view }) {
  render(view, html`<div class="auth">
    ${marca}
    <div class="auth-card">
      <h1>Entrar</h1>
      <p class="sub">Acesse para gerenciar tutores, pets e atendimentos.</p>
      <form id="form" novalidate>
        ${campo({ nome: 'login', rotulo: 'Login', attrs: { required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' } })}
        ${campoSenha({ nome: 'senha', rotulo: 'Senha', attrs: { autocomplete: 'current-password' } })}
        <button class="btn btn-pri btn-bloco" type="submit">Entrar</button>
      </form>
    </div>
    <p class="auth-rodape">Ainda não tem conta? <a href="#/cadastro">Criar conta</a></p>
  </div>`);

  const form = view.querySelector('#form');
  form.elements.login.focus();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validar(form)) return;
    await ocupado(form.querySelector('[type=submit]'), async () => {
      try {
        const s = await entrar(form.elements.login.value.trim(), form.elements.senha.value);
        ir(s.papel === 'ADMIN' ? '/admin' : '/tutores');
      } catch (erro) {
        mostrarErroApi(form, erro);
        form.elements.senha.select();
      }
    });
  });
}

export async function cadastro({ view }) {
  const dados = { login: '', password: '', confirmar: '', veterinario: {} };
  let etapa = 1;

  function desenhar() {
    const vet = dados.veterinario;
    render(view, html`<div class="auth">
      ${marca}
      <div class="auth-card">
        <ol class="passos" aria-label="Etapas do cadastro">
          <li class="${etapa === 1 ? 'atual' : 'feito'}"${etapa === 1 ? html` aria-current="step"` : ''}><b>1</b>Acesso</li>
          <li class="${etapa === 2 ? 'atual' : ''}"${etapa === 2 ? html` aria-current="step"` : ''}><b>2</b>Dados profissionais</li>
        </ol>
        ${etapa === 1 ? html`
          <h1>Crie sua conta</h1>
          <p class="sub">Comece pelo login e senha que você vai usar para entrar.</p>
          <form id="form" novalidate>
            ${campo({ nome: 'login', rotulo: 'Login', valor: dados.login, dica: 'Entre 3 e 50 caracteres.', attrs: { required: true, minlength: 3, maxlength: 50, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' } })}
            ${campoSenha({ nome: 'password', rotulo: 'Senha', dica: 'Mínimo de 8 caracteres.', attrs: { minlength: 8, maxlength: 100, autocomplete: 'new-password', value: dados.password } })}
            ${campoSenha({ nome: 'confirmar', rotulo: 'Confirme a senha', attrs: { autocomplete: 'new-password', value: dados.confirmar } })}
            <button class="btn btn-pri btn-bloco" type="submit">Continuar</button>
          </form>` : html`
          <h1>Dados profissionais</h1>
          <p class="sub">Essas informações aparecem no seu perfil e nos atendimentos.</p>
          <form id="form" novalidate>
            ${campo({ nome: 'veterinario.nome', rotulo: 'Nome completo', valor: vet.nome, attrs: { required: true, minlength: 3, maxlength: 50, autocomplete: 'name' } })}
            ${campo({ nome: 'veterinario.crmvt', rotulo: 'CRMV', valor: vet.crmvt, dica: 'Ex.: SP-12345', attrs: { required: true, minlength: 3, maxlength: 30, autocapitalize: 'characters' } })}
            ${campo({ nome: 'veterinario.cpf', rotulo: 'CPF', valor: vet.cpf, attrs: { required: true, inputmode: 'numeric', 'data-mascara': 'cpf', placeholder: '000.000.000-00', pattern: '\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}', 'data-erro': 'Digite os 11 números do CPF.' } })}
            ${campo({ nome: 'veterinario.dataNascimento', rotulo: 'Data de nascimento', tipo: 'date', valor: vet.dataNascimento, attrs: { required: true, max: hojeISO() } })}
            ${campo({ nome: 'veterinario.especializacao', rotulo: 'Especialização', valor: vet.especializacao, dica: 'Ex.: Clínica geral, Felinos, Dermatologia.', attrs: { required: true, minlength: 3, maxlength: 30 } })}
            <div class="auth-acoes">
              <button class="btn btn-sec" type="button" id="voltar">Voltar</button>
              <button class="btn btn-pri" type="submit">Criar conta</button>
            </div>
          </form>`}
      </div>
      <p class="auth-rodape">Já tem conta? <a href="#/login">Entrar</a></p>
    </div>`);

    const form = view.querySelector('#form');
    form.querySelector('input').focus();
    if (etapa === 1) form.addEventListener('submit', enviarEtapa1);
    else {
      form.addEventListener('submit', enviarEtapa2);
      view.querySelector('#voltar').addEventListener('click', () => { guardarEtapa2(form); etapa = 1; desenhar(); });
    }
    return form;
  }

  function enviarEtapa1(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validar(form)) return;
    if (form.elements.password.value !== form.elements.confirmar.value) {
      marcarErro(form, 'confirmar', 'As senhas não conferem.');
      form.elements.confirmar.focus();
      return;
    }
    dados.login = form.elements.login.value.trim();
    dados.password = form.elements.password.value;
    dados.confirmar = form.elements.confirmar.value;
    etapa = 2;
    desenhar();
  }

  function guardarEtapa2(form) {
    dados.veterinario = {
      nome: texto(form, 'veterinario.nome'),
      crmvt: texto(form, 'veterinario.crmvt'),
      cpf: texto(form, 'veterinario.cpf'),
      dataNascimento: texto(form, 'veterinario.dataNascimento'),
      especializacao: texto(form, 'veterinario.especializacao'),
    };
  }

  async function enviarEtapa2(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validar(form)) return;
    guardarEtapa2(form);
    const corpo = {
      login: dados.login,
      password: dados.password,
      veterinario: { ...dados.veterinario, cpf: soDigitos(dados.veterinario.cpf) },
    };
    await ocupado(form.querySelector('[type=submit]'), async () => {
      let criada = false;
      try {
        await api('/users', { metodo: 'POST', corpo });
        criada = true;
        await entrar(dados.login, dados.password);
        toast('Conta criada. Boas-vindas!');
        ir('/tutores');
      } catch (erro) {
        if (criada) {
          toast('Conta criada. Entre com seu login e senha.');
          ir('/login');
          return;
        }
        conflitoNoCampo(erro, [
          { contem: 'usuario', campo: 'login', mensagem: 'Este login já está em uso. Escolha outro.' },
          { contem: 'cpf', campo: 'veterinario.cpf', mensagem: 'Este CPF já está cadastrado.' },
          { contem: 'crmv', campo: 'veterinario.crmvt', mensagem: 'Este CRMV já está cadastrado.' },
        ]);
        // erro em login/senha: volta para a etapa 1 e mostra la
        if ((erro.campos || []).some((c) => c.campo === 'login' || c.campo === 'password')) {
          etapa = 1;
          mostrarErroApi(desenhar(), erro);
        } else {
          mostrarErroApi(form, erro);
        }
      }
    });
  }

  desenhar();
}
