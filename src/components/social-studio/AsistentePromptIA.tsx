import { liberarLienzo } from './lienzos';
import { useEffect, useRef, useState } from 'react';
import { zonaFoto } from './encuadre';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts } from './render';
import styles from './SocialStudio.module.css';

const estilos = {
  plumilla: 'Plumilla o grabado sobre blanco',
  acuarela: 'Acuarela sobria sobre blanco',
  burdeos: 'Motivo u ornamento sobre burdeos',
};

function proporcionLegible(ancho: number, alto: number): string {
  const w = Math.round(ancho), h = Math.round(alto);
  if (!w || !h) return '';
  const r = w / h;
  const comunes: [string, number][] = [
    ['1:1', 1], ['4:5', 0.8], ['3:4', 0.75], ['2:3', 2 / 3], ['9:16', 9 / 16],
    ['5:4', 1.25], ['4:3', 4 / 3], ['3:2', 1.5], ['16:9', 16 / 9], ['2:1', 2], ['3:1', 3], ['4:1', 4],
  ];
  const cercana = comunes.find(([, valor]) => Math.abs(r - valor) / valor <= 0.05);
  if (cercana) return cercana[0];
  const mcd = (a: number, b: number): number => (b === 0 ? a : mcd(b, a % b));
  const d = mcd(w, h);
  if (w / d <= 20 && h / d <= 20) return `${w / d}:${h / d}`;
  return r >= 1 ? `${Number(r.toFixed(1))}:1` : `1:${Number((1 / r).toFixed(1))}`;
}

export default function AsistentePromptIA({ pieza, recursos, fuentes, integrarPapel = false }: {
  pieza: Composition; recursos: Assets | null; fuentes?: Fonts; integrarPapel?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const [estilo, setEstilo] = useState<keyof typeof estilos>('plumilla');
  const [motivo, setMotivo] = useState('');
  const [medidas, setMedidas] = useState<{ clave: string; ancho: number; alto: number } | null>(null);
  const [estado, setEstado] = useState<{ texto: string; fallo: boolean; prompt: string } | null>(null);
  const detalle = useRef<HTMLDetailsElement>(null);
  const clave = JSON.stringify(pieza);
  useEffect(() => {
    if (!abierto || !recursos || !fuentes) return;
    const frame = requestAnimationFrame(() => {
      const lienzo = document.createElement('canvas');
      try {
        const muestra = JSON.parse(clave) as Composition;
        // Se mide la portada con imagen, aunque aún no se haya cargado ninguna.
        if (muestra.evento) muestra.paginaEvento = 0;
        const avisos = renderComposition(lienzo, muestra, { ...recursos, photo: recursos.photo ?? recursos.crest }, readPalette(detalle.current!), fuentes);
        const zona = zonaFoto(lienzo);
        setMedidas(avisos.length === 0 && zona ? { clave, ancho: zona.ancho, alto: zona.alto } : null);
      } finally { liberarLienzo(lienzo); }
    });
    return () => cancelAnimationFrame(frame);
  }, [abierto, clave, recursos, fuentes]);
  const disponible = medidas?.clave === clave;
  const proporcion = disponible ? proporcionLegible(medidas.ancho, medidas.alto) : '';
  const tratamiento = estilo === 'plumilla' ? 'Ilustración a plumilla o grabado, con trazos finos y sobrios sobre blanco limpio (#FFFFFF).'
    : estilo === 'acuarela' ? 'Acuarela editorial sobria, con pigmentos contenidos sobre blanco limpio (#FFFFFF).'
      : 'Motivo u ornamento sobre fondo burdeos uniforme y limpio (#800020), pensado para una pieza de tema oscuro.';
  const prompt = `Motivo: ${motivo.trim() || 'Fachada de Los Terceros'}. ${tratamiento} Proporción del hueco de imagen (ancho:alto): ${proporcion} (${disponible ? `${Math.round(medidas.ancho)} × ${Math.round(medidas.alto)}` : ''} px). Composición centrada, motivo completo con aire alrededor y fondo limpio. Tono solemne, sobrio y respetuoso con el patrimonio sevillano. Sin texto, sin letras, sin escudos inventados y sin marcas de agua.`;
  const mensaje = estado?.prompt === prompt ? estado : null;
  async function copiar() {
    try {
      await navigator.clipboard.writeText(prompt);
      setEstado({ texto: 'Texto copiado.', fallo: false, prompt });
    } catch {
      setEstado({ texto: 'No se ha podido copiar. Selecciona el texto base de abajo y cópialo con el menú del dispositivo o con Ctrl+C (⌘C en Mac).', fallo: true, prompt });
    }
  }
  return <details ref={detalle} className={styles.texture} onToggle={evento => setAbierto(evento.currentTarget.open)}>
    <summary>¿Necesitas una ilustración con IA? Copiar texto base</summary>
    <label className={styles.field}>Estilo de ilustración<select value={estilo} onChange={evento => setEstilo(evento.target.value as keyof typeof estilos)}>
      {Object.entries(estilos).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
    </select></label>
    <label className={styles.field}>Motivo de la ilustración<input maxLength={120} placeholder="Fachada de Los Terceros" value={motivo} onChange={evento => setMotivo(evento.target.value)} /></label>
    {estilo === 'plumilla' && pieza.tema === 'claro' && <p className={styles.help}>{integrarPapel ? 'Activa la casilla «Integrar sobre papel» para fundir el blanco del dibujo con el papel.' : 'La opción «Integrar sobre papel» se ofrece en Evento con inscripción para fundir el blanco del dibujo con el papel.'}</p>}
    {estilo === 'burdeos' && <p className={styles.help}>Este estilo está pensado para el tema oscuro.</p>}
    <p className={styles.help}>{disponible ? `Hueco de la imagen${pieza.evento ? ' en la portada' : ' principal'}: ${proporcion} (ancho:alto). Se actualiza con el formato y la composición.` : 'Completa o acorta los datos para poder medir el hueco de imagen.'} Genera y copia solo texto; crea la ilustración en tu herramienta de IA y después abre el archivo local en el estudio.</p>
    {disponible && <label className={styles.field}>Texto base<textarea readOnly rows={7} value={prompt} onFocus={evento => { if (mensaje?.fallo) evento.currentTarget.select(); }} /></label>}
    <button type="button" className={styles.secondary} disabled={!disponible} onClick={() => void copiar()}>Copiar texto</button>
    <p role="status" className={styles.status}>{mensaje?.texto ?? ''}</p>
  </details>;
}
