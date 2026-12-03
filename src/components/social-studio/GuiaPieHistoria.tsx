import { geometriaPie, medidasHistoria, type Format } from './model';
import styles from './SocialStudio.module.css';

/** Ayuda HTML de revisión: nunca forma parte del lienzo ni del PNG. */
export function GuiaPieHistoria({ formato, zonaSegura = false }: { formato: Format; zonaSegura?: boolean }) {
  if (formato !== '9-16') return null;
  const { footerLineY, bottom } = geometriaPie(formato);
  return <>
    {zonaSegura && <div aria-hidden="true" className={styles.safeGuide} style={{ left: `${80 / 1080 * 100}%`, right: `${80 / 1080 * 100}%`, top: `${250 / 1920 * 100}%`, bottom: `${(1920 - medidasHistoria.segura.bottom) / 1920 * 100}%` }}><span>ZONA SEGURA</span></div>}
    <div aria-hidden="true" className={styles.footerGuide} style={{ top: `${footerLineY / 1920 * 100}%`, height: `${(bottom - footerLineY) / 1920 * 100}%` }}>
      <span>FIRMA · EXCEPCIÓN ACORDADA</span>
    </div>
  </>;
}
