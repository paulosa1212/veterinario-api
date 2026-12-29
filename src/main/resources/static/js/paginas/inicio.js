import * as api from '../api.js';
import { cabecalho, erroCarregar, icone } from '../ui.js';

const RESUMOS = [
  { chave: 'tutores', rotulo: 'Tutores', icone: 'usuarios', href: '#/tutores', carregar: api.tutores.listar },
  { chave: 'pets', rotulo: 'Pets', icone: 'pata', href: '#/pets', carregar: api.pets.listar },
  { chave: 'veterinarios', rotulo: 'Veterinários', icone: 'estetoscopio', href: '#/veterinarios', carregar: api.veterinarios.listar },
];

const ATALHOS = [
  { href: '#/tutores?novo=1', icone: 'usuarios', titulo: 'Cadastrar tutor', endpoint: 'POST /tutores' },
  { href: '#/pets?novo=1', icone: 'pata', titulo: 'Cadastrar pet', endpoint: 'POST /pets' },
  { href: '#/veterinarios?novo=1', icone: 'estetoscopio', titulo: 'Cadastrar veterinário', endpoint: 'POST /veterinarios' },
  { href: '#/prontuarios?novo=1', icone: 'prancheta', titulo: 'Registrar atendimento', endpoint: 'POST /prontuarios' },
];

export async function render(raiz) {
  raiz.innerHTML = `
    ${cabecalho('Início', 'Visão geral dos cadastros e atalhos para testar a API')}
    <div id="aviso"></div>

    <div class="grade-resumo">
      ${RESUMOS.map(r => `
        <a class="cartao resumo" href="${r.href}">
          <span class="resumo-icone">${icone(r.icone)}</span>
          <span>
            <strong data-total="${r.chave}"><span class="spinner spinner-pequeno"></span></strong>
            <span>${r.rotulo}</span>
          </span>
        </a>`).join('')}
    </div>

    <h2 class="titulo-secao">Ações rápidas</h2>
    <div class="grade-atalhos">
      ${ATALHOS.map(a => `
        <a class="cartao atalho" href="${a.href}">
          <span class="resumo-icone">${icone(a.icone)}</span>
          <span>
            <strong>${a.titulo}</strong>
            <code>${a.endpoint}</code>
          </span>
          ${icone('proxima')}
        </a>`).join('')}
    </div>

    <div class="alerta alerta-info dica-inicio">
      ${icone('atividade')}
      <div>
        Abra o painel <button type="button" class="link" data-abrir-requisicoes>Requisições</button>
        para ver método, URL, status e o JSON enviado e recebido em cada chamada.
      </div>
    </div>`;

  const resultados = await Promise.allSettled(RESUMOS.map(r => r.carregar()));
  resultados.forEach((resultado, i) => {
    raiz.querySelector(`[data-total="${RESUMOS[i].chave}"]`).textContent =
      resultado.status === 'fulfilled' ? resultado.value.length : '–';
  });

  const falha = resultados.find(resultado => resultado.status === 'rejected');
  if (falha) raiz.querySelector('#aviso').innerHTML = erroCarregar(falha.reason);
}
