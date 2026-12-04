'use strict';

// Elementos fixos da página. O chat cria suas mensagens e controles conforme o turno avança.
const principal = document.querySelector('#main');
const reiniciar = document.querySelector('#home');
const janela = document.querySelector('#dialog');
const configuracoes = document.querySelector('#settings');
const creditos = document.querySelector('#credits');

const chat = {
  topo: document.querySelector('#chat-status'),
  conversa: document.querySelector('#chat-log'),
  respostas: document.querySelector('#chat-replies'),
  avatar: document.querySelector('#contact-avatar'),
  nome: document.querySelector('#contact-name'),
  cargo: document.querySelector('#contact-role')
};

// Estado do turno e preferências

let partida;
let tela;
let reacao;
let quadroCronometro;
let contextoAudio;
let animacaoTutor;
const CHAVE_PREFERENCIAS = 'defensys-preferencias';
const preferencias = { estendido: false, som: false, movimentoReduzido: false, textoMaior: false };
try {
  const salvas = JSON.parse(sessionStorage.getItem(CHAVE_PREFERENCIAS) || '{}');
  for (const chave of Object.keys(preferencias)) preferencias[chave] = salvas?.[chave] === true;
} catch { /* Preferências ficam em memória se o armazenamento estiver indisponível. */ }

function salvarPreferencias() {
  try {
    sessionStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias));
  } catch { /* A configuração continua válida na página atual. */ }
}

const NOTAS_POR_EVENTO = {
  inicio: [392, 523],
  acerto: [523, 659, 784],
  erro: [294, 196],
  proximo: [440]
};

function tocarSom(tipo) {
  if (!preferencias.som || !window.AudioContext) return;
  try {
    contextoAudio ||= new AudioContext();
    if (contextoAudio.state === 'suspended') contextoAudio.resume().catch(() => {});
    const notas = NOTAS_POR_EVENTO[tipo];
    notas.forEach((nota, i) => {
      const tom = contextoAudio.createOscillator();
      const volume = contextoAudio.createGain();
      const inicioDaNota = contextoAudio.currentTime + i * 0.09;
      tom.type = 'triangle';
      tom.frequency.value = nota;
      volume.gain.setValueAtTime(0.001, inicioDaNota);
      volume.gain.exponentialRampToValueAtTime(0.065, inicioDaNota + 0.018);
      volume.gain.exponentialRampToValueAtTime(0.001, inicioDaNota + 0.14);
      tom.connect(volume).connect(contextoAudio.destination);
      tom.start(inicioDaNota);
      tom.stop(inicioDaNota + 0.15);
    });
  } catch { /* O som é opcional. */ }
}

function aplicarPreferencias() {
  document.body.classList.toggle('reduce-motion', preferencias.movimentoReduzido);
  document.body.classList.toggle('large-text', preferencias.textoMaior);
  if (preferencias.movimentoReduzido) animacaoTutor?.cancel();
}

// Janelas e mensagens do chat

function abrirDialogo(titulo, corpo, rodape = botao('Fechar', 'arrow', false, 'close-dialog'), aoConfirmar) {
  janela.innerHTML = `<h2 id="dialog-title">${titulo}</h2>${corpo}<div class="actions">${rodape}</div>`;
  janela.querySelector('#close-dialog').onclick = () => {
    janela.close();
    aoConfirmar?.();
  };
  janela.showModal();
}

function fimDaConversa() {
  chat.conversa.scrollTop = chat.conversa.scrollHeight;
}

function mensagem(html, tipo = 'tutor') {
  const item = document.createElement('div');
  item.className = 'message ' + tipo;
  item.innerHTML = html;
  chat.conversa.append(item);
  return item;
}

