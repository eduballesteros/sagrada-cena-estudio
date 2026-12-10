# Acceso y límites del Estudio

Sin `ESTUDIO_PASSWORD` (o con un valor compuesto solo por espacios), el Estudio
se abre directamente. Para restringirlo, configurar una contraseña larga y aleatoria
en el entorno del servidor. Nunca se envía al navegador como configuración pública.

El acceso se realiza en `/acceso`. La cookie firmada con HMAC-SHA256 dura doce horas,
es HttpOnly, SameSite=Lax y Path=/; en producción exige HTTPS mediante Secure.
Cambiar la contraseña invalida las sesiones existentes. `DELETE /api/acceso` elimina
la cookie del navegador; no revoca copias de una cookie ya emitida antes de caducar.
Cinco intentos fallidos desde una IP bloquean el acceso durante una ventana deslizante
de quince minutos. La comparación de contraseñas usa resúmenes de tamaño fijo y
`timingSafeEqual`.

Los POST de IA y de acceso rechazan Origin externos o malformados comparándolos con
Host. Los clientes sin Origin siguen admitidos. Los endpoints de IA comprueban también
la sesión, además del control de `src/proxy.ts`.

`IA_DETALLE_MAX_POR_HORA` y `IA_TEXTO_MAX_POR_HORA` aceptan enteros positivos; los valores
inválidos usan 20 y 60 respectivamente. Se cuentan todas las solicitudes POST admitidas
por sesión y origen, antes de validar el cuerpo o llamar a Gemini. El exceso devuelve
429 y Retry-After en segundos. La ventana es deslizante de una hora y se limpian las
entradas caducadas cada minuto.

Los contadores están en memoria por proceso: se reinician al reiniciar el servidor
y cada réplica tiene los suyos. El frontal de producción debe sobrescribir las
cabeceras x-forwarded-for y x-real-ip con la IP del cliente; no debe aceptar valores
arbitrarios enviados por el cliente. Se usa la primera IP de x-forwarded-for, después
x-real-ip y, si no hay una dirección válida, el grupo local. Si se necesitan cuotas
compartidas entre réplicas, será necesario un almacén común.

Las cabeceras de seguridad y robots.txt desaconsejan toda indexación. Las fotografías,
la exportación local y el motor de las piezas no se modifican.
