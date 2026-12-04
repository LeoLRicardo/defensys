'use strict';

const ordemVidas = Object.keys(dados);
// Todos os valores de duração são em segundos.
const TEMPO = {
  baseComum: 9.5,
  descontoPorPonto: 0.7,
  minimoComum: 4,
  maximoComum: 18,
  baseFinal: 15,
  bonusSimpaticoNoFinal: 2,
  extraPorPergunta: 2,
  percentualEstendido: 50
};

function arredondarTempo(valor) {
  return Math.round(valor * 100) / 100;
}

function calcularTempo(fase, perfil, estendido = false) {
  const pontos = perfis[perfil].pontos;
  const bonus = fase.chave ? pontos[fase.chave] : 0;
  const desconto = fase.penalidade ? arredondarTempo(pontos[fase.penalidade] * TEMPO.descontoPorPonto) : 0;
  const duracaoComum = TEMPO.baseComum + bonus - desconto;
  const bonusFinal = perfil === 'simpatico' ? TEMPO.bonusSimpaticoNoFinal : 0;
  const base = fase.id === 'final'
    ? TEMPO.baseFinal + bonusFinal
    : arredondarTempo(Math.min(TEMPO.maximoComum, Math.max(TEMPO.minimoComum, duracaoComum)));

  const extra = TEMPO.extraPorPergunta * fase.perguntas.length;
  const multiplicador = estendido ? 1 + TEMPO.percentualEstendido / 100 : 1;
  const total = arredondarTempo((base + extra) * multiplicador);
  return { base, bonus, desconto, extra, total };
}

function novaPartida(jogador) {
  return {
    jogador,
    indice: 0,
    vidas: [...ordemVidas],
    perdas: [],
    historico: [],
    restaurada: false,
    resultado: null
  };
}

function dadosEmRisco(partida, fase) {
  if (fase.id === 'final') return [...partida.vidas];
  const alvo = partida.vidas.includes(fase.vida) ? fase.vida : partida.vidas[0];
  return alvo ? [alvo] : [];
}

function resolverFase(partida, sucesso, motivo) {
  const fase = fases[partida.indice];
  const final = fase.id === 'final';
  let perdidas = [];
  let recuperada = null;

  if (!sucesso) {
    perdidas = dadosEmRisco(partida, fase);
    partida.perdas.push(...perdidas);
    partida.vidas = partida.vidas.filter(vida => !perdidas.includes(vida));
  }

  // A Segunda Chance acontece uma vez, ao fechar o segundo caso com uma única perda.
  if (partida.indice === 1 && partida.perdas.length === 1 && !partida.restaurada) {
    recuperada = partida.perdas[0];
    partida.vidas = ordemVidas.filter(vida => vida === recuperada || partida.vidas.includes(vida));
    partida.restaurada = true;
  }

  if (partida.vidas.length === 0) partida.resultado = 'derrota';
  if (final && sucesso) partida.resultado = 'vitoria';

  const registro = { fase: fase.id, sucesso, motivo, perdidas, recuperada };
  partida.historico.push(registro);
  return registro;
}

function calcularSelos(partida) {
  const conquistados = {
    vigilante: partida.resultado === 'vitoria' && partida.perdas.length === 0,
    chance: partida.restaurada,
    sobrevivente: partida.resultado === 'vitoria' && partida.vidas.length === 1,
    mente: partida.jogador.perfil === 'mente' && partida.historico.some(r => r.fase === 'phishing' && r.sucesso)
  };
  return selos.filter(([id]) => conquistados[id]);
}

function embaralhar(itens) {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

