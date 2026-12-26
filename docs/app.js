const $ = id => document.getElementById(id);
let orfs = [], desplazar = false;
const INICIOS = { 1: /^(ATG|CTG|TTG)$/, 2: /^(ATG|ATA|ATT|ATC|GTG)$/, 11: /^(ATG|GTG|TTG|CTG|ATT|ATC|ATA)$/ };

function elegir(i) {
  const o = orfs[i];
  $('sel').textContent = o ? `ORF${i + 1}: ${o.a}-${o.b} (${o.hebra}), ${o.proteina.length} aa` : 'Proteína';
  $('proteina').textContent = o ? o.proteina : '';
  if (o) $('blast').href = 'https://blast.ncbi.nlm.nih.gov/Blast.cgi?PROGRAM=blastp&PAGE_TYPE=BlastSearch&QUERY=' + o.proteina.slice(0, 6000);
  else $('blast').removeAttribute('href');
}

async function leer() {
  let t = $('entrada').value.trim();
  if (/^[A-Z]{1,2}_?\d{5,}(\.\d+)?$/i.test(t)) {
    $('estado').textContent = 'Descargando desde NCBI…';
    const r = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nuccore&rettype=fasta&retmode=text&id=' + encodeURIComponent(t));
    if (!r.ok) throw new Error('NCBI no entregó esa secuencia.');
    t = (await r.text()).trim();
  }
  const s = t.replace(/^>.*$/gm, '').replace(/\s/g, '').toUpperCase().replace(/U/g, 'T');
  if ((t.match(/^>/gm) || []).length > 1 || !/^[ACGTN]+$/.test(s)) throw new Error('Ingresa una sola secuencia de ADN o un número de acceso.');
  return s;
}

async function buscar() {
  try {
    const seq = await leer();
    const desde = +$('desde').value || 1, hasta = Math.min(+$('hasta').value || seq.length, seq.length);
    const sub = seq.slice(desde - 1, hasta);
    if (desde < 1 || !sub || sub.length > 500000) throw new Error('Revisa el rango (máximo 500.000 nt).');
    const cod = $('codigo').value, modo = $('inicio').value;
    const opt = { inicios: modo === 'atg' ? /^ATG$/ : modo === 'alt' ? INICIOS[cod] : null };
    if (cod === '2') {
      const t = [...AA];
      t[14] = 'W'; t[42] = 'M'; t[46] = t[47] = '*'; // TGA, ATA, AGA, AGG
      opt.tabla = t.join(''); opt.fines = /^(TAA|TAG|AGA|AGG)$/;
    }
    orfs = buscarORF(sub, 0, opt).filter(o => o.b - o.a + 1 >= +$('min').value)
      .map(o => ({ ...o, a: o.a + desde - 1, b: o.b + desde - 1 }))
      .sort((x, y) => (y.b - y.a) - (x.b - x.a));
    if ($('anidados').checked) orfs = orfs.filter((o, i) => !orfs.slice(0, i).some(p => p.a <= o.a && p.b >= o.b));
    $('mapa').innerHTML = mapa(orfs, seq.length);
    document.querySelectorAll('#mapa rect').forEach((r, i) => { r.style.cursor = 'pointer'; r.onclick = () => elegir(i); });
    $('tabla').innerHTML = '<tr><th>ORF</th><th>Hebra</th><th>Marco</th><th>Inicio</th><th>Fin</th><th>nt</th><th>aa</th></tr>' +
      orfs.map((o, i) => `<tr onclick="elegir(${i})" style="cursor:pointer"><td><button>ORF${i + 1}</button></td><td>${o.hebra}</td><td>${o.marco % 3 + 1}</td><td>${o.hebra === '+' ? o.a : o.b}</td><td>${o.hebra === '+' ? o.b : o.a}</td><td>${o.b - o.a + 1}</td><td>${o.proteina.length}</td></tr>`).join('');
    $('estado').textContent = `${orfs.length} ORF en ${sub.length} nt`;
    elegir(0);
    $('estado').textContent += ' · búsqueda lista a las ' + new Date().toLocaleTimeString();
    if (desplazar) $('mapa').scrollIntoView({ behavior: 'smooth' });
  } catch (e) { $('estado').textContent = e.message; }
}

function ejemplo() {
  $('entrada').value = '>NC_005816 pPCP1\n' + EJEMPLO.match(/.{1,70}/g).join('\n');
  $('desde').value = $('hasta').value = '';
  buscar();
}
$('analizar').onclick = () => { desplazar = true; buscar(); };
$('ejemplo').onclick = () => { desplazar = true; ejemplo(); };
$('limpiar').onclick = () => {
  $('entrada').value = $('desde').value = $('hasta').value = $('estado').textContent = '';
  orfs = []; $('mapa').innerHTML = $('tabla').innerHTML = ''; elegir(0);
};
$('fasta').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([orfs.map((o, i) => `>ORF${i + 1} ${o.a}-${o.b}(${o.hebra})\n${o.proteina}\n`).join('')]));
  a.download = 'orf.faa'; a.click();
};
ejemplo();
