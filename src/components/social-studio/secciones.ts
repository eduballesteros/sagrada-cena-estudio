/** Catálogo único: una entrada añade un tipo al selector y a la composición. */
export const tiposSeccion = [
  { tipo: 'templo', titulo: 'Templo abierto', culto: false },
  { tipo: 'atencion', titulo: 'Atención al hermano', culto: false },
  { tipo: 'misa', titulo: 'Santa Misa', culto: true },
  { tipo: 'culto', titulo: 'Culto', culto: true },
  { tipo: 'besamanos', titulo: 'Besamanos / Besapiés', culto: true },
  { tipo: 'ensayo', titulo: 'Ensayo', culto: false },
  { tipo: 'cabildo', titulo: 'Cabildo', culto: false },
  { tipo: 'formacion', titulo: 'Formación', culto: false },
  { tipo: 'priostia', titulo: 'Priostía', culto: false },
  { tipo: 'secretaria', titulo: 'Secretaría y Mayordomía', culto: false },
  { tipo: 'otro', titulo: 'Otro', culto: false },
] as const;
export type TipoSeccion = typeof tiposSeccion[number]['tipo'];
export type Seccion = {
  id: string; tipo: TipoSeccion; titulo: string; texto: string;
  destacado?: boolean;
  // La transcripción y agrupación histórica permiten conservar los PNG ya aprobados.
  historica?: { linea: string; titulo: string; texto: string; grupo: 'templo' | 'atencion' | 'cultos' };
};
export function nuevaSeccion(tipo: TipoSeccion, id = crypto.randomUUID()): Seccion {
  return { id, tipo, titulo: tipo === 'otro' ? '' : tiposSeccion.find(item => item.tipo === tipo)!.titulo, texto: '' };
}
export function seccionesDeLineas(lineas: readonly string[], prefijo = 'seccion'): Seccion[] {
  return lineas.filter(linea => linea.trim()).map((linea, indice) => {
    const destacado = linea.trim().startsWith('*');
    const valor = linea.trim().replace(/^\*\s*/, '');
    const tipo: TipoSeccion = /^Templo\b/i.test(valor) ? 'templo' : /^Atención al hermano\b/i.test(valor) ? 'atencion'
      : /^Secretaría y Mayordomía\b/i.test(valor) ? 'secretaria' : /^(Santa Misa|Misa de Hermandad)\b/i.test(valor) ? 'misa'
      : /^(Jueves Eucarístico|Triduo|Quinario|Función|Reposición|Culto)\b/i.test(valor) ? 'culto'
      : /^Besamanos|^Besapiés/i.test(valor) ? 'besamanos' : /^Ensayo/i.test(valor) ? 'ensayo'
      : /^Cabildo/i.test(valor) ? 'cabildo' : /^Formación/i.test(valor) ? 'formacion' : /^Priostía/i.test(valor) ? 'priostia' : 'otro';
    const base = nuevaSeccion(tipo, `${prefijo}-${indice}`);
    let titulo: string = base.titulo, texto = valor;
    if (tipo === 'templo') { titulo = valor; texto = ''; }
    else if (tipo === 'atencion') texto = valor.replace(/^Atención al hermano\s*/i, '').replace(/^\((.*?)\)\s*/, '$1 · ');
    else if (valor.toLocaleLowerCase('es').startsWith(titulo.toLocaleLowerCase('es')) && titulo) texto = valor.slice(titulo.length).trim();
    else if (tipo === 'otro') titulo = '';
    const grupo = tipo === 'templo' ? 'templo' : tipo === 'atencion' || tipo === 'secretaria' ? 'atencion' : 'cultos';
    return { ...base, titulo, texto, destacado, historica: { linea, titulo, texto, grupo } };
  });
}
export function intacta(seccion: Seccion) {
  return seccion.historica && seccion.titulo === seccion.historica.titulo && seccion.texto === seccion.historica.texto;
}
export function lineaSeccion(seccion: Seccion): string {
  if (intacta(seccion)) return seccion.historica!.linea;
  const culto = tiposSeccion.find(item => item.tipo === seccion.tipo)!.culto;
  return (culto || seccion.destacado ? '*' : '') + [seccion.titulo.trim(), seccion.texto.trim().replace(/\s*\n\s*/g, ' ')].filter(Boolean).join(' · ');
}
/** Solo las transcripciones intactas mantienen su agrupación editorial anterior. */
export function bloquesDiarios(secciones: Seccion[]) {
  const bloques: { titulo: string; valor: string; campo: 'rows'; campoTitulo: string; camposTexto: string[]; grupo?: string }[] = [];
  for (const seccion of secciones) {
    if (!seccion.texto.trim()) continue;
    const grupo = intacta(seccion) ? seccion.historica?.grupo : undefined;
    const titulo = grupo === 'atencion' ? 'Atención al hermano' : grupo === 'cultos' ? 'Cultos y actos' : seccion.titulo;
    const valor = grupo === 'cultos' || grupo === 'atencion' && seccion.tipo === 'secretaria' ? seccion.historica!.linea : (seccion.destacado ? '*' : '') + seccion.texto;
    const anterior = bloques.at(-1);
    const campoTexto = `secciones-dia-${seccion.id}-texto`;
    if (grupo && anterior?.grupo === grupo) { anterior.valor += '\n' + valor; anterior.camposTexto.push(...valor.split('\n').map(() => campoTexto)); }
    else bloques.push({ titulo, valor, campo: 'rows', campoTitulo: `secciones-dia-${seccion.id}-titulo`, camposTexto: valor.split('\n').map(() => campoTexto), grupo });
  }
  return bloques;
}
