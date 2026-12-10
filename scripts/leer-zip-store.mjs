import assert from 'node:assert/strict';

/** Lee las entradas locales de los ZIP STORE generados por el estudio, sin dependencias. */
export function leerZIPStore(bytes) {
  const entradas = [];
  let posicion = 0;
  while (bytes.readUInt32LE(posicion) === 0x04034b50) {
    assert.equal(bytes.readUInt16LE(posicion + 8), 0, 'El ZIP debe usar STORE');
    const tamano = bytes.readUInt32LE(posicion + 18);
    const longitudNombre = bytes.readUInt16LE(posicion + 26);
    const longitudExtra = bytes.readUInt16LE(posicion + 28);
    const inicio = posicion + 30 + longitudNombre + longitudExtra;
    entradas.push({ nombre: bytes.subarray(posicion + 30, posicion + 30 + longitudNombre).toString('utf8'), bytes: bytes.subarray(inicio, inicio + tamano) });
    posicion = inicio + tamano;
  }
  assert.equal(bytes.readUInt32LE(posicion), 0x02014b50, 'El ZIP debe tener directorio central');
  return entradas;
}