function mostrarFalaDoTutor(texto, revelado = false) {
  chat.conversa.querySelector('.tutor-voice.speaking')?.classList.remove('speaking');
  const foto = revelado ? 'engenharia-social' : 'tutor';
  if (!preferencias.movimentoReduzido && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animacaoTutor?.cancel();
    animacaoTutor = chat.avatar.animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(-4px) scale(1.1)' },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: 850, easing: 'ease-in-out' });
  }
  return mensagem(`<img class="voice-avatar" src="assets/${foto}.webp" width="54" height="54" alt="">
    <div class="voice-copy"><strong>Otávio</strong><p>${escaparHTML(texto)}</p></div>`, 'tutor tutor-voice speaking');
}

function mostrarControles(html, proximo, moverFoco = true) {
  chat.respostas.innerHTML = html;
  chat.respostas.querySelector('#next')?.addEventListener('click', proximo);
  configuracoes.disabled = tela === 'reacao';
  creditos.disabled = configuracoes.disabled;
  reiniciar.disabled = configuracoes.disabled;
  if (tela !== 'entrada') fimDaConversa();
  if (moverFoco) chat.respostas.querySelector('button')?.focus({ preventScroll: true });
}

function atualizarContato(revelado = false) {
  chat.avatar.src = revelado ? 'assets/engenharia-social.webp' : 'assets/tutor.webp';
  chat.nome.textContent = revelado ? 'Otávio · Engenharia social' : 'Otávio';
  chat.cargo.textContent = revelado ? 'Conversa privada' : 'Suporte da Farol';
}

// Cadastro e ficha de atributos

function escolhasDePerfil() {
  return `<fieldset class="profiles">
    <legend>Escolha seu perfil</legend>
    <div class="profile-options">${Object.entries(perfis).map(([id, perfil]) => `
      <label class="profile-option">
        <input type="radio" name="perfil" value="${id}" ${id === 'mente' ? 'checked' : ''}>
        <span class="profile-tile" data-profile="${id}">
          ${icone(perfil.icone)}
          <span>${perfil.nome}</span>
        </span>
      </label>`).join('')}</div>
    <div class="profile-stats" id="profile-stats"></div>
  </fieldset>`;
}

function mostrarPerfil(form) {
  const id = form.elements.perfil.value;
  const perfil = perfis[id];
  const ficha = form.querySelector('#profile-stats');
  ficha.dataset.profile = id;
  ficha.innerHTML = `<div class="profile-description"><strong>${perfil.nome}</strong><span>${perfil.descricao} O perfil muda o tempo de resposta.</span></div>
    <div class="stat-grid">${Object.entries(perfil.pontos).map(([chave, pontos]) => `
      <div class="stat-row">
        <span>${atributos[chave]}</span>
        <meter min="0" max="10" value="${pontos}" aria-label="${atributos[chave]}"></meter>
        <span class="stat-value" aria-hidden="true">${pontos}/10</span>
      </div>`).join('')}</div>`;
}

