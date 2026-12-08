// El estado obligatorio/opcional forma parte del nombre accesible desde M01.
// Se delimita el nombre completo para no confundir fecha y fecha en texto.
export const nombreCampo = nombre => new RegExp('^' + RegExp.escape(nombre) + '(?: \\((?:obligatorio|opcional)\\))?$');
