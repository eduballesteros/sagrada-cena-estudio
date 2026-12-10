import { NextResponse } from 'next/server';
import { comprobarSesionIA, protegerIA } from '@/lib/ia-guard';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MODELOS_GEMINI_3 = {
  rapido: 'gemini-3.1-flash-image-preview',
  pro: 'gemini-3-pro-image-preview',
} as const;

const CLAVES_PERMITIDAS = new Set(['descripcion', 'tema', 'estilo', 'calidad', 'proporcion', 'resolucion', 'refinar']);
const TEMAS_PERMITIDOS = new Set(['oscuro', 'claro']);
const ESTILOS_PERMITIDOS = new Set(['editorial', 'grabado', 'fotografico']);
const CALIDADES_PERMITIDAS = new Set(['rapido', 'pro']);
const PROPORCIONES_PERMITIDAS = new Set(['1:1', '4:3', '3:4', '16:9', '9:16']);
const RESOLUCIONES_PERMITIDAS = new Set(['1K', '2K', '4K']);
const MIMES_REFINADO = new Set(['image/png', 'image/jpeg', 'image/webp']);
const PATRON_IMAGEN_EMBEBIDA = /(?:blob:|data:image\/)/i;
const MAX_BASE64_REFINADO = 10 * 1024 * 1024;

type TemaDetalle = 'oscuro' | 'claro';
type EstiloDetalle = 'editorial' | 'grabado' | 'fotografico';
type CalidadDetalle = keyof typeof MODELOS_GEMINI_3;
type ProporcionDetalle = '1:1' | '4:3' | '3:4' | '16:9' | '9:16';
type ResolucionDetalle = '1K' | '2K' | '4K';

function obtenerModeloPorDefecto(): string {
  return process.env.GEMINI_IMAGE_MODEL?.trim() || MODELOS_GEMINI_3.rapido;
}

function resolverModelo(calidad?: CalidadDetalle): string {
  if (calidad) return MODELOS_GEMINI_3[calidad];
  return obtenerModeloPorDefecto();
}

function construirPrompt(descripcion: string, tema: TemaDetalle, estilo: EstiloDetalle, esRefinado: boolean): string {
  const fondo = tema === 'oscuro'
    ? 'fondo liso completamente uniforme en burdeos profundo #3A0B18'
    : 'fondo liso completamente uniforme en papel marfil claro #F7F4EE';

  const estiloTexto: Record<EstiloDetalle, string> = {
    editorial: 'Ilustración editorial clásica, sobria y elegante, con trazos delicados y acabado pictórico fino.',
    grabado: 'Grabado clásico a plumilla o calcografía sobria, con líneas finas y sombreado delicado.',
    fotografico: 'Fotografía de bodegón sobria y nítida, con iluminación cálida direccional y estética editorial clásica.',
  };

  if (esRefinado) {
    return [
      'Dirección de arte institucional para la Hermandad de la Sagrada Cena de Sevilla.',
      `Edita el detalle ilustrado adjunto aplicando únicamente este ajuste: ${descripcion}.`,
      `Conserva el motivo centrado con amplio margen limpio sobre un ${fondo}, sin recuadros ni bordes duros.`,
      estiloTexto[estilo],
      'Mantén la iluminación cálida y sobria armonizada con burdeos (#3A0B18, #800020), oro antiguo (#C5A059) y marfil (#F7F4EE).',
      'Prohibición estricta: sin texto, sin letras, sin números, sin firmas, sin marcas de agua y sin escudos ni heráldica inventados.',
    ].join(' ');
  }

  return [
    'Dirección de arte institucional para la Hermandad de la Sagrada Cena de Sevilla.',
    `Motivo único centrado con amplio margen limpio alrededor: ${descripcion}.`,
    `Debe aparecer aislado sobre un ${fondo}, sin recuadros, sin marcos ni bordes duros.`,
    estiloTexto[estilo],
    'Iluminación cálida, solemne y contenida, armonizada con la paleta burdeos (#3A0B18, #800020), oro antiguo (#C5A059) y marfil (#F7F4EE).',
    'Prohibición estricta: sin texto, sin letras, sin números, sin firmas, sin marcas de agua y sin escudos ni heráldica inventados.',
  ].join(' ');
}