function mostrarEntrada(moverFoco = false) {
  cancelAnimationFrame(quadroCronometro);
  partida = null;
  reacao = null;
  tela = 'entrada';
  document.body.dataset.stage = 'farol';
  chat.conversa.replaceChildren();
  chat.topo.replaceChildren();
  atualizarContato();
  retratoEmCena(roteiro.abertura);
  mostrarFalaDoTutor(roteiro.boasVindas);
  mensagem(`<form id="cadastro" class="setup">
    <h2>Monte seu cadastro fictício</h2>
    <p id="dados-ajuda">Invente seus dados. Cada coração guarda um deles. Se perder um coração, você perde o dado que ele guardava no jogo.</p>
    <label class="field">Apelido fictício
      <input name="apelido" placeholder="Ex.: Lua" maxlength="32" autocomplete="off" required>
    </label>
    <div class="field-grid">${ordemVidas.map(id => `
      <label class="field life-field">
        <span class="field-title">${coracao()} ${dados[id].nome} <small>1 vida</small></span>
        <input name="${id}" placeholder="Ex.: ${dados[id].exemplo}" maxlength="36" autocomplete="off" aria-describedby="dados-ajuda" required>
      </label>`).join('')}</div>
    ${escolhasDePerfil()}
    <div class="signup-actions">
      <span id="setup-count">0/3 vidas preenchidas</span>
      <button class="btn primary" type="submit">Começar meu turno ${icone('arrow')}</button>
    </div>
  </form>`, 'utility setup-message');
  mostrarControles('', undefined, false);

  const form = document.querySelector('#cadastro');
  const perfil = form.elements.perfil;
  const campos = Array.from(form.querySelectorAll('input[required]'));
  function atualizarCadastro() {
    campos.forEach(campo => {
      campo.setCustomValidity(campo.value && !campo.value.trim() ? 'Digite um valor inventado para este campo.' : '');
      campo.closest('.field').classList.toggle('filled', Boolean(campo.value.trim()));
    });
    const prontas = ordemVidas.filter(id => form.elements[id].value.trim()).length;
    form.querySelector('#setup-count').textContent = `${prontas}/3 vidas preenchidas`;
  }
  mostrarPerfil(form);
  form.onchange = event => {
    if (event.target.name === 'perfil') mostrarPerfil(form);
  };
  form.oninput = atualizarCadastro;
  form.onsubmit = event => {
    event.preventDefault();
    atualizarCadastro();
    if (!form.reportValidity()) return;
    const jogador = { perfil: perfil.value };
    campos.forEach(campo => { jogador[campo.name] = campo.value.trim(); });
    partida = novaPartida(jogador);
    mensagem('<p>Cadastro pronto. Pode mandar o primeiro alerta!</p>', 'sent');
    form.closest('.message').remove();
    mostrarFalaDoTutor(`Pronto, ${jogador.apelido}! Seus três dados estão guardados nos corações. Seu trabalho é passar pelos chamados sem deixá-los cair em mãos erradas.`);
    tocarSom('inicio');
    window.scrollTo(0, 0);
    abrirFase();
  };

  chat.conversa.scrollTop = 0;
  if (moverFoco) {
    window.scrollTo(0, 0);
    principal.focus({ preventScroll: true });
  }
}

// Abertura e leitura de um caso

function atualizarStatus() {
  if (!partida) return;
  const atual = partida.historico.length;
  chat.topo.innerHTML = `<span class="case-count">${atual}/${fases.length} casos</span>
    <span class="lives" role="group" aria-label="${partida.vidas.length} de 3 vidas">
      ${ordemVidas.map(id => {
        const perdida = !partida.vidas.includes(id);
        const nome = dados[id].nome + (perdida ? ' · vida perdida' : ' · vida ativa');
        return `<span class="life${perdida ? ' lost' : ''}" title="${nome}" role="img" aria-label="${nome}">${coracao()}</span>`;
      }).join('')}
    </span><span class="heart-count">${partida.vidas.length}/3 dados a salvo</span>`;
}

function faseAtual() {
  return fases[partida.indice];
}

function falaFinal() {
  const lista = partida.vidas.map(id => `${dados[id].nome.toLowerCase()} (${partida.jogador[id]})`);
  const pedidos = new Intl.ListFormat('pt-BR').format(lista);
  return `${partida.jogador.apelido}, um cliente está esperando. Me autoriza a mandar seu cadastro agora? Preciso de ${pedidos}.`;
}

function imagemDaFase(id) {
  return { farol: 'tutor', final: 'engenharia-social' }[id] ?? id;
}

function retratoEmCena(fase) {
  const imagem = imagemDaFase(fase.id);
  return mensagem(`<section class="stage-card" data-scene="${fase.id}">
    <img class="stage-portrait" src="assets/${imagem}.webp" width="512" height="512" alt="${escaparHTML(fase.retrato)}">
    <div class="stage-copy">
      <span class="stage-location">${icone(fase.icone)} ${escaparHTML(fase.ambiente)}</span>
      <h2>${escaparHTML(fase.titulo)}</h2>
      <p>${escaparHTML(fase.chamada)}</p>
    </div>
  </section>`, 'scene-message');
}

