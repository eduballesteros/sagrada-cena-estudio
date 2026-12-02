import { useEffect, useRef } from 'react';
import { readPalette, renderComposition, type Assets, type Composition, type Fonts } from './render';
import styles from './SocialStudio.module.css';

export default function ModelThumbnail({ composition, base }: { composition: Composition; base: { assets: Assets; fonts: Fonts } | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clave = JSON.stringify(composition);
  useEffect(() => {
    if (!canvas.current || !base) return;
    renderComposition(canvas.current, JSON.parse(clave) as Composition, base.assets, readPalette(canvas.current), base.fonts);
  }, [clave, base]);
  return <canvas ref={canvas} className={styles.thumbnail} width={1080} height={1350} aria-hidden="true" />;
}
