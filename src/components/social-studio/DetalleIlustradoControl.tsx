'use client';
import { SeccionEditor } from './SeccionEditor';

import { useState } from 'react';
import CampoImagen from './CampoImagen';
import Etiqueta from './Etiqueta';
import type { ConfigDetalle, PosicionDetalle, TamanoDetalle } from './detalle-ilustrado';
import { cargaCancelada, imageError, type ImagenTrabajo } from './imagenes-locales';
import type { Tema } from './render';
import styles from './SocialStudio.module.css';

type EstiloDetalleIA = 'editorial' | 'grabado' | 'fotografico';
type CalidadDetalleIA = 'rapido' | 'pro';
type ProporcionDetalleIA = '1:1' | '4:3' | '3:4' | '16:9';
type ResolucionDetalleIA = '1K' | '2K' | '4K';

const ESTILOS: readonly { valor: EstiloDetalleIA; etiqueta: string }[] = [
  { valor: 'editorial', etiqueta: 'Ilustración editorial' },
  { valor: 'grabado', etiqueta: 'Grabado clásico' },
  { valor: 'fotografico', etiqueta: 'Fotografía sobria' },
];

const CALIDADES: readonly { valor: CalidadDetalleIA; etiqueta: string }[] = [
  { valor: 'rapido', etiqueta: 'Nano Banana 2 · Rápido (gemini-3.1-flash-image-preview)' },
  { valor: 'pro', etiqueta: 'Nano Banana Pro · Alta fidelidad (gemini-3-pro-image-preview)' },
];

const PROPORCIONES: readonly { valor: ProporcionDetalleIA; etiqueta: string }[] = [
  { valor: '1:1', etiqueta: 'Cuadrado (1:1)' },
  { valor: '4:3', etiqueta: 'Horizontal (4:3)' },
  { valor: '3:4', etiqueta: 'Vertical (3:4)' },
  { valor: '16:9', etiqueta: 'Panorámico (16:9)' },
];

const RESOLUCIONES: readonly { valor: ResolucionDetalleIA; etiqueta: string }[] = [
  { valor: '1K', etiqueta: 'Estándar (1K)' },
  { valor: '2K', etiqueta: 'Alta nitidez (2K)' },
  { valor: '4K', etiqueta: 'Máxima (4K)' },
];

const POSICIONES: readonly { valor: PosicionDetalle; etiqueta: string }[] = [
  { valor: 'ninguno', etiqueta: 'No mostrar' },
  { valor: 'inferior-izquierda', etiqueta: 'Abajo a la izquierda' },
  { valor: 'inferior-derecha', etiqueta: 'Abajo a la derecha' },
  { valor: 'superior-derecha', etiqueta: 'Arriba a la derecha' },
  { valor: 'centro-inferior', etiqueta: 'Centro inferior' },
];

const TAMANOS: readonly { valor: TamanoDetalle; etiqueta: string }[] = [
  { valor: 'pequeno', etiqueta: 'Pequeño (180 px)' },
  { valor: 'mediano', etiqueta: 'Mediano (250 px)' },
  { valor: 'grande', etiqueta: 'Grande (330 px)' },
];

function decodificarBase64AFile(base64: string, mimeType: string, nombre: string): File {
  const binario = atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) {
    bytes[i] = binario.charCodeAt(i);
  }
  return new File([bytes], nombre, { type: mimeType || 'image/png' });
}