function dadosEmJogo(fase = faseAtual()) {
  const risco = dadosEmRisco(partida, fase);
  const descricao = fase.id === 'final' ? 'Todos os seus dados restantes' : dados[risco[0]].nome;
  return `<p class="data-stake">${coracao()} <span><strong>${risco.length} ${risco.length === 1 ? 'coração em jogo' : 'corações em jogo'}</strong> <span class="stake-data">· ${descricao}</span></span></p>`;
}

function textoBotaoAlerta(fase) {
  return fase.id === 'final' ? 'Abrir conversa' : 'Ler alerta';
}

function mostrarChefe(fase) {
  const tempo = calcularTempo(fase, partida.jogador.perfil, preferencias.estendido);
  const imagem = imagemDaFase(fase.id);
  abrirDialogo(fase.titulo, `<div class="boss-intro" data-scene="${fase.id}">
    <img src="assets/${imagem}.webp" alt="" width="130" height="130">
    <div class="boss-intro-copy">
      <span class="stage-location">${icone(fase.icone)} ${escaparHTML(fase.ambiente)}</span>
      <p>${escaparHTML(fase.pista)}</p>
    </div>
  </div>
  ${dadosEmJogo(fase)}
  <p class="boss-time">Você tem <strong>${formatarSegundos(tempo.total)}</strong> ${fase.perguntas.length > 1 ? 'para as duas respostas' : 'para responder'}. Comece o relógio quando estiver pronto.</p>`,
  botao(textoBotaoAlerta(fase), fase.icone, true, 'close-dialog'), () => lerAlerta(fase));
}

function abrirFase() {
  tela = 'alerta';
  const fase = faseAtual();
  document.body.dataset.stage = fase.id;
  atualizarStatus();
  atualizarContato(fase.id === 'final');
  const abertura = retratoEmCena(fase);
  mostrarControles(botao(textoBotaoAlerta(fase), fase.icone), () => lerAlerta(fase));
  const log = chat.conversa.getBoundingClientRect();
  chat.conversa.scrollTop += abertura.getBoundingClientRect().top - log.top - 10;
  mostrarChefe(fase);
}

function lerAlerta(fase) {
  tela = 'analise';
  if (fase.id === 'final') {
    mostrarFalaDoTutor(falaFinal(), true);
  } else {
    const fala = fase.tutor.replaceAll('{nome}', () => partida.jogador.apelido);
    mostrarFalaDoTutor(fala);
    mensagem(`<div class="attachment" data-scene="${fase.id}">
      <strong>${icone(fase.icone)} ${escaparHTML(fase.cena.titulo)}</strong>
      ${fase.id === 'ddos' ? '<div class="traffic-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' : ''}
      <dl>${fase.cena.linhas.map(([nome, valor]) => `<dt>${escaparHTML(nome)}</dt><dd>${escaparHTML(valor)}</dd>`).join('')}</dl>
      ${fase.cena.corpo ? `<p>${escaparHTML(fase.cena.corpo)}</p>` : ''}
    </div>`, 'utility');
  }
  prepararOpcoes();
}

function prepararOpcoes(moverFoco = true) {
  const fase = faseAtual();
  const tempo = calcularTempo(fase, partida.jogador.perfil, preferencias.estendido);
  const quantidade = fase.perguntas.length > 1 ? ' para as duas respostas' : ' para responder';
  const calculo = fase.id === 'final'
    ? `Tempo desta decisão: ${formatarSegundos(tempo.base)}.`
    : `${formatarSegundos(TEMPO.baseComum)} + ${formatarSegundos(tempo.bonus)} (${atributos[fase.chave]}) − ${formatarSegundos(tempo.desconto)} (${atributos[fase.penalidade]}), dentro do limite de ${TEMPO.minimoComum} a ${TEMPO.maximoComum} s.`;
  mostrarControles(`<div class="reply-prompt"><strong>${escaparHTML(fase.perguntas[0].texto)}</strong>
    <span>${formatarSegundos(tempo.total)}${quantidade}. Leia a mensagem antes de iniciar.</span>
    ${dadosEmJogo()}
    <details class="time-details"><summary>Como funciona o tempo</summary><p>${calculo} Você ganha mais ${formatarSegundos(TEMPO.extraPorPergunta)} por pergunta.${preferencias.estendido ? ` Em Configurações, o tempo estendido acrescenta ${TEMPO.percentualEstendido}%.` : ''}</p></details></div>
    ${botao('Iniciar o relógio', 'clock')}`, () => iniciarReacao(tempo), moverFoco);
}

