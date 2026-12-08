import { Children, cloneElement, isValidElement, useId, type ReactNode, type ReactElement, type LabelHTMLAttributes } from 'react';
import { ayudaCampo } from './contenido';
import styles from './SocialStudio.module.css';

/** Estado visible y descripción programática, separados del valor exportable. */
export default function Etiqueta({ children, obligatorio = false, ...props }: LabelHTMLAttributes<HTMLLabelElement> & { obligatorio?: boolean; children: ReactNode }) {
  const ayuda = useId();
  const controles = Children.toArray(children).filter(isValidElement) as ReactElement<Record<string, unknown>>[];
  const principal = controles.find(hijo => ['input', 'textarea', 'select'].includes(String(hijo.type)));
  const tipo = principal?.props.type;
  const texto = principal?.type === 'textarea' || principal?.type === 'input' && (!tipo || tipo === 'text' || tipo === 'date');
  const campo = String(principal?.props.id ?? (tipo === 'date' ? 'fecha' : ''));
  const nombre = Children.toArray(children).filter(hijo => typeof hijo === 'string' || typeof hijo === 'number').join('').trim();
  const contenido = Children.map(children, hijo => {
    if (!isValidElement(hijo) || !['input', 'textarea', 'select'].includes(String(hijo.type))) return hijo;
    const control = hijo as ReactElement<Record<string, unknown>>;
    return cloneElement(control, {
      required: obligatorio || undefined,
      'aria-required': obligatorio || undefined,
      'aria-describedby': [control.props['aria-describedby'], texto ? ayuda : ''].filter(Boolean).join(' ') || undefined,
      'aria-label': (control.props['aria-label'] ?? nombre) + (obligatorio ? ' (obligatorio)' : ' (opcional)'),
    });
  });
  return <label {...props}>{contenido}<span className={styles.help}>{obligatorio ? 'Obligatorio' : 'Opcional'}</span>{texto && <span id={ayuda} className={styles.help}>Ayuda: {ayudaCampo(campo, obligatorio)}</span>}</label>;
}
