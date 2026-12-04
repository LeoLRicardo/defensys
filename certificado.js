'use strict';

// Desenha o certificado e oferece o PNG sem enviar os dados a um servidor.
function baixarCertificado(apelido, data, conquistados) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 900;
  const contexto = canvas.getContext('2d');
  const gradiente = contexto.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradiente.addColorStop(0, '#162e46');
  gradiente.addColorStop(1, '#0b1425');
  contexto.fillStyle = gradiente;
  contexto.fillRect(0, 0, canvas.width, canvas.height);
  contexto.strokeStyle = '#68b0b5';
  contexto.lineWidth = 4;
  contexto.strokeRect(48, 48, 1304, 804);
  contexto.strokeStyle = '#365470';
  contexto.lineWidth = 2;
  contexto.strokeRect(67, 67, 1266, 766);
  contexto.fillStyle = '#84e8db';
  contexto.beginPath();
  const pontosEscudo = [[743, 143], [743, 184], [730, 207], [700, 228], [670, 207], [657, 184], [657, 143]];
  contexto.moveTo(700, 125);
  for (const [x, y] of pontosEscudo) contexto.lineTo(x, y);
  contexto.closePath();
  contexto.fill();
  contexto.strokeStyle = '#132b3d';
  contexto.lineWidth = 9;
  contexto.beginPath();
  contexto.moveTo(681, 175);
  contexto.lineTo(696, 190);
  contexto.lineTo(721, 162); contexto.stroke();

  function linha(texto, y, tamanho, cor = '#eef5ff', peso = 400) {
    contexto.textAlign = 'center';
    contexto.font = `${peso} ${tamanho}px "Segoe UI", sans-serif`;
    contexto.fillStyle = cor;
    contexto.fillText(texto, 700, y, 1140);
  }
  linha('PROJETO DE EXTENSÃO · IFPR CAMPUS PINHAIS', 285, 25, '#84e8db', 700);
  linha('Guardião Digital Defensys', 381, 71, '#eef5ff', 800);
  linha('Reconhecimento concedido a', 457, 30, '#bccde2');
  linha(apelido, 525, 55, '#84e8db', 800);
  linha(data, 579, 28, '#bccde2');
  if (conquistados.length) {
    linha('Selos conquistados', 664, 25, '#bccde2', 700);
    linha(conquistados.map(([, nome]) => nome).join('  ·  '), 710, 27);
  }
  linha('Reconhecimento simbólico sem validade curricular.', 790, 21, '#bccde2');
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'defensys-guardiao-digital.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