// Perguntas e cronômetro

function iniciarReacao(tempo) {
  tocarSom('proximo');
  reacao = {
    indicePergunta: 0,
    duracaoMs: tempo.total * 1000,
    prazoMs: 0
  };
  mostrarReacao();
}

function mostrarReacao() {
  tela = 'reacao';
  const fase = faseAtual();
  const pergunta = fase.perguntas[reacao.indicePergunta];
  const opcoes = embaralhar(pergunta.opcoes);
  mostrarControles(`<div class="timer" id="timer"><span>${fase.perguntas.length > 1 ? `Resposta ${reacao.indicePergunta + 1} de 2` : 'Tempo restante'}</span><span id="time-left" role="timer" aria-live="off"></span>
    <progress id="progress" aria-label="Tempo restante" max="${reacao.duracaoMs}" value="${reacao.duracaoMs}"></progress></div>
    ${dadosEmJogo(fase)}
    <strong class="question" tabindex="-1">${escaparHTML(pergunta.texto)}</strong>
    <div class="options">${opcoes.map(({ texto }, i) => `<button class="option" data-option="${i}" type="button" aria-keyshortcuts="${i + 1}"><kbd aria-hidden="true">${i + 1}</kbd><span>${escaparHTML(texto)}</span></button>`).join('')}</div>`, undefined, false);
  chat.respostas.querySelector('.question').focus({ preventScroll: true });
  chat.respostas.querySelectorAll('[data-option]').forEach((el, i) => {
    el.onclick = () => registrarResposta(opcoes[i]);
  });
  // O ransomware compartilha o mesmo prazo entre as duas perguntas.
  if (!reacao.prazoMs) reacao.prazoMs = performance.now() + reacao.duracaoMs;

  const elementos = {
    tempo: chat.respostas.querySelector('#time-left'),
    barra: chat.respostas.querySelector('#progress'),
    caixa: chat.respostas.querySelector('#timer')
  };
  atualizarCronometro(elementos);
}

function atualizarCronometro(elementos) {
  const { tempo, barra, caixa } = elementos;
  const restanteMs = Math.max(0, reacao.prazoMs - performance.now());
  const proporcao = restanteMs / reacao.duracaoMs;
  tempo.textContent = formatarSegundos(Math.ceil(restanteMs / 100) / 10);
  barra.value = restanteMs;

  let nivel = 'normal';
  if (proporcao <= 0.25) nivel = 'danger';
  else if (proporcao <= 0.55) nivel = 'warn';
  caixa.dataset.level = nivel;

  if (restanteMs === 0) {
    encerrarReacao(false, 'tempo');
    return;
  }
  quadroCronometro = requestAnimationFrame(() => atualizarCronometro(elementos));
}

function registrarResposta({ texto, correta }) {
  if (!reacao) return;
  if (performance.now() >= reacao.prazoMs) {
    encerrarReacao(false, 'tempo');
    return;
  }
  cancelAnimationFrame(quadroCronometro);
  mensagem(`<p>${escaparHTML(texto)}</p>`, 'sent');
  if (correta && reacao.indicePergunta + 1 < faseAtual().perguntas.length) {
    reacao.indicePergunta++;
    mostrarReacao();
    return;
  }
  encerrarReacao(correta, correta ? 'acerto' : 'erro');
}

