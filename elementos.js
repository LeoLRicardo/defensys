'use strict';

// Estes componentes devolvem o HTML usado no chat.
const caminhosIcones = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  lock: 'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  pulse: 'M2 12h5l3-7 4 14 3-7h5',
  box: 'M12 3l9 5v8l-9 5-9-5V8z M3 8l9 5 9-5 M12 13v8',
  chat: 'M3 4h18v13H9l-5 4v-4H3z M7 9h10 M7 13h7',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M14 14l6 6',
  shield: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6',
  bolt: 'M13 2L5 14h6l-1 8 9-13h-6z',
  play: 'M8 4l13 8-13 8z',
  arrow: 'M4 12h15 M13 6l6 6-6 6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12',
  settings: 'M3 6h18 M3 12h18 M3 18h18 M8 3v6 M16 9v6 M10 15v6',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5'
};

function icone(nome) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${caminhosIcones[nome]}"/></svg>`;
}

const entidadesHTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escaparHTML(valor) {
  // Use ao inserir valores do cadastro em um trecho de HTML.
  return String(valor).replace(/[&<>"']/g, caractere => entidadesHTML[caractere]);
}

function formatarSegundos(valor) {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' s';
}

function botao(texto, simbolo = 'arrow', primario = true, id = 'next') {
  const classe = primario ? 'btn primary' : 'btn';
  return `<button class="${classe}" type="button" id="${id}">${texto} ${icone(simbolo)}</button>`;
}

function coracao() {
  return `<svg class="heart" viewBox="0 0 12 11" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="#481a2d" d="M1 0h4v1h2V0h4v1h1v5h-1v1h-1v1H9v1H8v1H7v1H5v-1H4V9H3V8H2V7H1V6H0V1h1z"/>
    <path fill="currentColor" d="M2 1h2v1h1v1h2V2h1V1h2v1h1v4h-1v1H9v1H8v1H7v1H5V9H4V8H3V7H2V6H1V2h1z"/>
    <path fill="#fff" opacity=".68" d="M2 2h2v1H3v2H2z"/>
  </svg>`;
}
