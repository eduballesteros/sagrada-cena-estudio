'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../estado.module.css';

export default function Acceso() {
  const router = useRouter();
  const [mensaje, setMensaje] = useState('');
  const [pendiente, setPendiente] = useState(false);

  async function acceder(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const password = new FormData(formulario).get('password');
    setPendiente(true);
    setMensaje('');
    try {
      const respuesta = await fetch('/api/acceso', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (respuesta.ok) { router.replace('/'); router.refresh(); return; }
      const datos = await respuesta.json();
      setMensaje(datos.error || 'No se ha podido iniciar la sesión.');
      formulario.reset();
    } catch { setMensaje('No se ha podido conectar. Inténtalo de nuevo.'); }
    finally { setPendiente(false); }
  }

  return <main className={styles.pagina}><section className={styles.contenido}>
    <p className={styles.firma}>SAGRADA CENA | SEVILLA</p>
    <h1 className={styles.titulo}>Estudio de Redes</h1>
    <p>Herramienta interna de comunicación de la Hermandad de la Sagrada Cena de Sevilla.</p>
    <p>Introduce la contraseña del equipo para acceder.</p>
    <form className={styles.formulario} onSubmit={acceder}>
      <label>Contraseña del equipo<input name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
      <button type="submit" disabled={pendiente}>{pendiente ? 'Accediendo…' : 'Acceder al Estudio'}</button>
      <p className={styles.mensaje} role="status" aria-live="polite">{mensaje}</p>
    </form>
  </section></main>;
}
