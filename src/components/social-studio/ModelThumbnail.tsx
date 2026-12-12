import { useEffect, useRef } from 'react';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts } from './render';
import styles from './SocialStudio.module.css';
import { esPlantillaVisual } from './model';
import { liberarLienzo } from './lienzos';

let temporal: HTMLCanvasElement | undefined;
/** Todos los modelos comparten el raster grande; cada tarjeta conserva solo 360 px de ancho. */
function dibujarMiniatura(destino: HTMLCanvasElement, pieza: Composition, assets: Assets, paleta: ReturnType<typeof readPalette>, fonts: Fonts) {
  temporal ??= document.createElement('canvas');
  try {
    renderComposition(temporal, pieza, assets, paleta, fonts);
    destino.width = 360; destino.height = Math.round(temporal.height * 360 / temporal.width);
    const ctx = destino.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(temporal, 0, 0, destino.width, destino.height);
  } finally { liberarLienzo(temporal); }
}

export default function ModelThumbnail({ composition, base }: { composition: Composition; base: { assets: Assets; fonts: Fonts } | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clave = JSON.stringify(composition);
  useEffect(() => {
    if (!canvas.current || !base) return;
    const pieza = JSON.parse(clave) as Composition;
    if (esPlantillaVisual(pieza.template)) {
      dibujarMiniatura(canvas.current, pieza, { ...base.assets, photo: base.assets.texture, fotosVisuales: [base.assets.texture, base.assets.texture] }, readPalette(canvas.current), base.fonts);
      return;
    }
    if (pieza.cronica || pieza.actoCultural) {
      dibujarMiniatura(canvas.current, pieza, { ...base.assets, photo: base.assets.texture }, readPalette(canvas.current), base.fonts);
      return;
    }
    if (pieza.carruselEditorial) {
      let vigente = true;
      const foto = new Image(); foto.src = '/images/titulares/encarnacion/imagen-2026.webp';
      void foto.decode().then(() => {
        if (vigente && canvas.current) dibujarMiniatura(canvas.current, pieza, { ...base.assets, photo: foto }, readPalette(canvas.current), base.fonts);
      }).catch(() => {
        if (vigente && canvas.current) dibujarMiniatura(canvas.current, pieza, { ...base.assets, photo: base.assets.texture }, readPalette(canvas.current), base.fonts);
      });
      return () => { vigente = false; };
    }
    if (pieza.campana && pieza.fondoLiso === false) {
      let vigente = true;
      const damasco = new Image(); damasco.src = '/images/fondos/damasco-burdeos.webp';
      void damasco.decode().then(() => {
        if (vigente && canvas.current) dibujarMiniatura(canvas.current, pieza, { ...base.assets, texture: damasco }, readPalette(canvas.current), base.fonts);
      }).catch(() => {
        if (vigente && canvas.current) dibujarMiniatura(canvas.current, pieza, base.assets, readPalette(canvas.current), base.fonts);
      });
      return () => { vigente = false; };
    }
    if (pieza.evento) {
      dibujarMiniatura(canvas.current, pieza, { ...base.assets, photo: base.assets.texture, filigrana: base.assets.crest }, readPalette(canvas.current), base.fonts);
      return;
    }
    if (!pieza.cultoTitular && !pieza.agendaCulto) {
      dibujarMiniatura(canvas.current, pieza, base.assets, readPalette(canvas.current), base.fonts);
      return;
    }
    // La miniatura identifica el Titular de la fotografía de archivo que utiliza.
    if (!pieza.agendaCulto) pieza.text = { ...pieza.text, title: 'Nuestra Señora de la Encarnación' };
    let vigente = true;
    const foto = new Image(); foto.src = '/images/titulares/encarnacion/imagen-2026.webp';
    void foto.decode().then(() => {
      if (vigente && canvas.current) dibujarMiniatura(canvas.current, pieza, { ...base.assets, photo: foto }, readPalette(canvas.current), base.fonts);
    }).catch(() => {
      if (vigente && canvas.current) dibujarMiniatura(canvas.current, pieza, base.assets, readPalette(canvas.current), base.fonts);
    });
    return () => { vigente = false; };
  }, [clave, base]);
  return <canvas ref={canvas} className={styles.thumbnail} width={360} height={450} aria-hidden="true" />;
}
