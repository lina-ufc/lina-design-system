// Post de Bolsas: dados (validação, datas, título). O desenho das lâminas vem depois.
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const OBRIGATORIOS = ['chamada', 'projeto', 'foto', 'orientacao', 'sobre', 'carga', 'duracao', 'niveis', 'datas', 'documentos', 'inscricao', 'edital'];
const vazio = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0);

function isoValida(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [a, m, d] = s.split('-').map(Number), t = new Date(Date.UTC(a, m - 1, d));
  return t.getUTCFullYear() === a && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

// Todas as mensagens de erro do formulário; vazio se está ok.
export function validar(f) {
  const erros = OBRIGATORIOS.filter((k) => vazio(f[k])).map((k) => `falta o campo "${k}"`);
  if (!f.inscricao?.url) erros.push('falta o campo "inscricao.url"');
  for (const n of f.niveis || []) if (!n.areas) erros.push(`falta "areas" no nível "${n.nivel}"`);
  for (const [k, min, max, un] of [['orientacao', 1, 4, 'nomes'], ['niveis', 1, 3, 'níveis'], ['datas', 1, 8, 'datas']]) {
    const n = f[k]?.length;
    if (n && (n < min || n > max)) erros.push(`"${k}" aceita de ${min} a ${max} ${un}, veio ${n}`);
  }
  for (const d of f.datas || []) {
    if (!d[1]) { erros.push(`falta data de início em "${d[0]}"`); continue; }
    for (const iso of [d[1], d[2]].filter(Boolean))
      if (!isoValida(iso)) erros.push(`data "${iso}" em "datas" não é AAAA-MM-DD válida`);
  }
  return erros;
}

// [rótulo, início, fim?, hora?] em "11 dez", "11 a 17 dez", "28 nov a 03 dez". `ano` só se a última data difere de ano0.
export function fmtData([, ini, fim], ano0) {
  const p = (iso) => iso.split('-').map(Number), dd = (d) => String(d).padStart(2, '0');
  const [a1, m1, d1] = p(ini), um = (m, d) => `${dd(d)} ${MES[m - 1]}`;
  let txt = um(m1, d1), a = a1;
  if (fim) {
    const [a2, m2, d2] = p(fim);
    txt = m2 === m1 ? `${dd(d1)} a ${um(m2, d2)}` : `${txt} a ${um(m2, d2)}`;
    a = a2;
  }
  return { txt, ano: a !== ano0 ? String(a) : '' };
}

// "Título: subtítulo" vira { titulo, sub } (sub com a primeira letra maiúscula).
export function dividirTitulo(projeto) {
  const i = projeto.indexOf(':');
  if (i < 0) return { titulo: projeto.trim(), sub: '' };
  const sub = projeto.slice(i + 1).trim();
  return { titulo: projeto.slice(0, i).trim(), sub: sub.charAt(0).toUpperCase() + sub.slice(1) };
}
