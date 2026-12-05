// VWQS - decisão sobre exceções de canto arredondado (função pura, testável sem navegador).
// Uma exceção só vale para um elemento que (a) casa com o seletor EXATO configurado e
// (b) tem exatamente o raio aprovado. Qualquer outro caso continua sendo apontamento.
function decidirCanto(raioPx, casa, excecoes, max) {
  if (!(raioPx > max)) return { tipo: 'ok' };
  for (let i = 0; i < excecoes.length; i++) {
    if (casa[i] === true && Math.abs(raioPx - excecoes[i].raio_px) < 0.5) return { tipo: 'excecao', indice: i };
  }
  return { tipo: 'achado' };
}
module.exports = { decidirCanto };
