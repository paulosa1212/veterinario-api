// pecas usadas em mais de uma tela (linhas de lista)

import { html, icon, rotulo, normalizar, diaMes } from '../ui.js';

export function seloTipo(tipo) {
  const cor = tipo === 'EMERGENCIA' ? ' selo-perigo' : tipo === 'CIRURGIA' ? ' selo-aviso' : '';
  return html`<span class="selo${cor}">${rotulo('tipo', tipo)}</span>`;
}

export function linhaPet(pet, nomeTutor) {
  const detalhes = [rotulo('especie', pet.especie), pet.raca, nomeTutor].filter(Boolean).join(' · ');
  return html`<li data-busca="${normalizar(`${pet.nome} ${pet.raca} ${rotulo('especie', pet.especie)} ${nomeTutor ?? ''}`)}">
    <a class="linha" href="#/pets/${pet.id}">
      <span class="avatar" aria-hidden="true">${icon('paw', 18)}</span>
      <span class="linha-texto"><strong>${pet.nome}</strong><span class="muted">${detalhes}</span></span>
      ${icon('chevronRight', 18)}
    </a>
  </li>`;
}

// titulo/detalhe mudam conforme a tela: na lista geral o titulo e o pet; no historico do pet, a queixa
export function linhaProntuario(pront, { titulo, detalhe }) {
  const { dia, mes, ano } = diaMes(pront.dataAtendimento);
  return html`<li>
    <a class="linha" href="#/prontuarios/${pront.id}">
      <span class="data-bloco" aria-label="${dia} de ${mes} de ${ano}"><strong>${dia}</strong><span>${mes}</span></span>
      <span class="linha-texto">
        <strong>${titulo}</strong>
        <span class="muted">${detalhe}</span>
      </span>
      <span class="linha-fim">${seloTipo(pront.tipoAtendimento)}${icon('chevronRight', 18)}</span>
    </a>
  </li>`;
}
