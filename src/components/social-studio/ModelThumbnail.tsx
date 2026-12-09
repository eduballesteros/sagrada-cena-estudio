import { useEffect, useRef } from 'react';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts } from './render';
import styles from './SocialStudio.module.css';

export default function ModelThumbnail({ composition, base }: { composition: Composition; base: { assets: Assets; fonts: Fonts } | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clave = JSON.stringify(composition);
  useEffect(() => {
    if (!canvas.current || !base) return;
    const pieza = JSON.parse(clave) as Composition;
    if (pieza.cronica) {
      renderComposition(canvas.current, pieza, { ...base.assets, photo: base.assets.texture }, readPalette(canvas.current), base.fonts);
      return;
    }
    if (pieza.carruselEditorial) {
      let vigente = true;
      const foto = new Image(); foto.src = '/images/titulares/encarnacion/imagen-2026.webp';
      void foto.decode().then(() => {
        if (vigente && canvas.current) renderComposition(canvas.current, pieza, { ...base.assets, photo: foto }, readPalette(canvas.current), base.fonts);
      }).catch(() => {
        if (vigente && canvas.current) renderComposition(canvas.current, pieza, { ...base.assets, photo: base.assets.texture }, readPalette(canvas.current), base.fonts);
      });
      return () => { vigente = false; };
    }
    if (pieza.campana && pieza.fondoLiso === false) {
      let vigente = true;
      const damasco = new Image(); damasco.src = '/images/fondos/damasco-burdeos.webp';
      void damasco.decode().then(() => {
        if (vigente && canvas.current) renderComposition(canvas.current, pieza, { ...base.assets, texture: damasco }, readPalette(canvas.current), base.fonts);
      }).catch(() => {
        if (vigente && canvas.current) renderComposition(canvas.current, pieza, base.assets, readPalette(canvas.current), base.fonts);
      });
      return () => { vigente = false; };
    }
    if (pieza.evento) {
      renderComposition(canvas.current, pieza, { ...base.assets, photo: base.assets.texture, filigrana: base.assets.crest }, readPalette(canvas.current), base.fonts);
      return;
    }
    if (!pieza.cultoTitular && !pieza.agendaCulto) {
      renderComposition(canvas.current, pieza, base.assets, readPalette(canvas.current), base.fonts);
      return;
    }
    // La miniatura identifica el Titular de la fotografía de archivo que utiliza.
    if (!pieza.agendaCulto) pieza.text = { ...pieza.text, title: 'Nuestra Señora de la Encarnación' };
    let vigente = true;
    const foto = new Image(); foto.src = '/images/titulares/encarnacion/imagen-2026.webp';
    void foto.decode().then(() => {
      if (vigente && canvas.current) renderComposition(canvas.current, pieza, { ...base.assets, photo: foto }, readPalette(canvas.current), base.fonts);
    }).catch(() => {
      if (vigente && canvas.current) renderComposition(canvas.current, pieza, base.assets, readPalette(canvas.current), base.fonts);
    });
    return () => { vigente = false; };
  }, [clave, base]);
  return <canvas ref={canvas} className={styles.thumbnail} width={1080} height={1350} aria-hidden="true" />;
}
