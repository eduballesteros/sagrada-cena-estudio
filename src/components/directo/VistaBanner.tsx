import { useLayoutEffect, useRef } from 'react';
import type { MensajeBanner } from './protocolo';
import styles from './directo.module.css';

export default function Banner({ item, saliente = false }: { item: MensajeBanner; saliente?: boolean }) {
  const titulo = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let activo = true;
    const ajustar = () => {
      if (!activo || !cuerpo.current) return;
      if (titulo.current) {
        titulo.current.style.fontSize = '46px';
        for (let tamano = 46; titulo.current.scrollWidth > titulo.current.clientWidth && tamano > 1; tamano--) titulo.current.style.fontSize = `${tamano - 1}px`;
      }
      const elemento = cuerpo.current;
      const disponible = elemento.parentElement!.clientHeight - (titulo.current?.offsetHeight ?? 0) - (titulo.current ? 16 : 0);
      // Se mide la fuente real y el ancho disponible; como máximo cuatro renglones completos.
      for (let tamano = 46; tamano >= 1; tamano--) {
        elemento.style.fontSize = `${tamano}px`;
        if (elemento.scrollWidth <= elemento.clientWidth && elemento.scrollHeight <= Math.min(disponible, Math.ceil(tamano * 1.2 * 4))) break;
      }
    };
    ajustar(); void document.fonts.ready.then(ajustar);
    const observador = new ResizeObserver(ajustar); if (cuerpo.current?.parentElement) observador.observe(cuerpo.current.parentElement);
    return () => { activo = false; observador.disconnect(); };
  }, [item]);
  return <div className={styles.mensajeBanner} data-saliente={saliente} aria-hidden={saliente}>
    {item.title && <div ref={titulo} className={styles.tituloBanner}>{item.title}</div>}
    <div ref={cuerpo} className={styles.cuerpoBanner}>{item.text.replace(/\s+/g, ' ').trim()}</div>
  </div>;
}
