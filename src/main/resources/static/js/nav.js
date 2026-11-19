// navegacao por hash (#/tutores, #/pets/123...): funciona servido pelo Spring sem configurar rotas no servidor

import { sessao } from './api.js';

export function ir(caminho) {
  if (location.hash === `#${caminho}`) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = `#${caminho}`;
}

export function sair() {
  sessao.limpar();
  document.getElementById('app').replaceChildren();
  ir('/login');
}