export function DetalleIlustradoControl({
  tema,
  config,
  onChangeConfig,
  imagen,
  onImagen,
  abrirFoto,
  disabled,
}: {
  tema: Tema;
  config: ConfigDetalle;
  onChangeConfig: (valor: ConfigDetalle) => void;
  imagen: ImagenTrabajo | null;
  onImagen: (imagen: ImagenTrabajo | null) => void;
  abrirFoto: (archivo: File) => Promise<ImagenTrabajo>;
  disabled?: boolean;
}) {
  const [descripcion, setDescripcion] = useState('');
  const [ajusteRefinado, setAjusteRefinado] = useState('');
  const [estilo, setEstilo] = useState<EstiloDetalleIA>('editorial');
  const [calidad, setCalidad] = useState<CalidadDetalleIA>('rapido');
  const [proporcion, setProporcion] = useState<ProporcionDetalleIA>('1:1');
  const [resolucion, setResolucion] = useState<ResolucionDetalleIA>('1K');
  /** Solo conserva la última imagen generada por IA en esta sesión; nunca fotos locales del usuario. */
  const [ultimoDetalleIA, setUltimoDetalleIA] = useState<{ imagenBase64: string; mimeType: string } | null>(null);
  const [generando, setGenerando] = useState(false);
  const [cargandoLocal, setCargandoLocal] = useState(false);
  const [estado, setEstado] = useState('');
  const [error, setError] = useState('');

  const ocupado = Boolean(disabled) || generando || cargandoLocal;

  function activarPosicionSiNinguno() {
    if (config.posicion === 'ninguno') {
      onChangeConfig({ ...config, posicion: 'inferior-izquierda' });
    }
  }

  async function solicitarIA(modoRefinar: boolean) {
    const texto = (modoRefinar ? ajusteRefinado : descripcion).trim();
    if (texto.length < 3) {
      setError(
        modoRefinar
          ? 'Escribe un ajuste de al menos 3 caracteres para refinar el detalle.'
          : 'Describe el detalle con al menos 3 caracteres antes de generarlo.',
      );
      setEstado('');
      return;
    }
    if (modoRefinar && !ultimoDetalleIA) return;

    setGenerando(true);
    setError('');
    setEstado(
      modoRefinar
        ? 'Refinando el detalle generado con Gemini 3…'
        : `Generando detalle ilustrado con ${calidad === 'pro' ? 'Nano Banana Pro' : 'Nano Banana 2'} (${proporcion}, ${resolucion})…`,
    );
    try {
      const carga: Record<string, unknown> = {
        descripcion: texto,
        tema,
        estilo,
        calidad,
        proporcion,
        resolucion,
      };
      if (modoRefinar && ultimoDetalleIA) {
        carga.refinar = ultimoDetalleIA;
      }

      const respuesta = await fetch('/api/ia/detalle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(carga),
      });
      const datos = (await respuesta.json().catch(() => null)) as {
        imagenBase64?: string;
        mimeType?: string;
        modelo?: string;
        error?: string;
      } | null;

      if (!respuesta.ok || !datos?.imagenBase64) {
        setError(datos?.error || `No se ha podido generar el detalle (HTTP ${respuesta.status}).`);
        setEstado('');
        return;
      }

      const mimeType = datos.mimeType || 'image/png';
      const archivo = decodificarBase64AFile(datos.imagenBase64, mimeType, 'detalle-ia.png');
      const nuevaImagen = await abrirFoto(archivo);
      onImagen(nuevaImagen);
      setUltimoDetalleIA({ imagenBase64: datos.imagenBase64, mimeType });
      if (modoRefinar) setAjusteRefinado('');
      activarPosicionSiNinguno();
      setEstado(
        modoRefinar
          ? 'Detalle refinado con IA y cargado en este navegador. Ajusta posición, tamaño o fundido.'
          : 'Detalle generado con IA y cargado solo en este navegador. Ajusta posición, tamaño o fundido.',
      );
    } catch (err) {
      if (cargaCancelada(err)) return;
      setError(err instanceof Error && err.message ? err.message : 'No se ha podido completar la generación con IA.');
      setEstado('');
    } finally {
      setGenerando(false);
    }
  }

  async function cargarDetalleLocal(archivo: File) {
    setCargandoLocal(true);
    setError('');
    setEstado('Abriendo detalle local…');
    try {
      const nuevaImagen = await abrirFoto(archivo);
      onImagen(nuevaImagen);
      setUltimoDetalleIA(null);
      activarPosicionSiNinguno();
      setEstado(`Detalle local cargado (${archivo.name}) solo en este navegador.`);
    } catch (err) {
      if (cargaCancelada(err)) return;
      setError(imageError(err));
      setEstado('');
    } finally {
      setCargandoLocal(false);
    }
  }

  function quitarDetalle() {
    onImagen(null);
    setUltimoDetalleIA(null);
    setAjusteRefinado('');
    onChangeConfig({ ...config, posicion: 'ninguno' });
    setError('');
    setEstado('Detalle ilustrado retirado.');
  }

  return (
    <SeccionEditor seccion="DetalleIlustradoControl-1" resumen={config.posicion === 'ninguno' ? 'No mostrar' : POSICIONES.find(p => p.valor === config.posicion)?.etiqueta ?? 'Detalle local'} titulo={<>Detalle ilustrado (IA Gemini 3 o local)</>} className={styles.fieldset} disabled={ocupado}>
      <p className={styles.help}>
        Genera un motivo acorde al tema actual con Gemini 3 (Nano Banana 2 / Pro) o elige una imagen local. Tus fotografías nunca salen del navegador.
      </p>
      <Etiqueta className={styles.field}>
        Describe el detalle
        <input
          type="text"
          aria-label="Describe el detalle"
          maxLength={300}
          placeholder="Ej.: cuatro velas de Adviento encendidas con piñas y ramas"
          value={descripcion}
          onChange={evento => setDescripcion(evento.target.value)}
        />
      </Etiqueta>
      <Etiqueta className={styles.field}>
        Estilo del detalle
        <select
          aria-label="Estilo del detalle"
          value={estilo}
          onChange={evento => setEstilo(evento.target.value as EstiloDetalleIA)}
        >
          {ESTILOS.map(opcion => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
      </Etiqueta>
      <Etiqueta className={styles.field}>
        Modelo Gemini 3
        <select
          aria-label="Modelo Gemini 3"
          value={calidad}
          onChange={evento => setCalidad(evento.target.value as CalidadDetalleIA)}
        >
          {CALIDADES.map(opcion => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
      </Etiqueta>
      <Etiqueta className={styles.field}>
        Proporción del detalle
        <select
          aria-label="Proporción del detalle"
          value={proporcion}
          onChange={evento => setProporcion(evento.target.value as ProporcionDetalleIA)}
        >
          {PROPORCIONES.map(opcion => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
      </Etiqueta>
      <Etiqueta className={styles.field}>
        Resolución de generación
        <select
          aria-label="Resolución de generación"
          value={resolucion}
          onChange={evento => setResolucion(evento.target.value as ResolucionDetalleIA)}
        >
          {RESOLUCIONES.map(opcion => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
      </Etiqueta>
      <div className={styles.buttonRow}>
        <button
          type="button"
          className={styles.secondary}
          disabled={ocupado}
          onClick={() => void solicitarIA(false)}
        >
          {generando ? 'Generando detalle…' : 'Generar detalle con IA (Nano Banana)'}
        </button>
      </div>
      {imagen && ultimoDetalleIA && (
        <>
          <Etiqueta className={styles.field}>
            Refinar detalle generado
            <input
              type="text"
              aria-label="Refinar detalle generado"
              maxLength={300}
              placeholder="Ej.: haz las velas más cálidas y quita las piñas"
              value={ajusteRefinado}
              onChange={evento => setAjusteRefinado(evento.target.value)}
            />
          </Etiqueta>
          <div className={styles.buttonRow}>
            <button
              type="button"
              className={styles.secondary}
              disabled={ocupado}
              onClick={() => void solicitarIA(true)}
            >
              {generando ? 'Refinando detalle…' : 'Aplicar retoque con IA'}
            </button>
          </div>
        </>
      )}
      <CampoImagen
        rotulo="O subir detalle desde este dispositivo"
        abrir={archivo => void cargarDetalleLocal(archivo)}
        disabled={ocupado}
      />
      <Etiqueta className={styles.field}>
        Posición del detalle
        <select
          aria-label="Posición del detalle"
          value={config.posicion}
          disabled={!imagen}
          onChange={evento => onChangeConfig({ ...config, posicion: evento.target.value as PosicionDetalle })}
        >
          {POSICIONES.map(opcion => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
      </Etiqueta>
      <Etiqueta className={styles.field}>
        Tamaño del detalle
        <select
          aria-label="Tamaño del detalle"
          value={config.tamano}
          disabled={!imagen}
          onChange={evento => onChangeConfig({ ...config, tamano: evento.target.value as TamanoDetalle })}
        >
          {TAMANOS.map(opcion => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
      </Etiqueta>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={config.fundir}
          disabled={!imagen}
          onChange={evento => onChangeConfig({ ...config, fundir: evento.target.checked })}
        />
        Fundir bordes con el fondo
      </label>
      <div className={styles.buttonRow}>
        <button
          type="button"
          className={styles.secondary}
          disabled={!imagen || ocupado}
          onClick={quitarDetalle}
        >
          Quitar detalle
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.notice}>
          {error}
        </p>
      )}
      {estado && (
        <p role="status" className={styles.help}>
          {estado}
        </p>
      )}
    </SeccionEditor>
  );
}