export async function GET(request: Request) {
  const rechazo = comprobarSesionIA(request);
  if (rechazo) return rechazo;
  return NextResponse.json({
    disponible: Boolean(process.env.GEMINI_API_KEY?.trim()),
    modelo: obtenerModeloPorDefecto(),
    modelos: MODELOS_GEMINI_3,
  });
}

export async function POST(request: Request) {
  const rechazo = protegerIA(request, 'detalle');
  if (rechazo) return rechazo;
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Falta configurar GEMINI_API_KEY en .env.local para generar detalles con IA.' },
      { status: 503 },
    );
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'El cuerpo de la solicitud no es un JSON válido.' },
      { status: 400 },
    );
  }

  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    return NextResponse.json(
      { error: 'La solicitud debe ser un objeto JSON con descripcion, tema y estilo.' },
      { status: 400 },
    );
  }

  const registro = cuerpo as Record<string, unknown>;
  for (const clave of Object.keys(registro)) {
    if (!CLAVES_PERMITIDAS.has(clave)) {
      return NextResponse.json(
        { error: `Campo no admitido en la solicitud: «${clave}».` },
        { status: 400 },
      );
    }
    const valor = registro[clave];
    if (typeof valor === 'string' && PATRON_IMAGEN_EMBEBIDA.test(valor)) {
      return NextResponse.json(
        { error: 'No se admiten imágenes embebidas ni direcciones locales en la solicitud.' },
        { status: 400 },
      );
    }
  }

  if (typeof registro.descripcion !== 'string') {
    return NextResponse.json(
      { error: 'El campo «descripcion» es obligatorio y debe ser texto.' },
      { status: 400 },
    );
  }
  const descripcion = registro.descripcion.trim();
  if (descripcion.length < 3 || descripcion.length > 300) {
    return NextResponse.json(
      { error: 'La descripción debe tener entre 3 y 300 caracteres.' },
      { status: 400 },
    );
  }

  if (typeof registro.tema !== 'string' || !TEMAS_PERMITIDOS.has(registro.tema)) {
    return NextResponse.json(
      { error: 'El tema debe ser «oscuro» o «claro».' },
      { status: 400 },
    );
  }
  const tema = registro.tema as TemaDetalle;

  const estiloCrudo = registro.estilo === undefined ? 'editorial' : registro.estilo;
  if (typeof estiloCrudo !== 'string' || !ESTILOS_PERMITIDOS.has(estiloCrudo)) {
    return NextResponse.json(
      { error: 'El estilo debe ser «editorial», «grabado» o «fotografico».' },
      { status: 400 },
    );
  }
  const estilo = estiloCrudo as EstiloDetalle;

  let calidad: CalidadDetalle | undefined;
  if (registro.calidad !== undefined) {
    if (typeof registro.calidad !== 'string' || !CALIDADES_PERMITIDAS.has(registro.calidad)) {
      return NextResponse.json(
        { error: 'La calidad debe ser «rapido» o «pro».' },
        { status: 400 },
      );
    }
    calidad = registro.calidad as CalidadDetalle;
  }

  const proporcionCruda = registro.proporcion === undefined ? '1:1' : registro.proporcion;
  if (typeof proporcionCruda !== 'string' || !PROPORCIONES_PERMITIDAS.has(proporcionCruda)) {
    return NextResponse.json(
      { error: 'La proporción debe ser 1:1, 4:3, 3:4, 16:9 o 9:16.' },
      { status: 400 },
    );
  }
  const proporcion = proporcionCruda as ProporcionDetalle;

  const resolucionCruda = registro.resolucion === undefined ? '1K' : registro.resolucion;
  if (typeof resolucionCruda !== 'string' || !RESOLUCIONES_PERMITIDAS.has(resolucionCruda)) {
    return NextResponse.json(
      { error: 'La resolución debe ser 1K, 2K o 4K.' },
      { status: 400 },
    );
  }
  const resolucion = resolucionCruda as ResolucionDetalle;

  let refinar: { imagenBase64: string; mimeType: string } | null = null;
  if (registro.refinar !== undefined) {
    if (!registro.refinar || typeof registro.refinar !== 'object' || Array.isArray(registro.refinar)) {
      return NextResponse.json(
        { error: 'El campo «refinar» debe contener imagenBase64 y mimeType.' },
        { status: 400 },
      );
    }
    const r = registro.refinar as Record<string, unknown>;
    if (
      typeof r.imagenBase64 !== 'string' ||
      r.imagenBase64.length < 32 ||
      r.imagenBase64.length > MAX_BASE64_REFINADO ||
      PATRON_IMAGEN_EMBEBIDA.test(r.imagenBase64) ||
      typeof r.mimeType !== 'string' ||
      !MIMES_REFINADO.has(r.mimeType)
    ) {
      return NextResponse.json(
        { error: 'La imagen base para refinar no es válida o supera el tamaño permitido.' },
        { status: 400 },
      );
    }
    refinar = { imagenBase64: r.imagenBase64, mimeType: r.mimeType };
  }

  const modelo = resolverModelo(calidad);
  const prompt = construirPrompt(descripcion, tema, estilo, Boolean(refinar));
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`;

  const partesEntrada = refinar
    ? [
        { inlineData: { mimeType: refinar.mimeType, data: refinar.imagenBase64 } },
        { text: prompt },
      ]
    : [{ text: prompt }];

  let respuesta: Response;
  try {
    respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: partesEntrada }],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: proporcion,
            imageSize: resolucion,
          },
        },
      }),
      signal: AbortSignal.timeout(60000),
    });
  } catch (error) {
    if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      return NextResponse.json(
        { error: 'La generación con IA ha agotado el tiempo de espera (60 s). Inténtalo de nuevo.' },
        { status: 504 },
      );
    }
    return NextResponse.json(
      { error: 'No se ha podido conectar con el servicio de generación de imágenes de Gemini.' },
      { status: 502 },
    );
  }

  if (!respuesta.ok) {
    return NextResponse.json(
      { error: `El servicio de Gemini ha devuelto un error HTTP ${respuesta.status}. Comprueba la clave, el modelo y la cuota configurada.` },
      { status: 502 },
    );
  }

  type ParteGemini = {
    inlineData?: { data?: string; mimeType?: string };
    inline_data?: { data?: string; mime_type?: string };
  };
  type RespuestaGemini = {
    candidates?: Array<{
      content?: { parts?: ParteGemini[] };
    }>;
  };

  let datos: RespuestaGemini;
  try {
    datos = (await respuesta.json()) as RespuestaGemini;
  } catch {
    return NextResponse.json(
      { error: 'La respuesta del servicio de Gemini no tiene un formato válido.' },
      { status: 502 },
    );
  }

  const partes = datos.candidates?.[0]?.content?.parts ?? [];
  const parteImagen = partes.find(p => p.inlineData?.data || p.inline_data?.data);
  const imagenBase64 = parteImagen?.inlineData?.data ?? parteImagen?.inline_data?.data;
  const mimeType = parteImagen?.inlineData?.mimeType ?? parteImagen?.inline_data?.mime_type ?? 'image/png';

  if (!imagenBase64) {
    return NextResponse.json(
      { error: 'El modelo de IA no ha devuelto ninguna imagen. Prueba a describir el detalle de otra forma.' },
      { status: 502 },
    );
  }

  return NextResponse.json({
    imagenBase64,
    mimeType,
    modelo,
    proporcion,
    resolucion,
  });
}