function encerrarReacao(sucesso, motivo) {
  cancelAnimationFrame(quadroCronometro);
  reacao = null;
  const registro = resolverFase(partida, sucesso, motivo);
  tocarSom(sucesso ? 'acerto' : 'erro');
  mostrarResultado(registro);
}

// Feedback, dados perdidos e fim do turno

function linkFonte(id) {
  const [nome, url] = referencias[id];
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${nome} ↗</a>`;
}

function mostrarResultado(registro) {
  tela = 'resultado';
  atualizarStatus();
  const fase = faseAtual();
  const final = fase.id === 'final';
  if (final) {
    mostrarFalaDoTutor('Eu queria seus dados. Depois de tudo que passamos no turno, achei que você faria o que eu pedi sem conferir.', true);
  }
  const rotulo = {
    acerto: 'Resposta certa',
    tempo: 'Tempo esgotado',
    erro: 'Resposta incorreta'
  }[registro.motivo];
  const quantidadePerdida = registro.perdidas.length;
  const resumoPerdas = quantidadePerdida === 1
    ? '1 coração perdido = 1 dado perdido'
    : `${quantidadePerdida} corações perdidos = ${quantidadePerdida} dados perdidos`;
  const itensPerdidos = registro.perdidas.map(id =>
    `<li>${coracao()} <span><strong>${dados[id].nome}</strong> · ${escaparHTML(partida.jogador[id])}</span></li>`).join('');
  const avisoPerdas = quantidadePerdida
    ? `<div class="loss"><strong>${resumoPerdas}</strong><ul class="lost-data">${itensPerdidos}</ul></div>`
    : '<p class="recovery">Seus dados continuam a salvo.</p>';
  mensagem(`<div class="case-card ${registro.sucesso ? 'positive' : 'negative'}" data-boss="${fase.id}" data-scene="${fase.id}">
    <div class="case-emblem" aria-hidden="true">${icone(fase.icone)}</div>
    <div class="case-copy">
      <span class="case-state">${rotulo}</span>
      <strong>${escaparHTML(fase.titulo)}</strong>
      <p>${escaparHTML(fase.feedback)}</p>
      ${avisoPerdas}
      ${registro.recuperada ? `<p class="recovery">${coracao()} Segunda Chance · Você recuperou o dado e o coração de ${dados[registro.recuperada].nome.toLowerCase()}.</p>` : ''}
      <details><summary>Dicas e fonte</summary><ul>${fase.dicas.map(dica => `<li>${escaparHTML(dica)}</li>`).join('')}</ul>${linkFonte(fase.fonte)}</details>
    </div></div>`, 'utility');
  mostrarControles(botao(partida.resultado ? 'Encerrar meu turno' : 'Ler próximo alerta'), () => {
    if (partida.resultado) {
      mostrarFim();
      return;
    }
    partida.indice++;
    abrirFase();
  });
}

function mostrarFim() {
  tela = 'fim';
  const vitoria = partida.resultado === 'vitoria';
  const conquistados = calcularSelos(partida);
  const lista = conquistados.map(([, nome, criterio, simbolo]) => `<span class="badge" title="${criterio}">${icone(simbolo)} ${nome}</span>`).join('');
  const nome = escaparHTML(partida.jogador.apelido);
  const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date());
  mensagem(vitoria ? 'Turno concluído' : 'Fim do turno · suas vidas acabaram', 'event');
  if (vitoria) mensagem('<p>Turno encerrado. No último chamado, você escolheu conferir o pedido antes de mandar seus dados.</p>', 'utility ending-note');
  if (vitoria) mensagem(`<section class="certificate" aria-label="Certificado">
    <img src="assets/escudo.svg" alt=""><div class="certificate-label">Reconhecimento simbólico</div>
    <h2>Guardião Digital Defensys</h2><p>Concedido a <strong>${nome}</strong></p><p>${data}</p>
    ${lista ? `<div class="badges" aria-label="Selos conquistados">${lista}</div>` : ''}
    <p class="help">Projeto de Extensão · IFPR Campus Pinhais<br>Sem validade curricular.</p>
  </section>`, 'utility');
  else if (lista) mensagem(`<div class="badges" aria-label="Selos conquistados">${lista}</div>`, 'utility');
  mostrarControles(`${vitoria ? botao('Baixar certificado', 'download', true, 'certificate-download') : ''}
    ${botao('Jogar novamente', 'play', !vitoria, 'restart')}`);
  document.querySelector('#restart').onclick = () => mostrarEntrada(true);
  if (vitoria) document.querySelector('#certificate-download').onclick = () => baixarCertificado(partida.jogador.apelido, data, conquistados);
}


// Controles fixos e inicialização

reiniciar.onclick = () => {
  if (!partida || tela === 'fim') {
    mostrarEntrada(true);
    return;
  }
  abrirDialogo('Reiniciar turno?', '<p>Seu turno atual será encerrado.</p>',
    `${botao('Reiniciar turno', 'arrow', true, 'confirm-home')} ${botao('Continuar jogando', 'play', false, 'close-dialog')}`);
  janela.querySelector('#confirm-home').onclick = () => {
    janela.close();
    mostrarEntrada(true);
  };
};

configuracoes.onclick = () => {
  const opcoes = [
    ['som', 'sound', 'Efeitos sonoros', 'Toca sons ao começar, acertar ou errar.'],
    ['estendido', 'clock', 'Tempo estendido', `Dá ${TEMPO.percentualEstendido}% a mais de tempo para responder.`],
    ['textoMaior', 'chat', 'Texto maior', 'Aumenta as mensagens, as perguntas e as respostas.'],
    ['movimentoReduzido', 'pulse', 'Menos animações', 'Desativa os efeitos de entrada dos vilões.']
  ];
  abrirDialogo('Configurações', `<div class="settings-list">${opcoes.map(([chave, simbolo, titulo, descricao]) =>
    `<label class="setting-row">
      ${icone(simbolo)}
      <span><strong>${titulo}</strong><small>${descricao}</small></span>
      <input type="checkbox" data-pref="${chave}" ${preferencias[chave] ? 'checked' : ''}>
    </label>`).join('')}</div>
    <p class="help settings-help">Teclado: Tab para navegar e 1, 2 ou 3 para responder.</p>`);
  janela.querySelectorAll('[data-pref]').forEach(campo => {
    campo.onchange = () => {
      preferencias[campo.dataset.pref] = campo.checked;
      aplicarPreferencias();
      salvarPreferencias();
      if (campo.dataset.pref === 'estendido' && tela === 'analise') prepararOpcoes(false);
      if (campo.dataset.pref === 'som' && campo.checked) tocarSom('inicio');
    };
  });
};

creditos.onclick = () => abrirDialogo('Créditos e referências', `<p>Defensys é um projeto de extensão do Bacharelado em Ciência da Computação do IFPR · Campus Pinhais.</p>
  <p>Equipe do projeto: Léo Ricardo, Eric Andrew e Vinicius Sirino. Orientação: Guilherme Werneck de Oliveira e Aparecida Oliveira.</p>
  <ul class="references">${Object.keys(referencias).map(id => `<li>${linkFonte(id)}</li>`).join('')}</ul>`);

document.addEventListener('keydown', event => {
  if (tela !== 'reacao' || janela.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  const indice = ['1', '2', '3'].indexOf(event.key);
  if (indice < 0) return;
  const alternativa = chat.respostas.querySelector(`[data-option="${indice}"]`);
  if (!alternativa) return;
  event.preventDefault();
  alternativa.click();
});

configuracoes.querySelector('[data-icon]').innerHTML = icone('settings');
aplicarPreferencias();
mostrarEntrada();
