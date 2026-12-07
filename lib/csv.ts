export function celdaCSV(valor: unknown): string {
  let texto = String(valor ?? "");
  // Las hojas también pueden interpretar fórmulas precedidas por espacios o controles.
  if (/^[\s\p{Cc}\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(texto)) texto = "'" + texto;
  return /[",\r\n]/.test(texto) ? '"' + texto.replace(/"/g, '""') + '"' : texto;
}
