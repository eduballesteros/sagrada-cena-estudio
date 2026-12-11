import Etiqueta from './Etiqueta';
import type { PosicionEmblemaParroquial } from './emblema-parroquial';
import styles from './SocialStudio.module.css';

const OPCIONES: readonly { valor: PosicionEmblemaParroquial; etiqueta: string }[] = [
  { valor: 'ninguno', etiqueta: 'No mostrar' },
  { valor: 'superior-derecha', etiqueta: 'Arriba a la derecha' },
  { valor: 'superior-izquierda', etiqueta: 'Arriba a la izquierda' },
  { valor: 'pie', etiqueta: 'En el pie' },
];

export function SelectorEmblemaParroquial({
  valor,
  onChange,
  disabled,
  youtube = false,
}: {
  valor: PosicionEmblemaParroquial;
  onChange: (valor: PosicionEmblemaParroquial) => void;
  disabled?: boolean;
  youtube?: boolean;
}) {
  return (
    <Etiqueta className={styles.field}>
      Emblema parroquial
      <select
        aria-label="Emblema parroquial"
        value={youtube && valor !== 'ninguno' ? 'pie' : valor}
        disabled={disabled}
        onChange={evento => onChange(evento.target.value as PosicionEmblemaParroquial)}
      >
        {(youtube ? [OPCIONES[0], { valor: 'pie' as const, etiqueta: 'En la firma de YouTube' }] : OPCIONES).map(opcion => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
    </Etiqueta>
  );
}
