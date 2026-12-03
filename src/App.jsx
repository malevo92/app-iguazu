import { useState, useEffect, useRef, Fragment } from "react";

const STORAGE_KEY = "app_iguazu_v1";
const ORDEN_PESTANAS = ["inicio", "destinos", "mapas", "colab", "agenda", "guia"];

// ---------- TASAS DE CAMBIO (EDITAR ACÁ) ----------
// Cuántas unidades de cada moneda equivalen a 1 dólar (USD). Actualizalas cuando cambie el valor.
const TASAS_CAMBIO = { USD_ARS: 1570, USD_BRL: 5.39, USD_PYG: 6150 };

const MONEDAS = {
  ARS: { simbolo: "$", nombre: "Pesos argentinos" },
  BRL: { simbolo: "R$", nombre: "Reales" },
  USD: { simbolo: "US$", nombre: "Dólares" },
  PYG: { simbolo: "₲", nombre: "Guaraníes" },
};

// ---------- TEXTOS POR IDIOMA (ES / PT / EN) ----------
const TEXTOS = {
  es: {
    subtitulo: "Armá tu itinerario por Argentina, Brasil y Paraguay.",
    tabs: { destinos: "Destinos", mapas: "Mapas", colab: "Colaboradores", agenda: "Agenda", guia: "Contactos" },
    climaTitulo: "Clima en Iguazú",
    climaHoy: "Hoy",
    climaManana: "Mañana",
    climaCargando: "Cargando pronóstico...",
    climaError: "Sin conexión al pronóstico",
    datosViajero: "Datos del viajero",
    nombre: "Tu nombre",
    origen: "De dónde vengo",
    origenPh: "Ej: Buenos Aires, Córdoba, Brasil...",
    dias: "Días de estadía",
    personas: "Cantidad de personas",
    conChicos: "👶 Con chicos / menores",
    conMayores: "👴 Con adultos mayores / silla de ruedas",
    movilidad: "¿Cuenta con movilidad propia?",
    movNo: "No, necesito traslado / chofer",
    movSi: "Sí, tengo vehículo propio",
    hotel: "Hotel o alojamiento",
    divisa: "Moneda para ver precios de entradas",
    ayudaDivisa: "Valores de boletería solo de referencia.",
    planesTitulo: "¿No sabés por dónde empezar? Cargá un plan sugerido:",
    tipsTitulo: "💡 Tips de Frontera, Pagos y Días de Lluvia",
    tipsFronteraT: "🛂 Cruce de Fronteras (ARG · BRA · PAR)",
    tipsFronteraD: "Llevá siempre DNI físico vigente o Pasaporte original (no sirven fotos ni fotocopias). Menores necesitan autorización si viajan sin ambos padres. En Puente Tancredo Neves conviene cruzar antes de las 08:00 hs o después de las 15:00 hs.",
    tipsPagosT: "💳 Pagos, Pix y Efectivo",
    tipsPagosD: "En Brasil aceptan Pix y tarjetas en casi todos lados. En Argentina y Paraguay conviene llevar efectivo (pesos, reales o dólares billete azul en buen estado) para ferias y boleterías.",
    tipsLluviaT: "☔ Opciones ideales si llueve",
    tipsLluviaD: "Si llueve, podés aprovechar La Aripuca, Minas de Wanda, Represa de Itaipú, AquaFoz, Dreamland o compras en Ciudad del Este.",
    accesibleTitulo: "Turismo Accesible",
    accesibleSub: "Opciones recomendadas para adultos mayores, sillas de ruedas o cochecitos",
    carritoTitulo: "Mi Carrito de Actividades",
    limpiarViaje: "🗑️ Limpiar viaje",
    carritoVacio: "Todavía no agregaste excursiones. Abrí un país, elegí el día y sumá actividades.",
    horasTotales: "Horas totales de paseo",
    reservarBtn: "Confirmar y Reservar por WhatsApp",
  },
  pt: {
    subtitulo: "Monte seu roteiro pela Argentina, Brasil e Paraguai.",
    tabs: { destinos: "Destinos", mapas: "Mapas", colab: "Parceiros", agenda: "Agenda", guia: "Contatos" },
    climaTitulo: "Clima em Iguaçu",
    climaHoy: "Hoje",
    climaManana: "Amanhã",
    climaCargando: "Carregando previsão...",
    climaError: "Sem conexão com a previsão",
    datosViajero: "Dados do viajante",
    nombre: "Seu nome",
    origen: "De onde venho",
    origenPh: "Ex: São Paulo, Curitiba, Argentina...",
    dias: "Dias de estadia",
    personas: "Quantidade de pessoas",
    conChicos: "👶 Com crianças / menores",
    conMayores: "👴 Com idosos / cadeira de rodas",
    movilidad: "Possui transporte próprio?",
    movNo: "Não, preciso de transfer / motorista",
    movSi: "Sim, tenho veículo próprio",
    hotel: "Hotel ou hospedagem",
    divisa: "Moeda para ver preços de ingressos",
    ayudaDivisa: "Valores de bilheteria apenas de referência.",
    planesTitulo: "Não sabe por onde começar? Carregue um roteiro sugerido:",
    tipsTitulo: "💡 Dicas de Fronteira, Pagamentos e Dias de Chuva",
    tipsFronteraT: "🛂 Travessia de Fronteira (ARG · BRA · PAR)",
    tipsFronteraD: "Leve sempre RG original recente ou Passaporte válido (fotos não são aceitas). Menores precisam de autorização se viajarem sem ambos os pais. Na Ponte Tancredo Neves, evite os horários de pico cruzando antes das 08h ou após as 15h.",
    tipsPagosT: "💳 Pagamentos, Pix e Dinheiro",
    tipsPagosD: "No Brasil, Pix e cartões são aceitos em quase todo lugar. Na Argentina e no Paraguai, vale levar dinheiro em espécie para feiras e bilheterias.",
    tipsLluviaT: "☔ Boas opções em dias de chuva",
    tipsLluviaD: "Se chover, aproveite La Aripuca, Minas de Wanda, Usina de Itaipu, AquaFoz, Dreamland ou compras em Ciudad del Este.",
    accesibleTitulo: "Turismo Acessível",
    accesibleSub: "Opções recomendadas para idosos, cadeira de rodas ou carrinho de bebê",
    carritoTitulo: "Meu Roteiro de Atividades",
    limpiarViaje: "🗑️ Limpar roteiro",
    carritoVacio: "Você ainda não adicionou passeios. Abra um país, escolha o dia e adicione atividades.",
    horasTotales: "Horas totais de passeio",
    reservarBtn: "Confirmar e Reservar pelo WhatsApp",
  },
  en: {
    subtitulo: "Build your itinerary across Argentina, Brazil and Paraguay.",
    tabs: { destinos: "Destinations", mapas: "Maps", colab: "Partners", agenda: "Events", guia: "Contacts" },
    climaTitulo: "Iguazú Weather",
    climaHoy: "Today",
    climaManana: "Tomorrow",
    climaCargando: "Loading forecast...",
    climaError: "Forecast unavailable",
    datosViajero: "Traveler details",
    nombre: "Your name",
    origen: "Where I'm from",
    origenPh: "E.g.: Buenos Aires, USA, Brazil...",
    dias: "Stay duration",
    personas: "Number of travelers",
    conChicos: "👶 Traveling with kids",
    conMayores: "👴 Seniors / wheelchair accessible",
    movilidad: "Do you have your own vehicle?",
    movNo: "No, I need transfer / driver",
    movSi: "Yes, I have my own car",
    hotel: "Hotel or lodging",
    divisa: "Currency for ticket reference",
    ayudaDivisa: "Box-office prices are for reference only.",
    planesTitulo: "Not sure where to start? Load a suggested plan:",
    tipsTitulo: "💡 Border, Payment & Rainy Day Tips",
    tipsFronteraT: "🛂 Border Crossing (ARG · BRA · PAR)",
    tipsFronteraD: "Always carry your original valid Passport (photos or copies are not accepted). Cross Tancredo Neves Bridge before 08:00 AM or after 03:00 PM to avoid long queues.",
    tipsPagosT: "💳 Payments & Cash",
    tipsPagosD: "Cards and Pix are widely accepted in Brazil. Carry crisp USD bills or local cash for smaller shops and ticket offices in Argentina and Paraguay.",
    tipsLluviaT: "☔ Great Rainy Day Options",
    tipsLluviaD: "If it rains, enjoy La Aripuca, Wanda Mines, Itaipu Dam, AquaFoz, Dreamland, or shopping in Ciudad del Este.",
    accesibleTitulo: "Accessible Tourism",
    accesibleSub: "Recommended options for seniors, wheelchairs or strollers",
    carritoTitulo: "My Activity Cart",
    limpiarViaje: "🗑️ Clear trip",
    carritoVacio: "No tours added yet. Open a country, pick a day and add activities.",
    horasTotales: "Total tour hours",
    reservarBtn: "Confirm & Book via WhatsApp",
  },
};

// ---------- DATOS DEL GUÍA ----------
const GUIA = {
  nombre: "Alan - Turismo & Traslados Iguazú",
  titulo: "Guía y Coordinación de Excursiones en las Tres Fronteras",
  whatsapp: "5493757577335",
  telefonoVisible: "+54 9 3757 57-7335",
  email: "alan.igr.turismo@gmail.com",
  horarios: "Atención todos los días de 07:00 a 22:00 hs",
};

// ---------- CHOFERES ALIADOS (QR PERSONALIZADO POR MÓVIL) ----------
const CHOFER_STORAGE_KEY = "iguazu_explora_chofer_v1";
const CHOFER_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 días de estadía

const CHOFERES_ALIADOS = {
  "miguel-m01": {
    codigo: "miguel-m01",
    nombre: "Miguel Ángel Redlich",
    movil: "Móvil 01",
    vehiculo: "Nissan Versa",
    patente: "AH904UB",
    whatsapp: "5493757329671",
    modalidad: "A", // "A" = 10% comisión (consulta llega a Alan con etiqueta del chofer) | "B" = abono mensual (va directo al chofer)
  },
};

function obtenerChoferAsignado() {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const paramCodigo = (params.get("chofer") || "").trim().toLowerCase();
    if (paramCodigo && CHOFERES_ALIADOS[paramCodigo]) {
      window.localStorage.setItem(
        CHOFER_STORAGE_KEY,
        JSON.stringify({ codigo: paramCodigo, expira: Date.now() + CHOFER_TTL_MS })
      );
      return CHOFERES_ALIADOS[paramCodigo];
    }
    const guardado = window.localStorage.getItem(CHOFER_STORAGE_KEY);
    if (guardado) {
      const parsed = JSON.parse(guardado);
      if (parsed?.codigo && CHOFERES_ALIADOS[parsed.codigo] && (!parsed.expira || Date.now() < parsed.expira)) {
        return CHOFERES_ALIADOS[parsed.codigo];
      }
      window.localStorage.removeItem(CHOFER_STORAGE_KEY);
    }
  } catch (e) {}
  return null;
}

function armarLinkWhatsAppGuia(textoBase, choferParam) {
  const chofer = choferParam || obtenerChoferAsignado();
  if (chofer && chofer.modalidad === "B") {
    const primerNombreChofer = chofer.nombre.split(" ")[0];
    const textoDirecto = textoBase
      .replace(/¡?Hola Alan!/g, `¡Hola ${primerNombreChofer}!`)
      .replace(GUIA.nombre, chofer.nombre);
    return `https://wa.me/${chofer.whatsapp}?text=${encodeURIComponent(textoDirecto)}`;
  }
  if (chofer && chofer.modalidad === "A") {
    const etiqueta = `\n\n🚕 Chofer asignado: ${chofer.nombre} (${chofer.movil} · ${chofer.vehiculo} · ${chofer.patente}) [QR: ${chofer.codigo}]`;
    return `https://wa.me/${GUIA.whatsapp}?text=${encodeURIComponent(textoBase + etiqueta)}`;
  }
  return `https://wa.me/${GUIA.whatsapp}?text=${encodeURIComponent(textoBase)}`;
}

// ---------- COLABORADORES DIVIDIDOS EN 5 SECCIONES (ESTILO BENTO GRID) ----------
const CATEGORIAS_COLAB = [
  { id: "hoteles", icono: "🏨", titulo: "Hoteles y Hospedajes", preguntaBtn: "🏨 Hospedaje", foto: "/colaboradores/el-ceibo-1.jpg", grande: true },
  { id: "restaurantes", icono: "🍽️", titulo: "Restaurantes", preguntaBtn: "🍽️ Qué cenar", foto: "/fotos/portada.jpg" },
  { id: "guias", icono: "🧭", titulo: "Guías de Confianza", preguntaBtn: "🧭 Guía", foto: "/fotos/cataratas-arg.jpg" },
  { id: "choferes", icono: "🚐", titulo: "Choferes y Traslados", preguntaBtn: "🚐 Chofer", foto: "/fotos/cataratas-br.jpg" },
  { id: "actividades", icono: "🌿", titulo: "Actividades", preguntaBtn: "🌿 Actividades", foto: "/fotos/aventura-kayak.jpg" },
];

const COLABORADORES = [
  {
    id: "el-ceibo",
    tipo: "hoteles",
    destacado: true,
    nombre: "Complejo El Ceibo",
    categoria: "Hotelería y Hospedaje",
    promo: "",
    logo: "/colaboradores/el-ceibo-logo.png",
    logoRespaldo: "/colaboradores/el-ceibo-logo.jpg",
    fotos: [
      "/colaboradores/el-ceibo-1.jpg",
      "/colaboradores/el-ceibo-2.jpg",
      "/colaboradores/el-ceibo-3.jpg",
      "/colaboradores/el-ceibo-4.jpg",
    ],
    descripcion:
      "Un refugio de descanso rodeado de verde, a pocos minutos de las Cataratas. Habitaciones cómodas, pileta para refrescarte después de cada excursión y la tranquilidad de la selva misionera para recargar energías.",
    ubicacion: "Puerto Iguazú, Misiones - Dirección a confirmar",
    mapa: "Complejo El Ceibo, Puerto Iguazú, Misiones, Argentina",
    telefonoVisible: "+54 9 3757 00-0000",
    whatsapp: "5493757000000",
    instagram: "@complejoelceibo",
    servicios: ["Piscina", "Wi-Fi", "Estacionamiento", "Entorno natural"],
  },
  {
    id: "ejemplo-parrilla",
    tipo: "restaurantes",
    destacado: true,
    nombre: "Parrilla La Selva (Ejemplo)",
    categoria: "Gastronomía y Parrilla",
    promo: "10% OFF en efectivo presentando el pase",
    codigo: "IEX-PARRILLA",
    logo: "",
    logoRespaldo: "",
    fotos: ["/fotos/portada.jpg", "/fotos/hito.jpg"],
    descripcion:
      "Ejemplo demostrativo para mostrar cómo luce un restaurante aliado: cortes a las brasas, pescados de río (surubí y dorado) y patio arbolado en el centro de Puerto Iguazú.",
    ubicacion: "Zona Av. Brasil, Puerto Iguazú (Ejemplo)",
    mapa: "Puerto Iguazú, Misiones, Argentina",
    telefonoVisible: "+54 9 3757 00-0000",
    whatsapp: "5493757000000",
    instagram: "@iguazu.explora",
    servicios: ["Parrilla argentina", "Pescados de río", "Opciones sin TACC", "Mesas al aire libre"],
  },
  {
    id: "ejemplo-guia",
    tipo: "guias",
    destacado: false,
    nombre: "Guía Marcos Duarte (Ejemplo)",
    categoria: "Guía Habilitado Triple Frontera",
    promo: "Asesoramiento previo de recorrido sin cargo",
    codigo: "IEX-GUIA01",
    logo: "",
    logoRespaldo: "",
    fotos: ["/fotos/cataratas-arg.jpg", "/fotos/san-ignacio.jpg"],
    descripcion:
      "Ejemplo demostrativo para guías independientes: recorridos privados por Cataratas Argentinas, Brasileñas, Ruinas de San Ignacio y Minas de Wanda en español, portugués o inglés.",
    ubicacion: "Puerto Iguazú y Foz do Iguaçu (Ejemplo)",
    mapa: "Parque Nacional Iguazú, Misiones, Argentina",
    telefonoVisible: "+54 9 3757 00-0000",
    whatsapp: "5493757000000",
    instagram: "@iguazu.explora",
    servicios: ["Guía habilitado APN", "ES / PT / EN", "Cataratas ARG & BRA", "Historia jesuítica"],
  },
  {
    id: "ejemplo-actividad",
    tipo: "actividades",
    destacado: true,
    nombre: "Selva Viva Kayak & Bici (Ejemplo)",
    categoria: "Turismo Activo y Naturaleza",
    promo: "Snack regional de bienvenida con tu pase",
    codigo: "IEX-KAYAK",
    logo: "",
    logoRespaldo: "",
    fotos: ["/fotos/aventura-kayak.jpg", "/fotos/aventura-bici.jpg"],
    descripcion:
      "Ejemplo demostrativo para prestadores de actividades: travesías guiadas en kayak por arroyos misioneros y salidas en bicicleta por senderos de selva con equipamiento completo.",
    ubicacion: "Puerto Iguazú, Misiones (Ejemplo)",
    mapa: "Puerto Iguazú, Misiones, Argentina",
    telefonoVisible: "+54 9 3757 00-0000",
    whatsapp: "5493757000000",
    instagram: "@iguazu.explora",
    servicios: ["Kayak guiado", "Bici en selva", "Equipamiento incluido", "Grupos reducidos"],
  },
  // Sumar acá nuevos guías (tipo: "guias"), choferes (tipo: "choferes"), restaurantes (tipo: "restaurantes") y actividades (tipo: "actividades")
];

// ---------- AGENDA CULTURAL (EVENTOS, FERIAS, MÚSICA, MARATONES) ----------
const CATEGORIAS_AGENDA = [
  { id: "todos", label: "✨ Todos" },
  { id: "ferias", label: "🎪 Ferias" },
  { id: "musica", label: "🎶 Música en vivo" },
  { id: "muestras", label: "🎨 Muestras" },
  { id: "deportes", label: "🏃 Maratones" },
  { id: "eventos", label: "🎭 Eventos" },
];

const FLYER_SUNSET_HITO = "data:image/webp;base64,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";

const FLYER_AUTOS_MERCOSUR = "data:image/webp;base64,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";

const AGENDA_CULTURAL = [
  {
    id: "ev-sunset-hito-2026",
    categoria: "musica",
    titulo: "Sunset de Música Electrónica y Vinilos",
    fecha: "Sábado 5 de diciembre · 17:00 a 00:00 hs",
    fechaFin: "2026-12-05", // Se oculta automáticamente al pasar esta fecha (AAAA-MM-DD)
    lugar: "Playón de acceso al Anfiteatro, Hito Tres Fronteras",
    mapa: "Hito Tres Fronteras, Puerto Iguazú, Misiones, Argentina",
    entrada: "Entrada libre y gratuita",
    foto: FLYER_SUNSET_HITO,
    organiza: "Andrésbeat & Pitu Leiva (con apoyo Municipal)",
    descripcion: "Atardecer frente a la confluencia de los ríos Iguazú y Paraná con sets de música electrónica en discos de vinilo y cerveza artesanal al aire libre.",
  },
  {
    id: "ev-barrageiro-2026",
    categoria: "eventos",
    titulo: "2° Aniversario del Mercado Público Barrageiro",
    fecha: "Domingo 29 de noviembre · 11:30 a 22:00 hs",
    fechaFin: "2026-11-29",
    lugar: "Mercado Público Barrageiro, Foz do Iguaçu (Brasil)",
    mapa: "Mercado Público Barrageiro, Foz do Iguaçu, Paraná, Brasil",
    entrada: "Entrada gratuita",
    foto: "data:image/webp;base64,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",
    organiza: "Mercado Público Barrageiro · Itaipu Parquetec",
    descripcion: "Festejo abierto por los dos años del mercado gastronómico y cultural de Foz do Iguaçu, con comidas regionales, feria de artesanías, talleres de cocina y pintura, bingo comunitario, juegos para chicos y corte de torta.",
  },
  {
    id: "ev-somos-selva-2026",
    categoria: "eventos",
    titulo: "Festival Somos la Selva – Día del Yaguareté",
    fecha: "Domingo 29 de noviembre · 18:00 a 21:00 hs",
    fechaFin: "2026-11-29",
    lugar: "Plaza del Bicentenario Gral. San Martín, Wanda (Misiones)",
    mapa: "Plaza del Bicentenario, Wanda, Misiones, Argentina",
    entrada: "Entrada libre y gratuita",
    foto: "data:image/webp;base64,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",
    organiza: "Fundación Vida Silvestre y Municipalidad de Wanda",
    descripcion: "Sexta edición del festival familiar para celebrar al yaguareté y la selva misionera, con teatro infantil, títeres, danza urbana, música en vivo de Mboyeré Trío, feria de artesanos y puestos gastronómicos.",
  },
  {
    id: "ev-autos-mercosur-2026",
    categoria: "eventos",
    titulo: "2° Encuentro de Autos Antiguos del Mercosur",
    fecha: "12 y 13 de diciembre",
    fechaFin: "2026-12-13", // Se oculta automáticamente al pasar esta fecha (AAAA-MM-DD)
    lugar: "Costanera Eduardo Arrabal, Puerto Iguazú",
    mapa: "Costanera Eduardo Arrabal, Puerto Iguazú, Misiones, Argentina",
    entrada: "Entrada gratuita (colaboración solidaria: alimentos no perecederos o leche)",
    foto: FLYER_AUTOS_MERCOSUR,
    organiza: "Encuentro de Autos Antiguos del Mercosur",
    descripcion: "Dos jornadas frente al río con exposición de autos y motos clásicas, música en vivo, sorteos y actividades para disfrutar en familia.",
  },
];

const POLITICA_SENA = "La reserva de traslados privados se confirma con una seña del 10% (el 90% restante se abona directamente al chofer al iniciar el viaje).";
const POLITICA_SENA_OPCION_B = "Los traslados privados se coordinan y abonan directamente con tu chofer aliado al iniciar el servicio.";
const POLITICA_ENTRADAS = "Importante: Los tickets/entradas a cada parque o atractivo NO están incluidos en el traslado y se abonan directamente en la boletería de cada lugar (o en su web oficial).";
const HORAS_POR_DIA = 8;
const HORAS_CON_COMBOS = 10;
const MAX_COMBOS = 3;

const FONDOS_ATRACTIVOS = {
  1: "/fondos/fondo-cataratas-arg.png",
  2: "/fondos/fondo-cataratas-br.png",
  3: "/fondos/fondo-parque-aves.png",
  4: "/fondos/fondo-itaipu.png",
  5: "/fondos/fondo-wanda.png",
  6: "/fondos/fondo-ciudad-este.png",
  7: "/fondos/fondo-hito.png",
  8: "/fondos/fondo-guiraoga.png",
  9: "/fondos/fondo-aripuca.png",
  10: "/fondos/fondo-san-ignacio.png",
  11: "/fondos/fondo-templo-budista.png",
  12: "/fondos/fondo-saltos-monday.png",
};

// ---------- DATOS POR PAÍS ----------
const PAISES = {
  Argentina: {
    bandera: "🇦🇷", tipoIcono: "ar", color: "#2b86c5",
    documentos: [
      "DNI físico vigente (argentinos y residentes) o pasaporte vigente (extranjeros).",
      "Menores: documento propio y autorización de viaje si no van con ambos padres.",
    ],
  },
  Brasil: {
    bandera: "🇧🇷", tipoIcono: "br", color: "#1f8a4c",
    documentos: [
      "Pasaporte vigente o DNI físico en buen estado (ciudadanos del Mercosur). Otras nacionalidades: pasaporte y, según el país, visa.",
      "Menores: documento propio y autorización de viaje de ambos padres si no viajan con los dos.",
      "Se cruza la frontera con documento original: no se aceptan fotos ni fotocopias.",
    ],
  },
  Paraguay: {
    bandera: "🇵🇾", tipoIcono: "py", color: "#c93a30",
    documentos: [
      "Pasaporte vigente o DNI físico en buen estado (ciudadanos del Mercosur). Otras nacionalidades: pasaporte y, según el país, visa.",
      "Menores: documento propio y autorización de viaje de ambos padres si no viajan con los dos.",
      "Se cruza la frontera con documento original: no se aceptan fotos ni fotocopias.",
    ],
  },
};

// ---------- CATÁLOGO: 12 destinos ----------
const ATRACTIVOS = [
  { id: 1, accesible: "Tren ecológico adaptado, pasarelas amplias con rampas hacia Garganta del Diablo y Circuito Superior (silla de ruedas sin escaleras). El Circuito Inferior tiene algunos tramos con escalones.", mapaImg: "/mapas/mapa-cataratas-arg.jpg", entrada: { moneda: "ARS", general: 60000, etqGeneral: "General", local: 25000, etqLocal: "Argentinos" }, nombre: "Cataratas Argentinas", lugar: "Puerto Iguazú", pais: "Argentina", horas: 7, foto: "/fotos/cataratas-arg.jpg", tags: ["♿ Apto cochecito / silla", "🥾 Caminata moderada", "💦 Rocío / te mojás"], resumen: "Vivís el lado más cercano y envolvente de las Cataratas: el Circuito Superior te lleva por pasarelas sobre el borde de los saltos y el Circuito Inferior te acerca al pie de las caídas, entre selva, arcoíris y rocío. El tren ecológico te deja frente a la Garganta del Diablo, donde el río se desploma con un rugido que se siente en el pecho. Un día completo para recorrer a tu ritmo, con coatíes, mariposas y tucanes en el camino.", desc: "Pasarelas sobre el río y la Garganta del Diablo, de cerca.", horario: "08:00 a 18:00 hs", llevar: ["Calzado cerrado y cómodo", "Piloto de lluvia", "Repelente", "Agua y protector solar", "Ropa de recambio"] },
  { id: 2, accesible: "Buses internos con plataforma elevadora y ascensor panorámico en el mirador final sobre el Salto Floriano. Sendero asfaltado con miradores accesibles.", mapaImg: "/mapas/mapa-cataratas-br.jpg", entrada: { moneda: "BRL", general: 134, etqGeneral: "Extranjeros", local: 121, etqLocal: "Mercosur" }, nombre: "Cataratas Brasileñas", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 4, foto: "/fotos/cataratas-br.jpg", tags: ["♿ Apto cochecito / silla", "🥾 Caminata suave", "💦 Rocío / te mojás"], resumen: "Es la vista panorámica frontal que todos sueñan: el sendero recorre la ladera brasileña y te muestra el conjunto completo de saltos con el lado argentino de fondo. Al final, una pasarela avanza sobre el salto Floriano hasta dejarte casi dentro de la caída de agua. Perfecto para fotos inolvidables y para entender la magnitud de las Cataratas.", desc: "La vista panorámica completa de todos los saltos.", horario: "09:00 a 17:00 hs", llevar: ["Piloto de lluvia", "Calzado cómodo", "Protector solar y gorra", "Agua"] },
  { id: 3, accesible: "Sendero pavimentado, plano y sombreado en todo el recorrido, ideal para adultos mayores, sillas de ruedas y cochecitos.", mapaImg: "/mapas/mapa-parque-aves.jpg", entrada: { moneda: "BRL", general: 110 }, nombre: "Parque das Aves", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 3, foto: "/fotos/parque-aves.jpg", tags: ["♿ Apto cochecito / silla", "🥾 Caminata suave", "☀️ Al aire libre"], resumen: "Una inmersión en viveros gigantes donde caminás entre tucanes, guacamayos, loros y flamencos que vuelan libres a tu alrededor, en plena selva. Los senderos pasan por aviarios abiertos y te permiten ver de cerca especies de colores increíbles, además de mariposas. Ideal para ir en familia y sacar fotos únicas.", desc: "Tucanes, guacamayos y aviarios abiertos dentro de la selva.", horario: "08:30 a 17:00 hs", llevar: ["Repelente", "Calzado cerrado", "Protector solar", "Agua"] },
  { id: 4, accesible: "Recorrido principal en bus panorámico con paradas adaptadas y casi sin caminata exigente; excelente opción para descansar y disfrutar la vista.", mapaImg: "/mapas/mapa-itaipu.jpg", entrada: { moneda: "BRL", general: 63, etqGeneral: "Panorámica" }, nombre: "Represa de Itaipú", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 3, foto: "/fotos/itaipu.jpg", tags: ["♿ Apto cochecito / silla", "☔ Apto día de lluvia"], resumen: "Conocés por dentro una de las mayores hidroeléctricas del planeta. El recorrido guiado te lleva frente al imponente muro de la represa y sus vertederos, mientras te cuentan cómo se genera la energía que comparten Brasil y Paraguay. Un paseo que impresiona por su escala y por la ingeniería detrás de cada detalle.", desc: "Visita guiada a una de las mayores hidroeléctricas del mundo.", horario: "08:00 a 16:00 hs", llevar: ["Documento original (se controla el ingreso)", "Calzado cerrado", "Ropa cómoda"] },
  { id: 5, mapaImg: "/mapas/mapa-wanda.jpg", entrada: { moneda: "USD", general: 4 }, nombre: "Minas de Wanda", lugar: "Misiones", pais: "Argentina", horas: 3, foto: "/fotos/wanda.jpg", tags: ["🥾 Caminata suave", "☔ Apto día de lluvia"], resumen: "Descendés a antiguas minas a cielo abierto donde las paredes de piedra esconden amatistas, ágatas y cuarzos que brillan a la luz. Con un guía recorrés los túneles y aprendés cómo se extraen y trabajan las gemas. Al final podés ver el taller y llevarte un recuerdo auténtico de la tierra colorada de Misiones.", desc: "Antiguas minas de piedras semipreciosas: amatista, ágata y cuarzo.", horario: "08:00 a 17:30 hs", llevar: ["Calzado cómodo", "Abrigo liviano para la mina", "Efectivo para compras"] },
  { id: 6, mapaImg: "/mapas/mapa-ciudad-este.jpg", entrada: { gratis: true }, nombre: "Compras en Ciudad del Este", lugar: "Paraguay", pais: "Paraguay", horas: 4, foto: "/fotos/ciudad-este.jpg", tags: ["🛍️ Compras / interior", "☔ Apto día de lluvia"], resumen: "Cruzás el Puente de la Amistad y te sumergís en uno de los centros comerciales más vibrantes de la región. Recorrés galerías con electrónica, perfumes, indumentaria y mucho más, con un ritmo intenso y lleno de ofertas. Con guía y chofer el día es más fácil, más seguro y mucho más rendidor.", desc: "Tiendas de electrónica, perfumes y mucho más a precios libres de impuestos.", horario: "07:00 a 17:00 hs", llevar: ["Efectivo (dólares o guaraníes)", "Mochila pequeña", "Calzado cómodo", "Agua"] },
  { id: 7, accesible: "Explanada amplia, totalmente plana y con rampas sobre la costanera; ideal para ir al atardecer con bancos para descansar.", mapaImg: "/mapas/mapa-hito.jpg", entrada: { gratis: true }, nombre: "Hito Tres Fronteras", lugar: "Puerto Iguazú", pais: "Argentina", horas: 1.5, foto: "/fotos/hito.jpg", tags: ["♿ Apto cochecito / silla", "☀️ Al aire libre"], resumen: "Un mirador privilegiado sobre la confluencia de los ríos Iguazú y Paraná, donde en una sola postal ves tres países: Argentina, Brasil y Paraguay. Cada orilla tiene su obelisco con los colores de su bandera, y el paseo costero es ideal para caminar sin apuro. Un clásico para el atardecer y para llevarte una foto muy especial.", desc: "Mirador donde se juntan los ríos Iguazú y Paraná y se ven los tres países.", horario: "08:00 a 20:00 hs", llevar: ["Cámara o celular", "Repelente", "Protector solar"] },
  { id: 8, accesible: "Paseo guiado corto con traslado en carro dentro del predio y senderos planos entre recintos de selva.", mapaImg: "/mapas/mapa-guiraoga.jpg", entrada: { moneda: "ARS", general: 35000 }, nombre: "GüiráOga", lugar: "Puerto Iguazú", pais: "Argentina", horas: 2, foto: "/fotos/guiraoga.jpg", tags: ["♿ Apto cochecito / silla", "🥾 Caminata suave", "☀️ Al aire libre"], resumen: "Un centro de rescate donde recorrés senderos de selva y conocés de cerca aves, monos, reptiles y otros animales rescatados que se están recuperando. Los guías te cuentan sus historias y cómo se trabaja para devolverlos a su hábitat. Una experiencia tranquila, educativa y muy emotiva.", desc: "Centro de rescate de fauna silvestre en plena selva misionera.", horario: "09:00 a 17:00 hs", llevar: ["Repelente", "Calzado cerrado", "Agua"] },
  { id: 9, accesible: "Predio compacto, nivelado y con rampas de acceso para recorrer cómodamente sin apuro.", mapaImg: "/mapas/mapa-aripuca.jpg", entrada: { moneda: "ARS", general: 8000 }, nombre: "La Aripuca", lugar: "Puerto Iguazú", pais: "Argentina", horas: 1.5, foto: "/fotos/aripuca.jpg", tags: ["♿ Apto cochecito / silla", "☔ Apto día de lluvia"], resumen: "Una gran construcción hecha con troncos enormes de árboles nativos, inspirada en las trampas que usaban los guaraníes para cazar. Adentro descubrís la historia de la selva misionera, maderas de la región y un espacio de artesanías. Un paseo corto, sorprendente y perfecto para completar tu día en Puerto Iguazú.", desc: "Gran construcción de troncos de árboles nativos, inspirada en una trampa guaraní.", horario: "09:00 a 18:00 hs", llevar: ["Calzado cómodo", "Protector solar", "Efectivo para artesanías"] },
  { id: 10, mapaImg: "/mapas/mapa-san-ignacio.jpg", entrada: { moneda: "ARS", general: 19000, etqGeneral: "Extranjeros", local: 8000, etqLocal: "Argentinos" }, nombre: "Ruinas de San Ignacio", lugar: "Misiones", pais: "Argentina", horas: 5, foto: "/fotos/san-ignacio.jpg", tags: ["🥾 Caminata moderada", "☀️ Al aire libre"], resumen: "Caminás entre las imponentes ruinas de arenisca roja de una de las misiones jesuítico-guaraníes mejor conservadas, Patrimonio de la Humanidad. Recorrés la plaza, la iglesia y los claustros mientras el guía te cuenta cómo vivían jesuitas y guaraníes. Un viaje en el tiempo en medio de la selva.", desc: "Misión jesuítico-guaraní de piedra roja, declarada Patrimonio de la Humanidad.", horario: "07:30 a 18:00 hs", llevar: ["Sombrero o gorra", "Protector solar", "Calzado cómodo", "Agua"] },
  { id: 11, accesible: "Jardines amplios y senderos tranquilos; la parte principal de la explanada es plana y muy serena para recorrer sin esfuerzo.", mapaImg: "/mapas/mapa-templo-budista.jpg", entrada: { gratis: true }, nombre: "Templo Budista Chen Tien", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 1.5, foto: "/fotos/templo-budista.jpg", tags: ["♿ Apto cochecito / silla", "☀️ Al aire libre"], resumen: "Un rincón de calma con arquitectura de inspiración china, jardines cuidados y esculturas que invitan a la contemplación. Es el lugar perfecto para hacer una pausa, caminar en silencio y tomar fotos distintas a todo lo que verás en el viaje. Corto, sereno y muy fotogénico.", desc: "Templo tranquilo con jardines y esculturas, ideal para una pausa.", horario: "09:00 a 17:00 hs", llevar: ["Ropa discreta y respetuosa", "Calzado fácil de quitar", "Agua"] },
  { id: 12, mapaImg: "/mapas/mapa-saltos-monday.jpg", entrada: { moneda: "USD", general: 12, etqGeneral: "Extranjeros", local: 9, etqLocal: "Mercosur" }, nombre: "Saltos del Monday", lugar: "Presidente Franco", pais: "Paraguay", horas: 2.5, foto: "/fotos/saltos-monday.jpg", tags: ["🥾 Caminata moderada", "💦 Rocío / te mojás"], resumen: "Una caída de agua rodeada de selva sobre el río Monday, con pasarelas y miradores para verla desde varios ángulos. El sonido del agua y el verde intenso lo hacen un lugar ideal para desconectar y refrescarse. Una joya natural que casi nadie conoce, a pocos kilómetros de Ciudad del Este.", desc: "Cascada sobre el río Monday, a pocos kilómetros de Ciudad del Este.", horario: "08:00 a 17:00 hs", llevar: ["Calzado antideslizante", "Traje de baño y toalla", "Repelente", "Agua"] },
];

const PANELES = {
  1: { titulo: "¡Potenciá tu visita dentro del Parque!" },
  2: { titulo: "¡Combiná tu día en Foz do Iguaçu! (Recorridos cercanos ideales para el mismo día)" },
};
const COMBOS = [
  { id: "gran-aventura", padre: 1, entrada: { moneda: "ARS", general: 100000 }, nombre: "Gran Aventura (Paseo Náutico + Selva 4x4)", lugar: "Parque Nacional Iguazú", pais: "Argentina", horas: 1.5, duracion: "1 h 30 min aprox.", horario: "09:00 a 15:30 hs (según temporada)", foto: "/fotos/gran-aventura.jpg",
    desc: "Recorrés la selva en vehículo 4x4 con guía y después navegás en lancha por el río hasta quedar al pie de los saltos. Terminás empapado, feliz y con las mejores fotos de la visita.",
    requisitos: ["Ropa y calzado que se puedan mojar", "Traje de baño, toalla y ropa de recambio", "No recomendado para embarazadas ni personas con problemas de columna", "Edad mínima según el operador"] },
  { id: 3, padre: 2, entrada: { moneda: "BRL", general: 110 }, nombre: "Parque das Aves", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 3, duracion: "2 a 3 hs", horario: "08:30 a 17:00 hs", foto: "/fotos/parque-aves.jpg",
    desc: "Viveros gigantes con tucanes, guacamayos y flamencos que vuelan libres a tu alrededor, a pasos de la entrada de las Cataratas.",
    requisitos: ["Repelente", "Calzado cerrado", "Protector solar"] },
  { id: "macuco-safari", padre: 2, entrada: { moneda: "BRL", general: 384 }, nombre: "Macuco Safari", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 2, duracion: "2 hs aprox.", horario: "09:00 a 16:30 hs", foto: "/fotos/macuco-safari.jpg",
    desc: "Aventura náutica y selva del lado brasileño: vehículo eléctrico por el bosque, una caminata hasta un salto y navegación en lancha bajo las caídas de agua.",
    requisitos: ["Ropa que se pueda mojar", "Calzado cerrado", "No recomendado para embarazadas ni personas con problemas de espalda"] },
  { id: "helisul", padre: 2, entrada: { moneda: "BRL", general: 735 }, nombre: "Helisul", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 0.5, duracion: "30 min aprox.", horario: "09:00 a 17:00 hs", foto: "/fotos/helisul.jpg",
    desc: "Sobrevuelo panorámico en helicóptero sobre las Cataratas: ves todos los saltos, el río y la selva desde el aire. Los minutos más impactantes del viaje.",
    requisitos: ["Documento y datos de cada pasajero", "Sujeto al clima y a la disponibilidad"] },
  { id: "aquafoz", padre: 2, entrada: { moneda: "BRL", general: 150 }, nombre: "AquaFoz", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 2, duracion: "2 hs aprox.", horario: "10:00 a 18:00 hs", foto: "/fotos/aquafoz.jpg",
    desc: "Uno de los acuarios más grandes de Sudamérica, en la entrada del Parque Nacional. Túneles de vidrio con peces de agua dulce y salada, ideal para ir con chicos.",
    requisitos: ["Calzado cómodo", "Abrigo liviano por el aire acondicionado"] },
  { id: "dreamland", padre: 2, entrada: { moneda: "BRL", general: 159 }, nombre: "Dreamland (Museo de Cera)", lugar: "Foz do Iguaçu", pais: "Brasil", horas: 2, duracion: "2 hs aprox.", horario: "09:00 a 18:00 hs", foto: "/fotos/dreamland.jpg",
    desc: "Museo de cera y complejo temático sobre la Av. das Cataratas, con personajes famosos, escenarios para fotos y atracciones para toda la familia.",
    requisitos: ["Cámara o celular para fotos", "Ropa cómoda"] },
];

const PLANES = [
  { id: "escapada", icono: "🌊", nombre: "Escapada 2 días", detalle: "Cataratas de ambos lados",
    dias: [
      { principales: [1], combos: [] },
      { principales: [2], combos: [3] },
    ] },
  { id: "clasico", icono: "🧭", nombre: "Clásico 3 días", detalle: "Argentina, Brasil y Paraguay",
    dias: [
      { principales: [1, 7], combos: [] },
      { principales: [2], combos: [3] },
      { principales: [6, 12], combos: [] },
    ] },
  { id: "aventura", icono: "🚤", nombre: "Aventura 4 días", detalle: "Con Gran Aventura y Macuco",
    dias: [
      { principales: [1], combos: ["gran-aventura"] },
      { principales: [2], combos: ["macuco-safari", 3] },
      { principales: [5, 8], combos: [] },
      { principales: [4, 11], combos: [] },
    ] },
];

const AVENTURA = [
  { id: "av-bici", nombre: "Paseos en bicicleta", foto: "/fotos/aventura-bici.jpg", desc: "Recorridos privados en bicicleta por senderos y caminos naturales de la región, adaptados a tu ritmo." },
  { id: "av-kayak", nombre: "Kayak", foto: "/fotos/aventura-kayak.jpg", desc: "Travesía privada en kayak por ríos y arroyos rodeados de selva misionera, con equipamiento incluido." },
  { id: "av-aves", nombre: "Bird Watching", foto: "/fotos/aventura-aves.jpg", desc: "Salida privada de observación de aves autóctonas en selva, ideal para aficionados y fotógrafos de naturaleza." },
  { id: "av-sunset", nombre: "Sunset en la Selva", foto: "/fotos/aventura-sunset.jpg", desc: "Experiencia privada al atardecer en un entorno natural único de la selva misionera." },
];

const MAPAS = [
  { id: "m1", nombre: "Parque Nacional Iguazú", pais: "Argentina", img: "/mapas/mapa-cataratas-arg.jpg", consulta: "Parque Nacional Iguazú, Misiones, Argentina" },
  { id: "m2", nombre: "Parque Nacional do Iguaçu", pais: "Brasil", img: "/mapas/mapa-cataratas-br.jpg", consulta: "Parque Nacional do Iguaçu, Foz do Iguaçu, Brasil" },
  { id: "m3", nombre: "Parque das Aves", pais: "Brasil", img: "/mapas/mapa-parque-aves.jpg", consulta: "Parque das Aves, Foz do Iguaçu, Brasil" },
  { id: "m4", nombre: "Represa de Itaipú", pais: "Brasil", img: "/mapas/mapa-itaipu.jpg", consulta: "Itaipu Binacional, Foz do Iguaçu, Brasil" },
  { id: "m5", nombre: "Minas de Wanda", pais: "Argentina", img: "/mapas/mapa-wanda.jpg", consulta: "Minas de Wanda, Misiones, Argentina" },
  { id: "m6", nombre: "Ciudad del Este (Área comercial)", pais: "Paraguay", img: "/mapas/mapa-ciudad-este.jpg", consulta: "Microcentro, Ciudad del Este, Paraguay" },
  { id: "m7", nombre: "Hito Tres Fronteras", pais: "Argentina", img: "/mapas/mapa-hito.jpg", consulta: "Hito Tres Fronteras, Puerto Iguazú, Argentina" },
  { id: "m8", nombre: "GüiráOga", pais: "Argentina", img: "/mapas/mapa-guiraoga.jpg", consulta: "Guira Oga, Puerto Iguazú, Argentina" },
  { id: "m9", nombre: "La Aripuca", pais: "Argentina", img: "/mapas/mapa-aripuca.jpg", consulta: "La Aripuca, Puerto Iguazú, Argentina" },
  { id: "m10", nombre: "Ruinas de San Ignacio", pais: "Argentina", img: "/mapas/mapa-san-ignacio.jpg", consulta: "Ruinas de San Ignacio Miní, Misiones, Argentina" },
  { id: "m11", nombre: "Templo Budista Chen Tien", pais: "Brasil", img: "/mapas/mapa-templo-budista.jpg", consulta: "Templo Budista Chen Tien, Foz do Iguaçu, Brasil" },
  { id: "m12", nombre: "Saltos del Monday", pais: "Paraguay", img: "/mapas/mapa-saltos-monday.jpg", consulta: "Saltos del Monday, Presidente Franco, Paraguay" },
  { id: "m13", nombre: "Centro de Puerto Iguazú", pais: "Argentina", img: "/mapas/mapa-centro-iguazu.jpg", consulta: "Puerto Iguazú, Misiones, Argentina" },
];

// ---------- PREGUNTAS FRECUENTES DEL CHAT CON CAPITÁN TANGARÁ ----------
const FAQS_TANGARA = [
  { id: "clima", label: "🌤️ Plan según el clima", pregunta: "¿Qué me recomendás hacer según el clima de estos días?" },
  { id: "plan", label: "🧭 Armar mi itinerario", pregunta: "¿Qué me recomendás hacer según mis días de estadía?" },
  { id: "precios", label: "🎟️ Precios de entradas", pregunta: "¿Cuánto salen las entradas a los parques?" },
  { id: "agenda", label: "🗓️ Eventos y agenda", pregunta: "¿Qué eventos hay en la agenda cultural?" },
  { id: "cenar", label: "🍽️ ¿Qué puedo cenar hoy?", pregunta: "¿Qué puedo cenar hoy?" },
  { id: "centro", label: "🌙 Salida en el centro", pregunta: "¿Qué me recomendás para una salida en el centro de Puerto Iguazú?" },
  { id: "lluvia", label: "☔ ¿Qué hacer con lluvia?", pregunta: "¿Qué puedo hacer hoy si llueve?" },
  { id: "chicos", label: "👨‍👩‍👧‍👦 Planes con chicos", pregunta: "¿Qué puedo hacer con los chicos (familia con menores) hoy?" },
  { id: "accesible", label: "♿ Turismo accesible / mayores", pregunta: "¿Qué paseos recomiendan para adultos mayores o silla de ruedas?" },
  { id: "documentos", label: "🛂 Documentos frontera", pregunta: "¿Qué documentos necesito para cruzar a Brasil o Paraguay?" },
  { id: "pagos", label: "💳 Cómo pagar (Pix/efectivo)", pregunta: "¿Cómo conviene pagar en Argentina, Brasil y Paraguay?" },
  { id: "movilidad", label: "🚐 Moverme sin auto", pregunta: "¿Cómo me muevo si no tengo vehículo propio?" },
  { id: "cataratas", label: "🎒 Qué llevar a Cataratas", pregunta: "¿Qué tengo que llevar para visitar las Cataratas?" },
];

function codigoReferidoColab(c) {
  if (!c) return "IEX-001";
  if (c.codigo) return c.codigo;
  const slug = String(c.id || c.nombre || "COL").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  return `IEX-${slug}`;
}

function normalizarTxt(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function esLluvia(code) {
  return code >= 51;
}

function consejoClimaInteligente(clima, dias, primerNombre, conChicos, conMayores) {
  if (!clima || !clima.length) return "";
  const pref = primerNombre ? `${primerNombre}, ` : "";
  const ventana = clima.slice(0, Math.min(dias, clima.length));
  const lluviosos = ventana.filter((d) => esLluvia(d.code));
  const lindos = ventana.filter((d) => !esLluvia(d.code));
  const maxTemp = Math.max(...ventana.map((d) => d.max));
  const maxLindos = lindos.length ? Math.max(...lindos.map((d) => d.max)) : 0;

  let base = "";
  if (lluviosos.length === 0) {
    base = `¡excelente pronóstico para tus ${dias} ${dias === 1 ? "día" : "días"}! Los próximos ${ventana.length} días vienen sin lluvia (máximas de hasta ${maxTemp}°). Ideal para hacer Cataratas Argentinas, Brasileñas y Parque das Aves al aire libre.`;
    if (maxTemp >= 32) {
      base += " Como va a hacer calor, arrancá temprano (08:00 hs) con agua, gorra y protector solar.";
    }
  } else if (lluviosos.length === ventana.length) {
    base = `se anuncian lluvias en estos ${ventana.length} días (entre ${ventana[0].min}° y ${maxTemp}°). Te sugiero priorizar paseos bajo techo o en bus: Represa de Itaipú, AquaFoz, Dreamland, Minas de Wanda, La Aripuca o compras en Ciudad del Este, y llevar piloto por si vas a los saltos.`;
  } else if (esLluvia(ventana[0].code) && lindos.length > 0) {
    base = `hoy está inestable (${ventana[0].min}°/${ventana[0].max}°), pero en los próximos días mejora. Aprovechá hoy con piloto para Itaipú, AquaFoz, La Aripuca o Wanda, y dejá Cataratas para el día despejado.`;
    if (maxLindos >= 32) {
      base += ` Para ese día de sol (hasta ${maxLindos}°), sumá agua y gorra.`;
    }
  } else {
    base = `vas a tener días variados en tu estadía (algún chaparrón y días lindos hasta ${maxTemp}°). Reservá los días despejados para Cataratas y guardá Itaipú, AquaFoz o Wanda para cuando llueva.`;
    if (maxLindos >= 32) {
      base += " En los días sin lluvia salí temprano con agua y gorra.";
    }
  }

  if (conMayores) {
    base += " Como viajan con adultos mayores o movilidad reducida, mirá «♿ Turismo Accesible» abajo (bus adaptado, tren y senderos planos).";
  } else if (conChicos) {
    base += " Con chicos, sumá Parque das Aves y AquaFoz.";
  }
  const texto = `${pref}${base}`;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const ALIAS_ATRACTIVOS = [
  { tipo: "atractivo", id: 1, keys: ["cataratas argentinas", "lado argentino", "parque nacional iguazu", "garganta del diablo", "circuito superior", "circuito inferior", "tren ecologico"] },
  { tipo: "atractivo", id: 2, keys: ["cataratas brasilenas", "cataratas brasil", "lado brasil", "lado brasileno", "salto floriano", "parque nacional do iguacu"] },
  { tipo: "atractivo", id: 3, keys: ["parque das aves", "parque de las aves", "tucanes", "guacamayos", "aviario", "pajaros"] },
  { tipo: "atractivo", id: 4, keys: ["itaipu", "represa", "hidroelectrica", "vertedero"] },
  { tipo: "atractivo", id: 5, keys: ["wanda", "minas de wanda", "piedras semipreciosas", "amatista", "agata", "cuarzo"] },
  { tipo: "atractivo", id: 6, keys: ["ciudad del este", "cde", "compras", "tiendas de electronica", "comprar electronica", "perfume", "puente de la amistad", "paraguay compras"] },
  { tipo: "atractivo", id: 7, keys: ["hito tres fronteras", "hito", "tres fronteras", "aguas danzantes", "confluencia"] },
  { tipo: "atractivo", id: 8, keys: ["guiraoga", "guira oga", "centro de rescate", "fauna silvestre"] },
  { tipo: "atractivo", id: 9, keys: ["aripuca", "la aripuca", "troncos", "trampa guarani"] },
  { tipo: "atractivo", id: 10, keys: ["san ignacio", "ruinas", "jesuit", "misiones jesuiticas"] },
  { tipo: "atractivo", id: 11, keys: ["templo budista", "chen tien", "buda", "budista"] },
  { tipo: "atractivo", id: 12, keys: ["saltos del monday", "monday", "cascada paraguay", "presidente franco"] },
  { tipo: "combo", id: "gran-aventura", keys: ["gran aventura", "paseo nautico", "gomon", "lancha argentina", "selva 4x4"] },
  { tipo: "combo", id: "macuco-safari", keys: ["macuco", "macuco safari", "lancha brasil"] },
  { tipo: "combo", id: "helisul", keys: ["helisul", "helicoptero", "sobrevuelo"] },
  { tipo: "combo", id: "aquafoz", keys: ["aquafoz", "acuario", "peces", "tunel de vidrio"] },
  { tipo: "combo", id: "dreamland", keys: ["dreamland", "museo de cera", "cera"] },
  { tipo: "aventura", id: "av-bici", keys: ["bici", "bicicleta", "ciclismo"] },
  { tipo: "aventura", id: "av-kayak", keys: ["kayak", "remo", "remar"] },
  { tipo: "aventura", id: "av-aves", keys: ["bird watching", "observacion de aves", "avistaje"] },
  { tipo: "aventura", id: "av-sunset", keys: ["sunset en la selva", "atardecer en la selva"] },
];

function buscarItemPorPregunta(q) {
  const todos = [
    ...ATRACTIVOS.map((a) => ({ ...a, _tipo: "atractivo" })),
    ...COMBOS.map((c) => ({ ...c, _tipo: "combo" })),
    ...AVENTURA.map((v) => ({ ...v, _tipo: "aventura", pais: "Argentina" })),
  ];
  let mejor = null;
  let mejorPuntaje = 0;

  for (const item of todos) {
    let puntaje = 0;
    const nomNorm = normalizarTxt(item.nombre);
    if (q.includes(nomNorm)) puntaje += 12;
    for (const palabra of nomNorm.split(/\s+/)) {
      if (palabra.length >= 4 && q.includes(palabra)) puntaje += 3;
    }
    const alias = ALIAS_ATRACTIVOS.find((al) => al.tipo === item._tipo && al.id === item.id);
    if (alias) {
      for (const k of alias.keys) {
        if (q.includes(k)) puntaje += 8 + Math.min(4, k.split(" ").length);
      }
    }
    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = item;
    }
  }
  return mejorPuntaje >= 6 ? mejor : null;
}

function responderTangara(pregunta, ctx) {
  const q = normalizarTxt(pregunta);
  const { primerNombre, personas = 2, dias = 3, movilidad, clima, divisa = "ARS", carrito = [], conChicos, conMayores } = ctx;
  const pref = primerNombre ? `${primerNombre}, ` : "";
  const restColabs = COLABORADORES.filter((c) => c.tipo === "restaurantes");
  const pidePrecio = /(precio|entrada|sale|cuesta|costo|valor|tarifa|boleteria|gratis|arancel|cuanto sale|cuanto cuesta|cuanto vale)/.test(q);
  const pideHorario = /(horario|hora|abre|abren|cierra|cierran|duracion|cuanto dura|tiempo|horas)/.test(q);
  const pideLlevar = /(llevar|mochila|ropa|calzado|repelente|piloto|requisito|edad minima|embarazada)/.test(q);
  const pideAccesible = /(accesib|silla|rueda|mayor|abuelo|anciano|movilidad reducida|caminar poco|cochecito|rampa)/.test(q);

  // 1. Saludo / ayuda general
  if (/^(hola|buenas|buen dia|buenas tardes|buenas noches|hey|que tal|que podes|ayuda|como funciona)/.test(q.trim()) && q.length < 45) {
    return `¡Hola${primerNombre ? ` ${primerNombre}` : ""}! 🦜 Puedo ayudarte con precios de entradas, horarios, duración de paseos, qué hacer en Argentina, Brasil o Paraguay, recomendaciones según tus ${dias} días y el clima en vivo, gastronomía, eventos de la Agenda y requisitos de frontera. ¿Sobre qué paseo o duda querés consultar?`;
  }

  // 2. Comparativa Argentina vs Brasil
  if (/(diferencia|compar|cual conviene|argentina o brasil|brasil o argentina|lado argentino o brasil)/.test(q)) {
    const arg = ATRACTIVOS.find((a) => a.id === 1);
    const br = ATRACTIVOS.find((a) => a.id === 2);
    return `${pref}son experiencias distintas que se complementan perfecto: • **${arg.nombre}** (${arg.horas} hs · ${textoEntrada(arg.entrada, divisa)}): es día completo, caminás por pasarelas bien cerca de los saltos y llegás en tren a la Garganta del Diablo. • **${br.nombre}** (${br.horas} hs · ${textoEntrada(br.entrada, divisa)}): es medio día con la vista panorámica frontal de todos los saltos y el Salto Floriano, ideal para combinar con Parque das Aves (${textoEntrada(ATRACTIVOS.find((a) => a.id === 3).entrada, divisa)}).`;
  }

  // 3. Consulta por un paseo / atractivo / combo / aventura puntual
  const item = buscarItemPorPregunta(q);
  const esPreguntaGeneralDePackingCataratas = /(llevar|mochila|ropa|calzado|repelente|piloto)/.test(q) && q.includes("cataratas") && !q.includes("argentin") && !q.includes("brasil");
  if (item && !esPreguntaGeneralDePackingCataratas) {
    if (pidePrecio && item._tipo !== "aventura") {
      const oficial = textoOficial(item.entrada);
      const valor = textoEntrada(item.entrada, divisa);
      const dur = item.duracion || (item.horas ? `${item.horas} hs aprox.` : "");
      return `${pref}la entrada de **${item.nombre}** (${item.pais}) está en **${valor}**${oficial ? ` (${oficial})` : ""}. ${item.horario ? `Horario: ${item.horario}${dur ? ` (${dur})` : ""}. ` : ""}La entrada se abona aparte en boletería o web oficial; los traslados privados se cotizan por vehículo según el recorrido.`;
    }
    if (pideHorario) {
      const dur = item.duracion || (item.horas ? `${item.horas} hs aprox.` : "a medida");
      return `${pref}**${item.nombre}** (${item.lugar || item.pais}) tiene horario de **${item.horario || "consultar según fecha"}** y te lleva unas **${dur}**. ${item.entrada ? `Referencia de entrada: ${textoEntrada(item.entrada, divisa)}.` : ""}`;
    }
    if (pideLlevar) {
      const lista = item.llevar || item.requisitos || [];
      if (lista.length) {
        return `${pref}para **${item.nombre}** te conviene llevar/tener en cuenta: ${lista.join(", ")}.`;
      }
    }
    if (pideAccesible && item.accesible) {
      return `${pref}sobre accesibilidad en **${item.nombre}**: ${item.accesible}`;
    }
    if (item._tipo === "aventura") {
      return `${pref}**${item.nombre}** es una salida privada de Turismo Aventura: ${item.desc} Podés tocar «Quiero saber más» en la pestaña Destinos para consultar disponibilidad para ${personas} ${personas === 1 ? "persona" : "personas"}.`;
    }
    const precioTxt = item.entrada ? textoEntrada(item.entrada, divisa) : "consultar";
    const durTxt = item.duracion || `${item.horas} hs`;
    const ubi = item.lugar && item.lugar !== item.pais ? `${item.lugar}, ${item.pais}` : item.pais;
    return `${pref}**${item.nombre}** (${ubi}): ${item.resumen || item.desc} ⏱️ Duración: ${durTxt} · 🕒 ${item.horario} · 🎟️ ${precioTxt}.${item.accesible ? ` ♿ ${item.accesible}` : ""}`;
  }

  // 4. Lista general de precios / entradas
  if (pidePrecio && /(todos|parques|entradas|paseos|atractivos|cuanto salen)/.test(q)) {
    const principales = [1, 2, 3, 4, 5, 8, 9, 12]
      .map((id) => ATRACTIVOS.find((a) => a.id === id))
      .filter(Boolean)
      .map((a) => `• ${a.nombre}: ${textoEntrada(a.entrada, divisa)}`)
      .join(" | ");
    return `${pref}acá tenés los valores de referencia en **${divisa}** (podés cambiar la moneda en Destinos): ${principales}. Recordá que Ciudad del Este, Hito Tres Fronteras y Templo Budista son de entrada gratuita.`;
  }

  // 5. Agenda Cultural / eventos próximos
  if (/(agenda|evento|eventos|feria|musica|recital|show|maraton|que hay hoy|este finde|esta semana|cultural)/.test(q)) {
    const hoyISO = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
    const vigentes = AGENDA_CULTURAL.filter((ev) => (ev.fechaFin || ev.fecha) >= hoyISO).slice(0, 4);
    if (vigentes.length) {
      const lista = vigentes.map((ev) => `• **${ev.titulo}** (${ev.fecha}, ${ev.lugar} · ${ev.entrada || "Consultar"})`).join(" ");
      return `${pref}en la pestaña **Agenda** tenés estos eventos próximos en la región: ${lista}`;
    }
    return `${pref}podés ver todos los eventos, ferias y shows actualizados en la pestaña **Agenda** de la barra inferior.`;
  }

  // 6. Qué hacer en un país puntual (Argentina / Brasil / Paraguay)
  if (/(que hacer|paseos|lugares|visitar|atractivos)/.test(q) && /(brasil|foz|argentina|iguazu|paraguay|ciudad del este)/.test(q)) {
    const paisBuscado = /(brasil|foz)/.test(q) ? "Brasil" : /(paraguay|ciudad del este)/.test(q) ? "Paraguay" : "Argentina";
    const itemsPais = ATRACTIVOS.filter((a) => a.pais === paisBuscado);
    const combosPais = COMBOS.filter((c) => c.pais === paisBuscado);
    const resumenItems = itemsPais.map((a) => `• ${a.nombre} (${a.horas} hs, ${textoEntrada(a.entrada, divisa)})`).join(" ");
    const resumenCombos = combosPais.length ? ` Adicionales en ${paisBuscado}: ${combosPais.map((c) => c.nombre).join(", ")}.` : "";
    return `${pref}en **${paisBuscado}** tenés para armar tu día: ${resumenItems}.${resumenCombos} Recordá que en Destinos armamos 1 país por día para aprovechar mejor los cruces.`;
  }

  // 7. Itinerario / qué hacer en X días / qué me recomendás
  if (/(itinerario|plan|planes|ruta|recorrido|que hago|que hacer|recomendas|mis dias|estadia|mi viaje|carrito)/.test(q) && !/(lluvia|llueve|cenar|comer)/.test(q)) {
    if (carrito.length > 0 && /(carrito|mi viaje|agregue|elegi)/.test(q)) {
      const totalHs = carrito.reduce((s, x) => s + (x.horas || 0), 0);
      return `${pref}en tu carrito ya tenés **${carrito.length}** ${carrito.length === 1 ? "actividad" : "actividades"} (${totalHs} hs totales): ${carrito.map((c) => c.nombre).join(", ")}. Podés seguir sumando o tocar "Confirmar y Reservar por WhatsApp" en Destinos.`;
    }
    const planSugerido = dias <= 2 ? PLANES[0] : dias === 3 ? PLANES[1] : PLANES[2];
    const detalleDias = planSugerido.dias.map((d, idx) => {
      const noms = [
        ...d.principales.map((id) => ATRACTIVOS.find((a) => a.id === id)?.nombre),
        ...d.combos.map((id) => COMBOS.find((c) => c.id === id)?.nombre || ATRACTIVOS.find((a) => a.id === id)?.nombre),
      ].filter(Boolean);
      return `Día ${idx + 1}: ${noms.join(" + ")}`;
    }).join(" · ");
    let extra = "";
    if (conMayores) extra += " Como viajan con adultos mayores o movilidad reducida, priorizá las opciones con ♿ en Destinos.";
    else if (conChicos) extra += " Con chicos, Parque das Aves y AquaFoz son un golazo.";
    return `${pref}para tu estadía de **${dias} ${dias === 1 ? "día" : "días"}** (${personas} ${personas === 1 ? "persona" : "personas"}), el plan **${planSugerido.nombre}** es una gran base: ${detalleDias}. Podés cargarlo con un toque en Destinos y ajustarlo a tu gusto.${extra}`;
  }

  // 8. Accesibilidad
  if (pideAccesible) {
    const acc = ATRACTIVOS.filter((a) => a.accesible).map((a) => `• ${a.nombre}`).join(", ");
    return `${pref}en la pestaña Destinos tenés el bloque "♿ Turismo Accesible" con estas opciones recomendadas: ${acc}. Todas cuentan con senderos planos, rampas, tren o bus adaptado.`;
  }

  // 9. Gastronomía / restaurantes / bares / café
  if (/(cenar|comer|almorzar|restaurante|parrilla|pizza|comida|gastronomia|pescado|desayuno|cafe|helado|bar|cerveza)/.test(q)) {
    const listaRest = restColabs.length
      ? `Lugares aliados en la app: ${restColabs.map((r) => `${r.nombre} (${r.categoria})`).join(", ")}. `
      : "";
    return `${pref}en Puerto Iguazú tenés muy buenas zonas para comer: por **Av. Brasil y Av. Córdoba** (centro) hay parrillas, pescados de río (surubí y dorado), pastas y cervecerías artesanales. Para algo más descontracturado, la **Feirinha** (Av. Victoria Aguirre y Brasil) es ideal para empanadas, quesos, picadas y caipirinhas al aire libre. ${listaRest}Si querés una mesa o recomendación puntual para ${personas} ${personas === 1 ? "persona" : "personas"}, escribile a Alan por WhatsApp.`;
  }

  // 10. Salidas nocturnas / centro
  if (/(centro|noche|salida|pasear|caminar|tomar algo|feirinha|costanera)/.test(q)) {
    return `${pref}para una salida tranquila por el centro de Puerto Iguazú te recomiendo arrancar al atardecer en el **Hito Tres Fronteras** (gratis, vista a los dos ríos y show de aguas danzantes), después caminar por **Av. Victoria Aguirre y Av. Brasil** donde están los bares, heladerías, chocolaterías y la famosa Feirinha. Podés ubicarte fácil mirando "Centro de Puerto Iguazú" en la pestaña Mapas.`;
  }

  // 11. Clima / lluvia
  if (/(lluvia|llueve|llover|tormenta|nublado|clima|tiempo|pronostico|segun el clima|calor|frio)/.test(q)) {
    const recClima = consejoClimaInteligente(clima, dias, primerNombre, conChicos, conMayores);
    if (recClima) return recClima;
    const bajoTecho = ATRACTIVOS.filter((a) => (a.tags || []).some((t) => t.includes("lluvia"))).map((a) => a.nombre);
    return `${pref}si toca día de lluvia, ¡no se suspende el viaje! Tenés estas opciones bajo techo o en bus: ${bajoTecho.join(", ")}, más AquaFoz y Dreamland en Foz.`;
  }

  // 12. Viaje con chicos / familia
  if (/(chico|nino|menor|familia|bebe|hijo)/.test(q)) {
    return `${pref}para disfrutar en familia con chicos, los favoritos son: **Parque das Aves** (caminan entre tucanes y guacamayos en senderos planos), **AquaFoz** (acuario gigante), **Dreamland** (Museo de Cera), **GüiráOga** (rescate de fauna) y **La Aripuca**. Además, Cataratas Argentinas y Brasileñas son aptas para cochecito.`;
  }

  // 13. Documentos y frontera
  if (/(documento|dni|pasaporte|frontera|cruzar|aduana|migracion|autorizacion)/.test(q)) {
    return `${pref}¡dato clave! Para cruzar a Brasil o Paraguay necesitás **DNI físico vigente** (Mercosur) o **Pasaporte original** en buen estado: NO aceptan fotos en el celu ni fotocopias. Menores sin ambos padres necesitan autorización legalizada. Tip: en el Puente Tancredo Neves conviene cruzar antes de las 08:00 hs o después de las 15:00 hs para evitar demoras.`;
  }

  // 14. Pagos, cambio y cotización
  if (/(pagar|pago|pix|efectivo|dolar|real|peso|guarani|tarjeta|cambio|moneda|cotizacion)/.test(q)) {
    return `${pref}en Brasil aceptan **Pix** y tarjetas casi en todos lados. En Argentina y Paraguay conviene llevar algo de efectivo (pesos, reales o dólares billete azul en buen estado) para ferias y boleterías. Cotización de referencia en la app: **1 USD = $${TASAS_CAMBIO.USD_ARS} ARS · R$ ${TASAS_CAMBIO.USD_BRL} BRL · ₲ ${TASAS_CAMBIO.USD_PYG} PYG**. En Destinos podés cambiar la moneda para ver todas las entradas convertidas.`;
  }

  // 15. Movilidad / traslados
  if (/(auto|vehiculo|movilidad|traslado|chofer|colectivo|remis|taxi|transfer)/.test(q)) {
    return movilidad === "si"
      ? `${pref}como tenés vehículo propio podés moverte a tu ritmo, pero tené en cuenta que cruzar la frontera en auto particular a veces tiene filas largas en aduana y en Ciudad del Este el tránsito es intenso. Si algún día querés relajarte y evitar el estacionamiento o la aduana, podés pedirle traslado privado a Alan.`
      : `${pref}si no tenés movilidad propia, lo más cómodo y rendidor es coordinar traslados privados con chofer y guía: te pasan a buscar por tu hotel, optimizan los cruces de frontera y no perdés horas esperando colectivos. En Destinos armás tu carrito y lo enviás directo por WhatsApp para cotizar.`;
  }

  // 16. Qué llevar a Cataratas
  if (/(llevar|mochila|ropa|calzado|repelente|piloto|cataratas)/.test(q)) {
    return `${pref}para Cataratas llevá: calzado cerrado y antideslizante, ropa liviana, piloto de lluvia (en Garganta del Diablo y Salto Floriano te mojás con el rocío), repelente de insectos, protector solar, gorra y botella de agua. Si hacés Gran Aventura o Macuco Safari, sumá una muda de ropa seca.`;
  }

  // 17. Hoteles / Colaboradores / Guías
  if (/(hotel|hospedaje|alojamiento|dormir|ceibo|colaborador|guia)/.test(q)) {
    const listaColab = COLABORADORES.map((c) => `• **${c.nombre}** (${c.categoria}): ${c.descripcion}`).join(" ");
    return `${pref}en la pestaña **Colaboradores** tenés nuestros aliados verificados: ${listaColab} Podés escribirles directo por WhatsApp desde ahí.`;
  }

  // 18. Aventura
  if (/(aventura|bici|kayak|aves|sunset|atardecer)/.test(q)) {
    return `${pref}en Destinos tenés el bloque **Turismo Aventura** con salidas privadas a medida: ${AVENTURA.map((v) => v.nombre).join(", ")}. Tocá «Quiero saber más» en cualquiera para consultar disponibilidad.`;
  }

  // 19. Reservas / Seña
  if (/(reservar|sena|confirmar|whatsapp)/.test(q)) {
    return `${pref}armás tu itinerario día por día en la pestaña **Destinos** (1 país por día) y tocás "Confirmar y Reservar por WhatsApp". Las entradas a cada parque se pagan aparte en boletería o su web oficial, y al escribir por WhatsApp te pasamos el presupuesto exacto de los traslados privados.`;
  }

  // 20. Fallback útil con ejemplos concretos
  return `${pref}¡buena pregunta! Todavía no tengo ese dato exacto, pero podés preguntarme cosas como: "¿Cuánto sale Cataratas?", "¿Qué hacer en Brasil?", "¿Qué eventos hay esta semana?", "¿Qué me recomendás en ${dias} días?" o "¿Dónde cenar?". Si necesitás una recomendación a medida para tu grupo (${personas} ${personas === 1 ? "persona" : "personas"}), tocá el botón de abajo y hablá directo con Alan por WhatsApp.`;
}

// ---------- CLIMA EN VIVO (OPEN-METEO) ----------
function iconoClima(code) {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "⛅";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

function etiquetaDiaClima(fechaStr, idx, t, idioma) {
  if (idx === 0) return t.climaHoy;
  if (idx === 1) return t.climaManana;
  const loc = idioma === "pt" ? "pt-BR" : idioma === "en" ? "en-US" : "es-AR";
  const d = new Date(`${fechaStr}T12:00:00`);
  const txt = d.toLocaleDateString(loc, { weekday: "short" }).replace(".", "");
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

// ---------- 3 PLUMAS ANIMADAS A 60 FPS (SIN LÍNEAS DE VIENTO) ----------
function PlumasTransicion({ rafaga, onFin }) {
  const refs = [useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    if (!rafaga) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      onFin();
      return;
    }

    const esIzq = rafaga.dir === "izq";
    const dirNum = esIzq ? -1 : 1;
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 800;

    const configs = [
      { delay: 0, dur: 1950, y0: vh * 0.22, dist: vw * 0.72, loopX: 46, loopY: 44, driftY: 75, baseRot: -18, phase: 0.2 },
      { delay: 160, dur: 1750, y0: vh * 0.44, dist: vw * 0.60, loopX: 38, loopY: 36, driftY: 55, baseRot: 24, phase: 1.7 },
      { delay: 90, dur: 2050, y0: vh * 0.62, dist: vw * 0.76, loopX: 52, loopY: 42, driftY: 65, baseRot: -10, phase: 3.1 },
    ];

    const start = performance.now();
    let frameId = 0;

    const animar = (ahora) => {
      let todasTerminaron = true;

      configs.forEach((cfg, i) => {
        const el = refs[i].current;
        if (!el) return;

        const elapsed = ahora - start - cfg.delay;
        if (elapsed < 0) {
          todasTerminaron = false;
          el.style.opacity = "0";
          return;
        }

        const t = Math.min(1, elapsed / cfg.dur);
        if (t < 1) todasTerminaron = false;

        const ease = 1 - Math.pow(1 - t, 2.8);
        const startX = esIzq ? vw + 40 : -72;

        const env = Math.exp(-Math.pow((t - 0.52) / 0.19, 2));
        const ondaX = Math.sin(t * Math.PI * 3.2 + cfg.phase) * cfg.loopX * env;
        const ondaY = -Math.cos(t * Math.PI * 3.2 + cfg.phase) * cfg.loopY * env + Math.sin(t * Math.PI * 2.2) * 18;

        const x = startX + dirNum * (cfg.dist * ease) + dirNum * ondaX;
        const y = cfg.y0 + ondaY + cfg.driftY * Math.pow(t, 1.5);

        const rotZ = dirNum * (cfg.baseRot + Math.sin(t * Math.PI * 3.6 + cfg.phase) * 32 + t * 38);
        const rotX = Math.sin(t * Math.PI * 4.4 + cfg.phase) * 28;
        const rotY = Math.cos(t * Math.PI * 3.1 + cfg.phase) * 24;
        const scale = 0.88 + Math.sin(t * Math.PI) * 0.14;

        let op = 1;
        if (t < 0.1) op = t / 0.1;
        else if (t > 0.64) op = Math.max(0, 1 - Math.pow((t - 0.64) / 0.36, 1.45));

        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotZ.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      });

      if (!todasTerminaron) {
        frameId = requestAnimationFrame(animar);
      } else {
        onFin();
      }
    };

    frameId = requestAnimationFrame(animar);
    return () => cancelAnimationFrame(frameId);
  }, [rafaga]);

  if (!rafaga) return null;
  const esIzq = rafaga.dir === "izq";
  const uid = rafaga.id;

  return (
    <div className="plumas-capa" aria-hidden="true">
      <svg ref={refs[0]} className="pluma-raf" viewBox="0 0 90 60" style={{ width: 72, height: 48 }}>
        <defs>
          <linearGradient id={`pAzul1-${uid}`} x1="0%" y1="30%" x2="100%" y2="70%">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="45%" stopColor="#0284c7" />
            <stop offset="82%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
        </defs>
        <g transform={esIzq ? "" : "scale(-1, 1) translate(-90, 0)"}>
          <path d="M84 14 L67 28 C58 24, 55 15, 51 11 L53 24 C45 18, 41 13, 35 12 L40 20 C27 12, 13 11, 5 18 C7 24, 15 33, 28 38 C39 42, 51 41, 61 36 L58 47 L66 39 C68 35, 69 31, 71 28 Z"
            fill={`url(#pAzul1-${uid})`} />
          <path d="M9 20 C24 28, 45 34, 65 29 C73 26, 79 20, 85 13" stroke="#e0f2fe" strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M18 19 L11 16 M27 23 L19 18 M37 26 L29 20 M24 31 L31 35 M36 34 L43 38 M48 33 L54 37" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeLinecap="round" fill="none" />
        </g>
      </svg>

      <svg ref={refs[1]} className="pluma-raf" viewBox="0 0 70 60" style={{ width: 44, height: 38 }}>
        <defs>
          <linearGradient id={`pRoja-${uid}`} x1="10%" y1="90%" x2="90%" y2="10%">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="55%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#fecaca" />
          </linearGradient>
        </defs>
        <g transform="rotate(28 35 30)">
          <path d="M10 50 L22 39 C19 32, 22 21, 30 13 L32 19 L38 9 C45 8, 52 10, 55 16 C54 25, 48 34, 38 40 L33 36 L29 44 C26 44, 23 42, 21 40 Z"
            fill={`url(#pRoja-${uid})`} />
          <path d="M9 51 C21 40, 35 27, 52 14" stroke="#fee2e2" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M27 33 L24 25 M35 26 L32 18 M42 21 L47 25" stroke="rgba(255,255,255,0.42)" strokeWidth="0.95" strokeLinecap="round" fill="none" />
        </g>
      </svg>

      <svg ref={refs[2]} className="pluma-raf" viewBox="0 0 80 60" style={{ width: 58, height: 44 }}>
        <defs>
          <linearGradient id={`pAzul2-${uid}`} x1="0%" y1="80%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>
        <g transform="rotate(-18 40 30)">
          <path d="M6 44 L23 36 C21 29, 27 20, 37 14 L38 20 L46 11 C57 8, 68 9, 74 15 C71 24, 62 33, 49 38 L44 34 L38 41 C33 41, 28 39, 25 36 Z"
            fill={`url(#pAzul2-${uid})`} />
          <path d="M5 45 C22 37, 45 27, 70 14" stroke="#dbeafe" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M31 31 L27 23 M42 26 L38 18 M54 20 L50 13 M47 29 L54 33" stroke="rgba(255,255,255,0.42)" strokeWidth="1" strokeLinecap="round" fill="none" />
        </g>
      </svg>
    </div>
  );
}

// ---------- FUNCIONES DE MONEDA Y SONIDO ----------
function aUSD(monto, moneda) {
  if (moneda === "USD") return monto;
  if (moneda === "ARS") return monto / TASAS_CAMBIO.USD_ARS;
  if (moneda === "BRL") return monto / TASAS_CAMBIO.USD_BRL;
  if (moneda === "PYG") return monto / TASAS_CAMBIO.USD_PYG;
  return monto;
}

function convertir(monto, desde, hacia) {
  if (desde === hacia) return monto;
  const usd = aUSD(monto, desde);
  if (hacia === "USD") return usd;
  if (hacia === "ARS") return usd * TASAS_CAMBIO.USD_ARS;
  if (hacia === "BRL") return usd * TASAS_CAMBIO.USD_BRL;
  if (hacia === "PYG") return usd * TASAS_CAMBIO.USD_PYG;
  return usd;
}

function formatear(monto, divisa) {
  const sim = MONEDAS[divisa]?.simbolo || divisa;
  const n = divisa === "USD" && monto < 20 && monto % 1 !== 0 ? Number(monto.toFixed(1)) : Math.round(monto);
  return `${sim} ${n.toLocaleString("es-AR")}`;
}

function costoEntrada(entrada, divisa, esLocal) {
  if (!entrada || entrada.gratis) return 0;
  const base = esLocal && entrada.local != null ? entrada.local : entrada.general;
  return convertir(base, entrada.moneda, divisa);
}

function textoEntrada(entrada, divisa) {
  if (!entrada || entrada.gratis) return "Entrada libre / gratuita";
  const gen = formatear(convertir(entrada.general, entrada.moneda, divisa), divisa);
  if (entrada.local != null) {
    const loc = formatear(convertir(entrada.local, entrada.moneda, divisa), divisa);
    return `${entrada.etqGeneral || "General"}: ${gen} · ${entrada.etqLocal || "Mercosur"}: ${loc}`;
  }
  if (entrada.etqGeneral) return `${entrada.etqGeneral}: ${gen}`;
  return gen;
}

function textoOficial(entrada) {
  if (!entrada || entrada.gratis) return "";
  const gen = formatear(entrada.general, entrada.moneda);
  if (entrada.local != null) return `Tarifa oficial: ${gen} / ${formatear(entrada.local, entrada.moneda)}`;
  return `Tarifa oficial: ${gen}`;
}

function reproducirCampanita() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const ahora = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ahora + i * 0.09);
      gain.gain.setValueAtTime(0.08, ahora + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + i * 0.09 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ahora + i * 0.09);
      osc.stop(ahora + i * 0.09 + 0.24);
    });
  } catch {
    // ignorar si el navegador bloquea audio
  }
}

function reproducirAleteo() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const ahora = ctx.currentTime;
    const durBuffer = 0.5;
    const bufferSize = Math.floor(ctx.sampleRate * durBuffer);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    // 3 batidos suaves de alas/plumas
    [0, 0.12, 0.24].forEach((offset, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filtro = ctx.createBiquadFilter();
      filtro.type = "bandpass";
      filtro.Q.value = 1.6;
      const baseFreq = 540 - idx * 70;
      filtro.frequency.setValueAtTime(baseFreq, ahora + offset);
      filtro.frequency.exponentialRampToValueAtTime(baseFreq + 360, ahora + offset + 0.07);
      filtro.frequency.exponentialRampToValueAtTime(280, ahora + offset + 0.16);

      const gain = ctx.createGain();
      const pico = 0.11 - idx * 0.025;
      gain.gain.setValueAtTime(0.001, ahora + offset);
      gain.gain.linearRampToValueAtTime(pico, ahora + offset + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + offset + 0.17);

      src.connect(filtro);
      filtro.connect(gain);
      gain.connect(ctx.destination);
      src.start(ahora + offset);
      src.stop(ahora + offset + 0.19);
    });
  } catch {
    // ignorar si el navegador bloquea audio
  }
}

function cargarGuardado() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignorar errores de almacenamiento
  }
  return {};
}

// ---------- BIENVENIDA EN PRIMER PLANO (SOLO PRIMERA VEZ) ----------
const POSES_BIENVENIDA = [
  "/fotos/asistente-posado.png",
  "/fotos/asistente-hablando.png",
  "/fotos/asistente-posado.png",
  "/fotos/asistente-hablando.png",
  "/fotos/asistente-hablando.png",
  "/fotos/asistente-sonriendo.png",
  "/fotos/asistente-sonriendo.png",
  "/fotos/asistente-hablando.png",
];

function BienvenidaTangara({
  t,
  nombreTurista, setNombreTurista,
  origen, setOrigen,
  dias, cambiarDias,
  personas, setPersonas,
  conChicos, setConChicos,
  adultos, setAdultos,
  ninos, setNinos,
  conMayores, setConMayores,
  movilidad, setMovilidad,
  hotel, setHotel,
  divisa, setDivisa,
  onCompletar,
}) {
  const [paso, setPaso] = useState(0);
  const [avisoForm, setAvisoForm] = useState("");

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const iv = setInterval(() => setPaso((p) => (p + 1) % POSES_BIENVENIDA.length), 340);
    return () => clearInterval(iv);
  }, []);

  const ingresar = (e) => {
    e.preventDefault();
    if (!nombreTurista.trim()) {
      setAvisoForm("Escribí al menos tu nombre así Capitán Tangará te saluda y personaliza tu viaje 😊");
      return;
    }
    setAvisoForm("");
    onCompletar("guiado");
  };

  return (
    <div className="bienvenida-capa" role="dialog" aria-modal="true" aria-labelledby="bienv-titulo">
      <div
        className="bienvenida-card bienvenida-onboarding"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(250,252,249,0.52) 0%, rgba(250,252,249,0.78) 46%, rgba(250,252,249,0.88) 100%), url(${FONDO_INICIO_ACUARELA})` }}
      >
        <img
          className="bienvenida-ave"
          src={POSES_BIENVENIDA[paso]}
          alt="Capitán Tangará dándote la bienvenida"
        />
        <h2 id="bienv-titulo">¡Bienvenido a Iguazú Explora!</h2>
        <p>
          Soy el <strong>Capitán Tangará</strong>, tu anfitrión en la selva misionera. Acá vas a poder armar tu itinerario por Argentina, Brasil y Paraguay con tiempos reales, mapas ilustrados, agenda cultural y el clima al día.
        </p>
        <p className="bienvenida-preg">Contame un poco de tu viaje para personalizar toda la app:</p>

        <form className="bienvenida-form" onSubmit={ingresar}>
          <div className="b-campo">
            <label htmlFor="b-nombre">{t.nombre} *</label>
            <input
              id="b-nombre"
              type="text"
              placeholder="Ej: Sofía Gómez"
              autoComplete="name"
              value={nombreTurista}
              onChange={(e) => { setNombreTurista(e.target.value); if (e.target.value.trim()) setAvisoForm(""); }}
            />
          </div>

          <div className="b-campo">
            <label htmlFor="b-origen">{t.origen}</label>
            <input
              id="b-origen"
              type="text"
              placeholder={t.origenPh}
              value={origen}
              onChange={(e) => setOrigen(e.target.value)}
            />
          </div>

          <div className="b-fila-2">
            <div className="b-campo">
              <label htmlFor="b-dias">{t.dias}</label>
              <select id="b-dias" value={dias} onChange={(e) => cambiarDias(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} {n === 1 ? "día" : "días"}</option>)}
              </select>
            </div>
            <div className="b-campo">
              <label htmlFor="b-personas">{t.personas}</label>
              <input
                id="b-personas"
                type="number"
                min={conChicos ? 2 : 1}
                max="50"
                value={personas}
                onChange={(e) => {
                  const p = Math.min(50, Math.max(conChicos ? 2 : 1, Math.floor(Number(e.target.value)) || 1));
                  setPersonas(p);
                  if (conChicos) {
                    const nk = Math.min(Math.max(1, ninos), p - 1);
                    setNinos(nk);
                    setAdultos(p - nk);
                  } else {
                    setAdultos(p);
                    setNinos(0);
                  }
                }}
              />
            </div>
          </div>

          <div className="grupo-checks">
            <label className={`check-pill ${conChicos ? "activo" : ""}`}>
              <input
                type="checkbox"
                checked={conChicos}
                onChange={(e) => {
                  const v = e.target.checked;
                  setConChicos(v);
                  if (v) {
                    const p = Math.max(2, personas);
                    const nk = Math.min(Math.max(1, ninos || 1), p - 1);
                    setPersonas(p);
                    setNinos(nk);
                    setAdultos(p - nk);
                  } else {
                    setAdultos(personas);
                    setNinos(0);
                  }
                }}
              />
              <span>{t.conChicos}</span>
            </label>

            {conChicos && (
              <div className="desglose-chicos">
                <div>
                  <label htmlFor="b-adultos">Adultos</label>
                  <input
                    id="b-adultos"
                    type="number"
                    min="1"
                    max={Math.max(1, personas - 1)}
                    value={adultos}
                    onChange={(e) => {
                      const a = Math.min(Math.max(1, personas - 1), Math.max(1, Math.floor(Number(e.target.value)) || 1));
                      setAdultos(a);
                      setNinos(Math.max(1, personas - a));
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="b-ninos">Niños</label>
                  <input
                    id="b-ninos"
                    type="number"
                    min="1"
                    max={Math.max(1, personas - 1)}
                    value={ninos}
                    onChange={(e) => {
                      const k = Math.min(Math.max(1, personas - 1), Math.max(1, Math.floor(Number(e.target.value)) || 1));
                      setNinos(k);
                      setAdultos(Math.max(1, personas - k));
                    }}
                  />
                </div>
              </div>
            )}

            <label className={`check-pill ${conMayores ? "activo" : ""}`}>
              <input
                type="checkbox"
                checked={conMayores}
                onChange={(e) => setConMayores(e.target.checked)}
              />
              <span>{t.conMayores}</span>
            </label>
          </div>

          <div className="b-campo">
            <label htmlFor="b-movilidad">{t.movilidad}</label>
            <select id="b-movilidad" value={movilidad} onChange={(e) => setMovilidad(e.target.value)}>
              <option value="no">{t.movNo}</option>
              <option value="si">{t.movSi}</option>
            </select>
          </div>

          <div className="b-fila-2">
            <div className="b-campo">
              <label htmlFor="b-hotel">{t.hotel}</label>
              <input
                id="b-hotel"
                type="text"
                placeholder="Nombre del hotel"
                value={hotel}
                onChange={(e) => setHotel(e.target.value)}
              />
            </div>
            <div className="b-campo">
              <label htmlFor="b-divisa">Moneda</label>
              <select id="b-divisa" value={divisa} onChange={(e) => setDivisa(e.target.value)}>
                {Object.entries(MONEDAS).map(([codigo, m]) => <option key={codigo} value={codigo}>{codigo} ({m.simbolo})</option>)}
              </select>
            </div>
          </div>

          {avisoForm && <p className="aviso-nombre" role="alert">{avisoForm}</p>}

          <div className="bienvenida-botones">
            <button type="submit" className="b-btn si">
              🧭 Comenzar mi viaje →
            </button>
            <button type="button" className="b-btn no" onClick={() => onCompletar("libre")}>
              Omitir y explorar por mi cuenta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------- CHAT INTERACTIVO CON CAPITÁN TANGARÁ ----------
function ChatTangara({ abierto, onCerrar, ctx, sonar }) {
  const { primerNombre } = ctx;
  const [mensajes, setMensajes] = useState([
    {
      id: 1,
      de: "bot",
      texto: `¡Hola${primerNombre ? ` ${primerNombre}` : ""}! Soy el Capitán Tangará 🦜. Elegí una pregunta rápida abajo o escribime lo que necesites sobre Iguazú y las Tres Fronteras.`,
    },
  ]);
  const [entrada, setEntrada] = useState("");
  const [pose, setPose] = useState("/fotos/asistente-posado.png");
  const finRef = useRef(null);

  useEffect(() => {
    if (abierto) finRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, abierto]);

  if (!abierto) return null;

  const preguntar = (textoPregunta) => {
    const limpia = textoPregunta.trim();
    if (!limpia) return;
    const resp = responderTangara(limpia, ctx);
    setMensajes((prev) => [
      ...prev,
      { id: Date.now(), de: "user", texto: limpia },
      { id: Date.now() + 1, de: "bot", texto: resp },
    ]);
    setEntrada("");
    sonar();
    setPose("/fotos/asistente-hablando.png");
    window.setTimeout(() => setPose("/fotos/asistente-sonriendo.png"), 450);
    window.setTimeout(() => setPose("/fotos/asistente-posado.png"), 1100);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    preguntar(entrada);
  };

  return (
    <div className="chat-capa" role="dialog" aria-modal="true" aria-label="Chat con Capitán Tangará" onClick={onCerrar}>
      <div className="chat-caja" onClick={(e) => e.stopPropagation()}>
        <div className="chat-cab">
          <div className="chat-cab-info">
            <img src={pose} alt="Capitán Tangará" className="chat-avatar" />
            <div>
              <strong>Capitán Tangará</strong>
              <small>Asistente turístico local · En línea</small>
            </div>
          </div>
          <button type="button" className="chat-cerrar" onClick={onCerrar} aria-label="Cerrar chat">✕</button>
        </div>

        <div className="chat-mensajes">
          {mensajes.map((m) => (
            <div key={m.id} className={`chat-burbuja ${m.de}`}>
              {m.texto}
            </div>
          ))}
          <div ref={finRef} />
        </div>

        <div className="chat-faqs" aria-label="Preguntas frecuentes">
          {FAQS_TANGARA.map((f) => (
            <button key={f.id} type="button" className="chat-faq-btn" onClick={() => preguntar(f.pregunta)}>
              {f.label}
            </button>
          ))}
        </div>

        <form className="chat-form" onSubmit={onSubmit}>
          <input
            type="text"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            placeholder="Escribí tu pregunta acá..."
            aria-label="Escribí tu pregunta para Capitán Tangará"
          />
          <button type="submit" disabled={!entrada.trim()}>Enviar</button>
        </form>

        <a
          className="chat-wa"
          target="_blank"
          rel="noopener noreferrer"
          href={armarLinkWhatsAppGuia(`¡Hola Alan!${primerNombre ? ` Soy ${primerNombre}.` : ""} Vengo del chat de Capitán Tangará en App Iguazú y quería consultarte:`)}
        >
          💬 Hablar directo con Alan por WhatsApp
        </a>
      </div>
    </div>
  );
}

// ---------- COMPONENTES AUXILIARES ----------
function CapitanTangara({ modo, setModo, volando, mensaje, inline = false, botonesRapidos = null, onAbrirChat }) {
  const [cuadro, setCuadro] = useState(0);
  useEffect(() => {
    if (!volando) return;
    const iv = setInterval(() => setCuadro((c) => (c === 0 ? 1 : 0)), 130);
    return () => clearInterval(iv);
  }, [volando]);

  if (modo === "libre") {
    if (!inline) {
      return (
        <button type="button" className="tangara-mini" onClick={onAbrirChat}
          aria-label="Chatear con Capitán Tangará" title="Preguntarle al Capitán Tangará">
          <img src="/fotos/asistente-posado.png" alt="Capitán Tangará" />
          <span>💬 Preguntar</span>
        </button>
      );
    }
    return null;
  }

  const imgActual = !volando
    ? "/fotos/asistente-posado.png"
    : cuadro === 0
      ? "/fotos/asistente-vuelo-1.png"
      : "/fotos/asistente-vuelo-2.png";

  return (
    <aside className={`tangara-posado ${volando ? "volando" : ""} ${inline ? "en-bloque" : "esquina"}`} aria-live="polite">
      <div className="tangara-globo">
        <div className="tangara-cab">
          <strong>🦜 Capitán Tangará</strong>
          <button type="button" className="tangara-cerrar" onClick={() => setModo("libre")} aria-label="Minimizar asistente" title="Explorar por mi cuenta">✕</button>
        </div>
        <p>{mensaje}</p>
        {botonesRapidos && (
          <div className="tangara-acciones tangara-rapidos">
            {botonesRapidos.map((b) => (
              <button key={b.id} type="button" className={`t-btn ${b.activo ? "si" : "no"}`} onClick={b.onClick}>
                {b.label}
              </button>
            ))}
          </div>
        )}
        <div className="tangara-acciones">
          <button type="button" className="t-btn si" onClick={onAbrirChat}>
            💬 Preguntarle al Capitán
          </button>
        </div>
      </div>
      <img className="tangara-ave" src={imgActual} alt="Capitán Tangará" onClick={onAbrirChat} style={{ cursor: "pointer" }} />
    </aside>
  );
}

function Foto({ src, alt, className }) {
  const [falla, setFalla] = useState(false);
  if (falla) return <div className={`${className} foto-fallback`} role="img" aria-label={alt} />;
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFalla(true)} />;
}

function ImagenRespaldo({ src, respaldo, alt, className, fallback = null }) {
  const [etapa, setEtapa] = useState(0);
  if (etapa === 2 || (!src && !respaldo)) return fallback;
  const actual = etapa === 0 ? src : respaldo;
  if (!actual) return fallback;
  return (
    <img
      src={actual}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (etapa === 0 && respaldo && respaldo !== src) setEtapa(1);
        else setEtapa(2);
      }}
    />
  );
}

const FONDO_INICIO_ACUARELA = "data:image/webp;base64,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";

const ICONOS_MEDALLON = {
  ar: "data:image/webp;base64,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",
  br: "data:image/webp;base64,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",
  py: "data:image/webp;base64,UklGRigMAABXRUJQVlA4IBwMAABQLgCdASpwAHAAPnUwk0YkoyGhMlQOEJAOiWQNtCT/K1jfFz9FPy32zd3uF3x/SJ/cd3n5mfOU9Jv+Z34vefP87ajnCj8n4K+Vn6L+48O+Iv3p449+8u1hVpxchXo5aMXrf2D2YDDR/LizjwlWP949hepgJ25tkWHT+h6esOg3iRElL4odMCXXz08wueu6iBJ+0FKbLh60PX11Ew8QynU9Sxh0yMirEna6AWOvoK0OJ7sKEm3I4HP3Dqg59E3fl9DCd1iuXDwDFdahzXEYG/eF09of1TZlr7NMMoFzrIJ/KKyQ++spW4zU9bodRpbUwzPl2NSMwnD8un/eL5a9/eAKp5I6t5sTwu1/G7mP9aR25PF/KHHWFu568geqSfNN3WkFnWw58L7iMb8ponGp1j4WWIWFBvHYs6h2dxsajJrc0hXW3/n7OxgD4T06cco8BTB2Plpe2lz1a1wrh0GAoznMfv8yQ1lDevPb/IsPgHIcBY6nP/jCbEd12uUAAP7+J5M4i19CgTbwa+aJt2QB2GUaY8PG4zGbZjcL0qhufJ90Ryh04jR1I1+Kfhr4PAJ7SVEXOXZ6S0t2HY/jOOniVKmOJWo4mFDX6ZXjvVWRu2/l/sfu70UNuz6LstJS9pi0/bVSjXO8+jDosc8Evw7GF9wZKgeDqBrzqo14usIahk9ohewpkW4kPnbz1IjO+Elgbfb20UQ+Rv0Y3O73IZsoC7cXqWdl3naQZFqJkRLEukAYDbcsmNKc7FAeYKANzA9jMdeCMXeqjCYt8zil4OwLDlgQ2IFYYBx17xb39+vHKuRFnYZ1342PAC0P6PuoBS/3/gUzmKo5MLZKdLnfVo8OF6t5pDNENA+uJXr3Ze+/9hMUphXgUPDpPIF4YutXi4jF07F1uO638Fj1eNYBYZacg2MYQj/7jegIVISgIE2KVJij7Alsln2Yh+xZ3xFdjMa3lDxkmhaojS69UxvlF+WmFdS5codTENAeDQIyPxKZ+spHKb8zasy1jaxzCJ5X+cDFh0tXN4Bk410RjjlaeI2w9W5+JoWfPy5+uognXNZZyRrV2RJTl9VJ5/1njPvPsHmzhLzFLglzM/rNsF0XRfFVWTrvK5Q51CoHCOuuBkYN61PYPdg9uvX3zmz4t/tDFhymHCGLIAtOb6h7QF2xbePJLkRMsLqxntg+jvPBr10fKbonbm/iRqlMpHX8WI3udA8W3N5GDlnZynKEzLZx8lJlkJARWouVHonu4LogBqkrdaPMToAqafi27MODAfbOIrm97ECYn7b+FHhVZpdqlCVXSbucbRTpgr/a13/C7TB2744V5uEoGIYKIDTAMjqzUdvc2DyT3WqH0cGj7FXOmJAOHq9OlUE3tsHR2qEBt3a2V9v9eQcrhIFHwNvJc9AV1Ic5lnI3aWCc2N31I/ZNcLf3EobINqeZJDesbmZux3SB+oCBXiLrq+uEMQXEiEruxTFjlk1lagaDa/JlZ6UrxHJ//eKTanJLGMekDzIAv4a2kcfHZeMy/X61Y6qIfTtEryTPeqQ4wn+9rh5eEUbd5ZmXJ+S585+AwO+A/zKtIJ9hPrsXzPRjy0+R2vizOcQy6Q8oBxkp72Se5ySNMucdUC+9Vf8SvZ+VVhF3FsAHIB8BrF+l9AddXVQe7VJAYMLezXEN8DMuGoArW3LbjPgi3Kmp9GGxQprnUHrvYqnOQCed3umXtg0unIoQAdi3Bd12Bo0AwQb1twRufJn7LUpgGzgF5fiEFkbxn+LIvfqkVFm3eSHAwJ1X48K8FE0r5c9IJigTaW9IboIguFs8qS7FlOngFLar7v8jnbUdYDX9HwBGLeuEROnKcuFzY9U1ujhlbpOIR6CIWOPhRr8MuVO79l7r3+nRmhIR1VLnMmedHlSYYe8XgD0ukUTbqzv0sxTI1un4/DN0PHBJyrmDO5KmM3Ko+ExJvaRKAJtfA2DhGChZMRCT5hIDBOLn3Xe4+HCzaY0IGq7J2TMpvVjJ5M2vKlmwK4REUwvrqgYYTy2cjSk9/jr3n/AszPZu+EO7Ww7KJfHat5ou40/dSF0t0vA4n5Jnv4BzsZ8L2/S3dLaXeKnRneIJCSnl87LJGvHGThd9k1sJr15Q4Os53fRFz4wggenp82RnE0sb/+B0DE/GyKvg6lLd6DIXEaGC5ENxPaItW5V5rDE8QAOb3rBODJ8l/ow4tzHRCJ9uqZLFzVrxuUObtVzAOna/S8Da7kyg1J/Yax528LSP8fSiOU1sDoPZEdPwdUFo/TtrtGMtwZA1Nm0Frdrb4r02216R9kJbWqBhmENCjGOHAxIkDwuOOc+5WKIvH4b6MFyy0TQinVma5NgtLWN7i4dHUaGjFhcwra/v2yHOcR49sz1yBFMyEh/8hI9qAodPQ73z2e3nUcacALrfF5B8taiO+itcV0c96sBfrcqfXyFGTAJkLKANAqAhlukrCG/wzFBjv14TVhmnpwMxGsyZ9bAlQMOaMZz7LnDK1h1g2uqpciEjaaxkOdNwr1nzfdMMJ9+XAf9V1nXqKYWbzV/fVdTV53/cmfPPxt6XpBLdySNTt/NwGo+hV+Y1HbkkBRVMBM8d1BSIp+hjLsVaTlba/9Y9bAv66EbwP+ys4cwYqdZUOP9rFzzQTpr2oNi5dJWpJtAGK7/JRCyB3AtBPtGudPInHBQocVI/PxaiBHTuINvvEB1lzRBzkjCqMmqhj/O7yoVDUONoMwhj/57MqKTrWXvSWGAyExQpzOpr8Q00Km/j5BrRRGNjeR6qMoXs/4795b/6TF0tRMlhpIYOxdJMIO5KtJdZbfHf7ScZgZsZODitzF+Cd1pKgUMALQ2gHJOM7PTi3eqm+Ntp5O9esdfauKZApK06/GmrIc26SrCcom3YbdUTb56tf7ARbK87k+5SDVFDyM67joq27RekXRe9R6c4sNvR31ZFwDcL0g8ads4xHLn4heRw90w99i79zcZ+e/pdQdztmkym4b5/XhJZ+LPX7nlAgkm+xHIZNnRGbsYd24K8L8/wChbAH5EQK0Oidq/fu4Jwf0wucZtQSYK97o0XK/zucv/k6prQgjYf6EPC+IdMN3ZLviD+d2A0/Osi4rJSrmUH1Q9HEuS09tl4CEmZdOrHVufbgywJ3HinR4mF3XWAbD11QPcYLhKkcpSfPzNq6tunJlGoWTmR7zR4zLcad4fdR599H/ubdcWXYAyiahOUicql8beBTnsE0VBmMKsmtVwbojtyyulzpQt1eMGGZD3g1FOL1vgnEgOgUsgF6+Yb71Bb0/6cIMMPV6WojsyXUNzEMYdhTCWuFIlV3a7IDhO5MwCcBnK5QLwdXttW1C5oNv5o2nLTAyOdqFhXfMfNMzsT3/rzr1W8Vir0V9rJIv9ZCBd21BRqj6icDnh/PABju3PuAJtBiC+aLCQ69qA24yPNOmBCfT5hfJGI2tXO5DWIAuSEzU/sHUVpXDeR+A3lJV8fSCIoUNmuVu8NzOfetEc7JtJ13JKNJY4qXSfWrAmNa1Ha7Kk4e0oonp7q8+StCqw9bR3iJpLIHj/iS3GdY5XejZz3MtH1Wgy4QOvegjtPGsD41vA7RqGocDgvGvzRziByzUPWTGlaj5IvGpGrrX5QgnzTHM8X3xQ2n5IrLHE6xPLO7D5airTBf018S2BKBDuQoH04O5fft00Qddza6qqs6W2hl4Rl9MvQcM554HPfAItXVAzKG1ebG5T5/cb+gs5D2o+8GBC/myluFws30fZT2q/O7s9T9496Evhq6VDOE14MWAsNQ6HsVZ8nDBk/BuhfuJboTzohuVkIjLBL1YXOOxBrcGh1EieFJUQLdgYqn4LDmBFi8iqOjybcebdtlEJRDP9nqgwxoRSwjt2AsOo4Y0zRwNnoAHMxt+A5J9+45IBAboKb/iykDDFPilNJDzSp+8LhmlLQusDPHoN1R47s+CGQLfyQx6bLD3RVKiKA4jRimxT0Mg0RfQxWhJrRKKSBW784Az2YYIO8vZ+J6mmQKFmci1/EbCWtKUfgoaji8X7l5eU1I47Up4N/u0ephUI0Fj5Tley7JYCKngg0DyYZPR1dMvF8HauCjhrmgDgDwHq/HPhUDto0pLEQOJSAeOjwb4N4ZYIHaLm4gieKF082iIAGzgAA",
  accesible: "data:image/webp;base64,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",
  aventura: "data:image/webp;base64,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",
};

function MedallonAcuarela({ tipo, alt }) {
  return (
    <img
      src={ICONOS_MEDALLON[tipo]}
      alt={alt}
      className="medallon-acuarela-img"
    />
  );
}

function BarraResumen({ foto, nombre, meta, tags, conectado, abierto, onClick }) {
  return (
    <button type="button" className="barra-act" aria-expanded={abierto} onClick={onClick}>
      <Foto className="barra-miniatura" src={foto} alt={nombre} />
      <span className="barra-texto">
        <span className="barra-titulo">
          <span className="barra-nombre">{nombre}</span>
          {conectado && <span className="badge-conectado">Conectada ✓</span>}
        </span>
        <span className="barra-meta">{meta}</span>
        {tags && tags.length > 0 && (
          <span className="tags-fila">
            {tags.map((tg) => (
              <span key={tg} className="tag-chip">{tg}</span>
            ))}
          </span>
        )}
      </span>
      <span className="barra-flecha" aria-hidden="true">
        <b>{abierto ? "▲" : "▼"}</b>
        <span>{abierto ? "Cerrar" : "Ver"}</span>
      </span>
    </button>
  );
}

function Deslizable({ etiqueta = "article", className = "", onConectar, deshabilitado, children }) {
  const [dx, setDx] = useState(0);
  const [arrastrando, setArrastrando] = useState(false);
  const inicioX = useRef(0);
  const Tag = etiqueta;

  const onPointerDown = (e) => {
    if (deshabilitado || e.target.closest("button, select, input, a")) return;
    inicioX.current = e.clientX;
    setArrastrando(true);
  };
  const onPointerMove = (e) => {
    if (!arrastrando) return;
    const diff = Math.max(0, Math.min(130, e.clientX - inicioX.current));
    setDx(diff);
  };
  const terminar = () => {
    if (!arrastrando) return;
    if (dx >= 85 && !deshabilitado) onConectar();
    setArrastrando(false);
    setDx(0);
  };

  return (
    <Tag
      className={`${className} deslizable ${!deshabilitado ? "puede" : ""} ${arrastrando ? "arrastrando" : ""}`}
      style={{ transform: dx ? `translateX(${dx * 0.25}px)` : undefined }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={terminar}
      onPointerCancel={terminar}
    >
      {children}
      {!deshabilitado && (
        <div className="swipe" aria-hidden="true">
          <div className="swipe-fill" style={{ width: `${Math.min(100, (dx / 85) * 100)}%` }} />
          <span>{dx >= 85 ? "¡Soltá para conectar!" : "Deslizá → para conectar"}</span>
        </div>
      )}
    </Tag>
  );
}

const esVideoUrl = (u = "") => /\.(mp4|webm|mov)(\?|$)/i.test(u);

function Carrusel({ fotos = [], videos = [], nombre, onCambioFoto }) {
  const medios = [...fotos, ...videos].map((u) =>
    typeof u === "string" ? { src: u, tipo: esVideoUrl(u) ? "video" : "foto" } : u
  );
  const [idx, setIdx] = useState(0);
  const [vista, setVista] = useState("mazo"); // "mazo" (3D coverflow fan) | "grilla" (editorial grid)
  const [pausado, setPausado] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const touchX = useRef(0);

  useEffect(() => {
    if (!onCambioFoto) return;
    const m = medios[idx];
    if (m && m.tipo === "foto") onCambioFoto(m.src);
  }, [idx]);

  useEffect(() => {
    if (medios.length <= 1 || pausado || abierto || vista !== "mazo") return;
    if (medios[idx]?.tipo === "video") return;
    const iv = setInterval(() => setIdx((i) => (i + 1) % medios.length), 5000);
    return () => clearInterval(iv);
  }, [medios.length, pausado, abierto, vista, idx]);

  if (!medios.length) return <div className="carrusel car-vacio">Sin fotos</div>;
  const prev = (e) => { e?.stopPropagation(); setIdx((i) => (i - 1 + medios.length) % medios.length); };
  const next = (e) => { e?.stopPropagation(); setIdx((i) => (i + 1) % medios.length); };

  const relOffset = (i) => {
    const n = medios.length;
    let d = i - idx;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const onDeckDown = (e) => {
    if (e.target.closest("button")) return;
    touchX.current = e.clientX;
  };
  const onDeckUp = (e) => {
    if (!touchX.current) return;
    const dx = e.clientX - touchX.current;
    touchX.current = 0;
    if (Math.abs(dx) > 40) {
      if (dx < 0) next();
      else prev();
    }
  };

  const actual = medios[idx] || medios[0];

  return (
    <div className="deck-wrap" onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}>
      <div className="deck-bar">
        <div className="deck-modos" role="tablist" aria-label="Vista de galería">
          <button
            type="button"
            role="tab"
            aria-selected={vista === "mazo"}
            className={`deck-modo-btn ${vista === "mazo" ? "activo" : ""}`}
            onClick={() => setVista("mazo")}
          >
            ✦ Mazo 3D
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={vista === "grilla"}
            className={`deck-modo-btn ${vista === "grilla" ? "activo" : ""}`}
            onClick={() => setVista("grilla")}
          >
            ⊞ Grilla
          </button>
        </div>
        <span className="deck-cont">{idx + 1} / {medios.length}</span>
      </div>

      {vista === "grilla" ? (
        <div className="deck-grilla">
          {medios.map((m, i) => (
            <button
              key={m.src + i}
              type="button"
              className={`deck-tile ${i === idx ? "activa" : ""}`}
              onClick={() => { setIdx(i); setVista("mazo"); }}
            >
              {m.tipo === "video" ? (
                <>
                  <video src={m.src} muted playsInline preload="metadata" className="deck-media" />
                  <span className="deck-play" aria-hidden="true">▶</span>
                </>
              ) : (
                <img src={m.src} alt={`${nombre} ${i + 1}`} className="deck-media" loading="lazy" />
              )}
              <span className="deck-tile-num">0{i + 1}</span>
            </button>
          ))}
        </div>
      ) : (
        <div
          className="deck-escena"
          onPointerDown={onDeckDown}
          onPointerUp={onDeckUp}
        >
          {medios.map((m, i) => {
            const off = relOffset(i);
            const abs = Math.abs(off);
            const visible = abs <= 2;
            const tx = off * 54;
            const sc = off === 0 ? 1 : abs === 1 ? 0.84 : 0.68;
            const op = !visible ? 0 : off === 0 ? 1 : abs === 1 ? 0.82 : 0.48;
            const z = 10 - abs;
            const rot = off * -4;
            return (
              <div
                key={m.src + i}
                className={`deck-card ${off === 0 ? "centro" : ""}`}
                style={{
                  transform: `translate3d(calc(-50% + ${tx}px), -50%, 0) scale(${sc}) rotate(${rot}deg)`,
                  opacity: op,
                  zIndex: z,
                  pointerEvents: visible ? "auto" : "none",
                }}
                onClick={() => {
                  if (off === 0) setAbierto(true);
                  else setIdx(i);
                }}
              >
                {m.tipo === "video" ? (
                  <>
                    <video
                      src={m.src}
                      muted
                      loop
                      playsInline
                      autoPlay={off === 0}
                      className="deck-media"
                    />
                    <span className="deck-play" aria-hidden="true">▶ Video</span>
                  </>
                ) : (
                  <img src={m.src} alt={`${nombre} ${i + 1}`} className="deck-media" />
                )}
                {off === 0 && (
                  <div className="deck-card-pie" onClick={(e) => e.stopPropagation()}>
                    <span>0{i + 1}</span>
                    <button type="button" className="deck-ampliar" onClick={() => setAbierto(true)}>Ampliar ⤢</button>
                  </div>
                )}
              </div>
            );
          })}
          {medios.length > 1 && (
            <>
              <button type="button" className="deck-flecha prev" onClick={prev} aria-label="Anterior">‹</button>
              <button type="button" className="deck-flecha next" onClick={next} aria-label="Siguiente">›</button>
            </>
          )}
        </div>
      )}

      {medios.length > 1 && vista === "mazo" && (
        <div className="deck-dots" aria-hidden="true">
          {medios.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`deck-dot ${i === idx ? "activo" : ""}`}
              onClick={() => setIdx(i)}
            />
          ))}
        </div>
      )}

      {abierto && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setAbierto(false)}>
          <span className="lb-cont">{idx + 1} / {medios.length}</span>
          <button type="button" className="lb-cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar">✕</button>
          {medios.length > 1 && <button type="button" className="lb-btn prev" onClick={prev} aria-label="Anterior">‹</button>}
          {actual.tipo === "video" ? (
            <video className="lb-img" src={actual.src} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
          ) : (
            <img className="lb-img" src={actual.src} alt={`${nombre} ${idx + 1}`} onClick={(e) => e.stopPropagation()} />
          )}
          {medios.length > 1 && <button type="button" className="lb-btn next" onClick={next} aria-label="Siguiente">›</button>}
        </div>
      )}
    </div>
  );
}

function FondoAtractivoDinamico({ src, modoClaro }) {
  const [estado, setEstado] = useState("cargando");

  useEffect(() => {
    if (!src) { setEstado("vacio"); return; }
    setEstado("cargando");
  }, [src]);

  if (!src || estado === "error") return null;

  return (
    <div className={`fondo-atractivo-capa ${estado === "listo" ? "visible" : ""} ${modoClaro ? "claro" : ""}`} aria-hidden="true">
      {!modoClaro && <div className="fondo-atractivo-halo" />}
      <img
        key={src}
        src={src}
        alt=""
        className="fondo-atractivo-img"
        onLoad={() => setEstado("listo")}
        onError={() => setEstado("error")}
      />
    </div>
  );
}

const TX_INICIO = {
  es: {
    locale: "es-AR",
    hola: "¡Hola, explorador!",
    globoNombre: (n) => `¡Hola ${n}! Aventuras te esperan hoy`,
    globo: "¡Aventuras te esperan hoy!",
    preguntar: "💬 Tocá para preguntarme",
    tituloChat: "Hablar con el Capitán Tangará",
    clima: (min, max, cielo) => `Iguazú hoy: ${min}° / ${max}° · ${cielo}`,
    climaCargando: "Consultando clima en Iguazú...",
    climaError: "Clima no disponible por ahora",
    climaVerMas: "Hora a hora",
    climaMin: "Minimizar",
    climaAhora: "Ahora",
    climaSensacion: "Sensación",
    climaHumedad: "Humedad",
    climaLluvia: "Lluvia",
    climaViento: "Viento",
    cielo: { despejado: "Soleado", parcial: "Parcialmente nublado", nublado: "Nublado", niebla: "Niebla", lluvia: "Lluvia", tormenta: "Tormenta" },
    cataratas: "Cataratas abiertas · Caudal normal",
    horario: "Horario de ingreso del Parque: 08:00 a 18:00 hs",
    cta: "INGRESAR A LOS PASEOS →",
    enViaje: (n) => `${n} en tu viaje`,
    agenda: { t: "AGENDA CULTURAL", s: "Eventos, ferias y música" },
    mapas: { t: "MAPAS ILUSTRADOS", s: "Recorridos en acuarela" },
    colab: { t: "COLABORADORES", s: "Hoteles, guías y más" },
    guia: { t: "INFO Y CONTACTO", s: "Consultas por WhatsApp" },
  },
  pt: {
    locale: "pt-BR",
    hola: "Olá, explorador!",
    globoNombre: (n) => `Olá ${n}! Aventuras te esperam hoje`,
    globo: "Aventuras te esperam hoje!",
    preguntar: "💬 Toque para me perguntar",
    tituloChat: "Falar com o Capitão Tangará",
    clima: (min, max, cielo) => `Iguaçu hoje: ${min}° / ${max}° · ${cielo}`,
    climaCargando: "Consultando o clima em Iguaçu...",
    climaError: "Clima indisponível por enquanto",
    climaVerMas: "Hora a hora",
    climaMin: "Minimizar",
    climaAhora: "Agora",
    climaSensacion: "Sensação",
    climaHumedad: "Umidade",
    climaLluvia: "Chuva",
    climaViento: "Vento",
    cielo: { despejado: "Ensolarado", parcial: "Parcialmente nublado", nublado: "Nublado", niebla: "Neblina", lluvia: "Chuva", tormenta: "Tempestade" },
    cataratas: "Cataratas abertas · Vazão normal",
    horario: "Horário de entrada do Parque: 08:00 às 18:00 h",
    cta: "ENTRAR NOS PASSEIOS →",
    enViaje: (n) => `${n} na sua viagem`,
    agenda: { t: "AGENDA CULTURAL", s: "Eventos, feiras e música" },
    mapas: { t: "MAPAS ILUSTRADOS", s: "Roteiros em aquarela" },
    colab: { t: "PARCEIROS", s: "Hotéis, guias e mais" },
    guia: { t: "INFO E CONTATO", s: "Consultas pelo WhatsApp" },
  },
  en: {
    locale: "en-US",
    hola: "Hello, explorer!",
    globoNombre: (n) => `Hello ${n}! Adventures await you today`,
    globo: "Adventures await you today!",
    preguntar: "💬 Tap to ask me",
    tituloChat: "Talk to Captain Tangará",
    clima: (min, max, cielo) => `Iguazú today: ${min}° / ${max}° · ${cielo}`,
    climaCargando: "Checking the weather in Iguazú...",
    climaError: "Weather not available right now",
    climaVerMas: "Hourly",
    climaMin: "Minimize",
    climaAhora: "Now",
    climaSensacion: "Feels like",
    climaHumedad: "Humidity",
    climaLluvia: "Rain",
    climaViento: "Wind",
    cielo: { despejado: "Sunny", parcial: "Partly cloudy", nublado: "Cloudy", niebla: "Fog", lluvia: "Rain", tormenta: "Storm" },
    cataratas: "Falls open · Normal water flow",
    horario: "Park entry hours: 08:00 to 18:00",
    cta: "EXPLORE THE TOURS →",
    enViaje: (n) => `${n} in your trip`,
    agenda: { t: "CULTURAL EVENTS", s: "Events, fairs and music" },
    mapas: { t: "ILLUSTRATED MAPS", s: "Watercolor routes" },
    colab: { t: "PARTNERS", s: "Hotels, guides and more" },
    guia: { t: "INFO & CONTACT", s: "Questions via WhatsApp" },
  },
};

const iconoClimaHoy = (code) => {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "⛅";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 95) return "⛈️";
  if (code >= 51 && code <= 82) return "🌧️";
  return "🌤️";
};

const cieloDeHoy = (code, c) => {
  if (code === 0) return c.despejado;
  if (code <= 2) return c.parcial;
  if (code === 3) return c.nublado;
  if (code === 45 || code === 48) return c.niebla;
  if (code >= 95) return c.tormenta;
  if (code >= 51 && code <= 82) return c.lluvia;
  return c.parcial;
};

function PantallaInicio({
  primerNombre,
  clima,
  climaDetalle,
  climaEstado,
  onNavegar,
  onAbrirChat,
  cantidadCarrito,
  modoClaro,
  idioma = "es",
  controles = null,
}) {
  const [climaExpandido, setClimaExpandido] = useState(false);
  const tx = TX_INICIO[idioma] || TX_INICIO.es;
  const fecha = new Date().toLocaleDateString(tx.locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hoyTexto = idioma === "en" ? fecha : fecha.replace(",", "");

  const climaHoy = climaEstado === "listo" && clima?.[0] ? clima[0] : null;
  const tempActual = climaDetalle?.actual?.temp ?? climaHoy?.max;
  const codeActual = climaDetalle?.actual?.code ?? climaHoy?.code;
  const textoClima = climaHoy
    ? `${tempActual}°C · ${cieloDeHoy(codeActual, tx.cielo)} (${climaHoy.min}° / ${climaHoy.max}°)`
    : climaEstado === "error" ? tx.climaError : tx.climaCargando;

  const accesos = [
    { id: "agenda", ico: "📅", ...tx.agenda, hoja: true },
    { id: "mapas", ico: "🌿", ...tx.mapas, hoja: true },
    { id: "colab", ico: "⭐", ...tx.colab },
    { id: "guia", ico: "ℹ️", ...tx.guia },
  ];

  return (
    <section
      className={`inicio-papel ${modoClaro ? "claro" : ""}`}
      style={{
        backgroundImage: modoClaro
          ? `url(${FONDO_INICIO_ACUARELA})`
          : `linear-gradient(180deg, rgba(10, 18, 15, 0.8) 0%, rgba(9, 13, 12, 0.86) 100%), url(${FONDO_INICIO_ACUARELA})`,
      }}
    >
      {controles && <div className="inicio-top">{controles}</div>}

      <header className="inicio-cabecera">
        <p className="inicio-hola">{tx.hola}</p>
        <h1 className="inicio-marca-typo">IGUAZÚ EXPLORA</h1>
      </header>

      <div className="inicio-escena">
        <div
          className="inicio-ave-wrap"
          onClick={onAbrirChat}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onAbrirChat(); }}
          title={tx.tituloChat}
        >
          <img
            src="/fotos/asistente-posado.png"
            alt="Capitán Tangará"
            className="inicio-ave"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        </div>
        <button type="button" className="inicio-globo" onClick={onAbrirChat}>
          {primerNombre ? tx.globoNombre(primerNombre) : tx.globo}
          <small>{tx.preguntar}</small>
        </button>
      </div>

      <div className="inicio-glass">
        <div className="inicio-fecha">{hoyTexto}</div>
        <button
          type="button"
          className={`inicio-fila inicio-fila-clima ${climaExpandido ? "abierto" : ""}`}
          onClick={() => { if (climaHoy && climaDetalle?.horas?.length) setClimaExpandido((v) => !v); }}
          aria-expanded={climaExpandido}
          disabled={!climaHoy}
        >
          <span className="inicio-ico ico-sol">{climaHoy ? iconoClimaHoy(codeActual) : "☀️"}</span>
          <span className="inicio-clima-txt">{textoClima}</span>
          {climaHoy && (
            <span className="inicio-clima-toggle">
              {climaExpandido ? `${tx.climaMin} ▲` : `${tx.climaVerMas} ▼`}
            </span>
          )}
        </button>
        {climaExpandido && climaDetalle && (
          <div className="inicio-clima-detalle">
            <div className="inicio-clima-chips">
              <span>🌡️ {tx.climaSensacion}: <strong>{climaDetalle.actual.sensacion}°</strong></span>
              <span>💧 {tx.climaHumedad}: <strong>{climaDetalle.actual.humedad}%</strong></span>
              <span>☔ {tx.climaLluvia}: <strong>{climaDetalle.actual.precipitacion} mm</strong></span>
              <span>💨 {tx.climaViento}: <strong>{climaDetalle.actual.viento} km/h</strong></span>
            </div>
            <div className="inicio-clima-horas">
              {climaDetalle.horas.map((h) => (
                <div key={h.iso} className={`inicio-hora-item ${h.esAhora ? "ahora" : ""}`}>
                  <span className="hora-lbl">{h.esAhora ? tx.climaAhora : h.hora}</span>
                  <span className="hora-ico">{iconoClimaHoy(h.code)}</span>
                  <strong className="hora-temp">{h.temp}°</strong>
                  <span className="hora-sub">☔ {h.lluviaProb}%</span>
                  <span className="hora-sub">💧 {h.humedad}%</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="inicio-clima-cerrar"
              onClick={() => setClimaExpandido(false)}
            >
              ▲ {tx.climaMin}
            </button>
          </div>
        )}
        <div className="inicio-fila">
          <span className="inicio-ico ico-ok">✓</span>
          <span>{tx.cataratas}</span>
        </div>
        <div className="inicio-fila">
          <span className="inicio-ico ico-hora">🕒</span>
          <span>{tx.horario}</span>
        </div>
      </div>

      <button type="button" className="inicio-cta" onClick={() => onNavegar("destinos")}>
        <span>{tx.cta}</span>
        {cantidadCarrito > 0 ? (
          <span className="inicio-cta-badge">{tx.enViaje(cantidadCarrito)}</span>
        ) : (
          <span className="inicio-cta-ico" aria-hidden="true">🗺️</span>
        )}
      </button>

      <div className="inicio-grid">
        {accesos.map((a) => (
          <button key={a.id} type="button" className={`inicio-card-btn ${a.hoja ? "con-hoja" : ""}`} onClick={() => onNavegar(a.id)}>
            <div>
              <strong>{a.t}</strong>
              <small>{a.s}</small>
            </div>
            <span className="inicio-card-ico" aria-hidden="true">{a.ico}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function BarraInferior({ pestana, onNavegar, cantidadCarrito, modoClaro }) {
  const items = [
    { id: "inicio", icono: "🏠", label: "Inicio" },
    { id: "destinos", icono: "🏞️", label: "Paseos", badge: cantidadCarrito },
    { id: "mapas", icono: "🗺️", label: "Mapas" },
    { id: "agenda", icono: "🎭", label: "Agenda" },
    { id: "guia", icono: "💬", label: "Contacto" },
  ];

  return (
    <nav className={`nav-inf ${modoClaro ? "claro" : ""}`} aria-label="Navegación principal">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          className={`nav-inf-btn ${pestana === it.id ? "activa" : ""}`}
          onClick={() => onNavegar(it.id)}
        >
          <span className="nav-inf-ico" aria-hidden="true">{it.icono}</span>
          <span className="nav-inf-lbl">{it.label}</span>
          {it.badge > 0 && <span className="nav-inf-badge">{it.badge}</span>}
        </button>
      ))}
    </nav>
  );
}

export default function App() {
  const [choferAsignado] = useState(() => obtenerChoferAsignado());
  const guardado = useRef(cargarGuardado()).current;

  // ---------- ESTADO ----------
  const [pestana, setPestana] = useState("inicio");
  const [dirVista, setDirVista] = useState("abajo");
  const [rafagaPlumas, setRafagaPlumas] = useState(null);
  const swipeTabRef = useRef({ x: 0, y: 0, ignorar: false });
  const [colabCat, setColabCat] = useState("hoteles");
  const [colabFotoActiva, setColabFotoActiva] = useState({});
  const [paseColab, setPaseColab] = useState(null);
  const [agendaCat, setAgendaCat] = useState("todos");
  const [diaClimaTip, setDiaClimaTip] = useState(null);
  const [busquedaColab, setBusquedaColab] = useState("");
  const refColabLista = useRef(null);
  const [mapaAmpliado, setMapaAmpliado] = useState(null);
  const [zoomMapa, setZoomMapa] = useState(1);
  const [scrollY, setScrollY] = useState(0);
  const [bienvenidaVista, setBienvenidaVista] = useState(Boolean(guardado.onboardingV2));
  const [modoTangara, setModoTangara] = useState(guardado.modoTangara || "guiado");
  const [chatAbierto, setChatAbierto] = useState(false);
  const [volandoTangara, setVolandoTangara] = useState(false);
  const timerTangara = useRef(null);
  const volarTangara = () => {
    setVolandoTangara(true);
    clearTimeout(timerTangara.current);
    timerTangara.current = setTimeout(() => setVolandoTangara(false), 650);
  };

  const [dias, setDias] = useState(guardado.dias || 3);
  const [personas, setPersonas] = useState(guardado.personas || 2);
  const [conChicos, setConChicos] = useState(Boolean(guardado.conChicos));
  const [adultos, setAdultos] = useState(() => guardado.adultos ?? Math.max(1, (guardado.personas || 2) - (guardado.conChicos ? 1 : 0)));
  const [ninos, setNinos] = useState(() => guardado.ninos ?? (guardado.conChicos ? 1 : 0));
  const [conMayores, setConMayores] = useState(Boolean(guardado.conMayores));
  const [datosMinimizados, setDatosMinimizados] = useState(Boolean(guardado.datosMinimizados));
  const [movilidad, setMovilidad] = useState(guardado.movilidad || "no");
  const [hotel, setHotel] = useState(guardado.hotel || "");
  const [nombreTurista, setNombreTurista] = useState(guardado.nombreTurista || "");
  const [origen, setOrigen] = useState(guardado.origen || "");
  const [carrito, setCarrito] = useState(Array.isArray(guardado.carrito) ? guardado.carrito : []);
  const [divisa, setDivisa] = useState(guardado.divisa || "ARS");
  const [idioma, setIdioma] = useState(guardado.idioma || "es");
  const [modoClaro, setModoClaro] = useState(guardado.modoClaroV2 !== undefined ? Boolean(guardado.modoClaroV2) : true);
  const [clima, setClima] = useState(null);
  const [climaEstado, setClimaEstado] = useState("cargando");
  const [climaDetalle, setClimaDetalle] = useState(null);

  const [expandidas, setExpandidas] = useState({});
  const [combosExpandidos, setCombosExpandidos] = useState({});
  const [tipsAbierto, setTipsAbierto] = useState(false);
  const [faltaNombre, setFaltaNombre] = useState(false);
  const [planCargado, setPlanCargado] = useState("");
  const [carritoVisible, setCarritoVisible] = useState(false);
  const refNombre = useRef(null);
  const refCarrito = useRef(null);
  const [paisAbierto, setPaisAbierto] = useState(null);
  const [infoAbierta, setInfoAbierta] = useState(null);
  const [diaSel, setDiaSel] = useState({});
  const [aviso, setAviso] = useState(null);
  const [avisoCombo, setAvisoCombo] = useState(null);
  const [avisoGlobal, setAvisoGlobal] = useState("");
  const [sonido, setSonido] = useState(true);
  const sonar = () => { if (sonido) reproducirCampanita(); };

  const elegirBienvenida = (eleccion) => {
    setModoTangara(eleccion);
    setBienvenidaVista(true);
    if (nombreTurista.trim()) setDatosMinimizados(true);
    if (sonido) reproducirAleteo();
    if (eleccion === "guiado") volarTangara();
  };

  const cambiarPestana = (nueva, dirForzada = null) => {
    if (nueva === pestana) return;
    const idxActual = ORDEN_PESTANAS.indexOf(pestana);
    const idxNueva = ORDEN_PESTANAS.indexOf(nueva);
    const dir = dirForzada || (idxNueva > idxActual ? "izq" : "der");
    setDirVista(dir);
    setRafagaPlumas({ id: Date.now(), dir });
    setPestana(nueva);
    if (sonido) reproducirAleteo();
    if (modoTangara === "guiado") volarTangara();
  };

  const onTouchStartTab = (e) => {
    if (!bienvenidaVista || chatAbierto || mapaAmpliado || e.touches.length !== 1) return;
    const ignorar = Boolean(e.target.closest(".deslizable.puede, .carrusel, .mapa-scroll, .chat-capa, .bento-destacados, input, select, textarea"));
    swipeTabRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, ignorar };
  };

  const onTouchEndTab = (e) => {
    const { x, y, ignorar } = swipeTabRef.current;
    if (!bienvenidaVista || chatAbierto || ignorar || !e.changedTouches.length || mapaAmpliado) return;
    const dx = e.changedTouches[0].clientX - x;
    const dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const idx = ORDEN_PESTANAS.indexOf(pestana);
    if (dx < 0 && idx < ORDEN_PESTANAS.length - 1) {
      cambiarPestana(ORDEN_PESTANAS[idx + 1], "izq");
    } else if (dx > 0 && idx > 0) {
      cambiarPestana(ORDEN_PESTANAS[idx - 1], "der");
    }
  };

  const t = TEXTOS[idioma] || TEXTOS.es;

  const cargarClima = () => {
    setClimaEstado("cargando");
    fetch("https://api.open-meteo.com/v1/forecast?latitude=-25.5991&longitude=-54.5735&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=3")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.daily?.time) {
          setClimaEstado("error");
          return;
        }
        const lista = data.daily.time.slice(0, 3).map((fecha, i) => ({
          fecha,
          code: data.daily.weather_code[i],
          min: Math.round(data.daily.temperature_2m_min[i]),
          max: Math.round(data.daily.temperature_2m_max[i]),
        }));
        setClima(lista);

        if (data.hourly?.time && data.current) {
          const hoyIso = data.daily.time[0];
          const horaActualStr = new Date().toLocaleTimeString("en-GB", {
            timeZone: "America/Argentina/Buenos_Aires",
            hour: "2-digit",
            hour12: false,
          });
          const horaActualNum = parseInt(horaActualStr, 10);

          const horasHoy = data.hourly.time
            .map((iso, idx) => {
              if (!iso.startsWith(hoyIso)) return null;
              const hhStr = iso.slice(11, 13);
              const hhNum = parseInt(hhStr, 10);
              if (hhNum < horaActualNum) return null;
              return {
                iso,
                hora: `${hhStr}:00`,
                esAhora: hhNum === horaActualNum,
                temp: Math.round(data.hourly.temperature_2m[idx]),
                humedad: Math.round(data.hourly.relative_humidity_2m[idx]),
                lluviaProb: Math.round(data.hourly.precipitation_probability?.[idx] ?? 0),
                code: data.hourly.weather_code[idx],
              };
            })
            .filter(Boolean);

          setClimaDetalle({
            actual: {
              temp: Math.round(data.current.temperature_2m),
              sensacion: Math.round(data.current.apparent_temperature),
              humedad: Math.round(data.current.relative_humidity_2m),
              precipitacion: Number(data.current.precipitation ?? 0).toFixed(1),
              viento: Math.round(data.current.wind_speed_10m),
              code: data.current.weather_code,
            },
            horas: horasHoy,
          });
        }

        setClimaEstado("listo");
      })
      .catch(() => {
        setClimaEstado("error");
      });
  };

  useEffect(() => {
    cargarClima();
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setScrollY(Math.min(480, window.scrollY || 0));
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ dias, personas, conChicos, adultos, ninos, conMayores, datosMinimizados, movilidad, hotel, nombreTurista, origen, carrito, divisa, idioma, modoClaro, modoClaroV2: modoClaro, bienvenidaVista, onboardingV2: bienvenidaVista, modoTangara })
      );
    } catch {
      // ignorar
    }
  }, [dias, personas, conChicos, adultos, ninos, conMayores, datosMinimizados, movilidad, hotel, nombreTurista, origen, carrito, divisa, idioma, modoClaro, bienvenidaVista, modoTangara]);

  useEffect(() => {
    const el = refCarrito.current;
    if (!el || !("IntersectionObserver" in window)) { setCarritoVisible(false); return; }
    const obs = new IntersectionObserver(([e]) => setCarritoVisible(e.isIntersecting), { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [pestana]);

  // ---------- FUNCIONES ----------
  const cambiarDias = (n) => {
    const fuera = carrito.filter((x) => x.dia > n);
    setDias(n);
    if (fuera.length) {
      setCarrito(carrito.filter((x) => x.dia <= n));
      setAvisoGlobal(`Se quitaron ${fuera.length} actividad(es) que estaban en días fuera de tu nueva estadía.`);
    } else setAvisoGlobal("");
  };

  const limpiarViaje = () => {
    setCarrito([]);
    setDias(3);
    setPersonas(2);
    setConChicos(false);
    setAdultos(2);
    setNinos(0);
    setConMayores(false);
    setDatosMinimizados(false);
    setMovilidad("no");
    setHotel("");
    setNombreTurista("");
    setOrigen("");
    setPlanCargado("");
    setAviso(null);
    setAvisoCombo(null);
    setAvisoGlobal("");
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ dias: 3, personas: 2, conChicos: false, adultos: 2, ninos: 0, conMayores: false, datosMinimizados: false, movilidad: "no", hotel: "", nombreTurista: "", origen: "", carrito: [], divisa, idioma, modoClaro, modoClaroV2: modoClaro, bienvenidaVista: true, onboardingV2: true, modoTangara })
      );
    } catch {
      // ignorar
    }
  };

  const diaDe = (id) => Math.min(diaSel[id] ?? 1, dias);

  const cargarPlan = (plan) => {
    if (carrito.length && !window.confirm("Cargar este plan reemplaza las actividades que ya tenés en tu viaje. ¿Querés continuar?")) return;
    const items = [];
    plan.dias.forEach((d, i) => {
      d.principales.forEach((id) => {
        items.push({ ...ATRACTIVOS.find((x) => x.id === id), dia: i + 1, opcionalDe: null });
        d.combos
          .map((cid) => COMBOS.find((c) => c.id === cid && c.padre === id))
          .filter(Boolean)
          .forEach((c) => items.push({ ...c, dia: i + 1, opcionalDe: id }));
      });
    });
    setDias(plan.dias.length);
    setCarrito(items);
    setAviso(null);
    setAvisoCombo(null);
    setAvisoGlobal("");
    setPlanCargado(plan.nombre);
    sonar();
  };

  const horasDe = (items) => items.reduce((sum, x) => sum + x.horas, 0);
  const limiteDia = (items) => (items.some((x) => x.opcionalDe) ? HORAS_CON_COMBOS : HORAS_POR_DIA);

  const puedeEntrar = (a, d) => {
    const items = carrito.filter((x) => x.dia === d);
    const principales = items.filter((x) => !x.opcionalDe);
    return (
      (!items.length || items[0].pais === a.pais) &&
      horasDe(principales) + a.horas <= HORAS_POR_DIA &&
      horasDe(items) + a.horas <= limiteDia(items)
    );
  };

  const agregar = (a) => {
    const dia = diaDe(a.id);
    const delDia = carrito.filter((x) => x.dia === dia);
    const posibles = Array.from({ length: dias }, (_, i) => i + 1).filter((d) => puedeEntrar(a, d));
    const sugerencia = posibles.length
      ? ` Días disponibles para esta actividad: ${posibles.join(", ")}.`
      : " Ya no hay un día disponible: probá aumentar los días de estadía.";

    if (delDia.length && delDia[0].pais !== a.pais) {
      setAviso({ id: a.id, texto: `El Día ${dia} ya tiene actividades de ${delDia[0].pais}. Por los tiempos de cruce fronterizo (migraciones y aduana) no se pueden combinar dos países en el mismo día: asignala a otro día libre.${sugerencia}` });
      return;
    }
    if (!puedeEntrar(a, dia)) {
      setAviso({ id: a.id, texto: `El Día ${dia} ya tiene ${horasDe(delDia)} hs y esta actividad suma ${a.horas} hs: se pasaría del tope diario (${HORAS_POR_DIA} hs, o ${HORAS_CON_COMBOS} hs si incluye actividades combinadas).${sugerencia}` });
      return;
    }
    setAviso(null);
    setAvisoCombo(null);
    setAvisoGlobal("");
    sonar();
    setPlanCargado("");
    setCarrito([...carrito, { ...a, dia, opcionalDe: null }]);
    if (!COMBOS.some((c) => c.padre === a.id)) {
      setExpandidas((prev) => ({ ...prev, [a.id]: false }));
    }
  };

  const agregarCombo = (c, padre) => {
    const delDia = carrito.filter((x) => x.dia === padre.dia);
    const cantidad = delDia.filter((x) => x.opcionalDe).length;
    let texto = "";
    if (cantidad >= MAX_COMBOS) {
      texto = `Ya combinaste ${MAX_COMBOS} actividades en el Día ${padre.dia}: es el máximo para un mismo día.`;
    } else if (horasDe(delDia) + c.horas > HORAS_CON_COMBOS) {
      texto = `Con esta actividad el Día ${padre.dia} llegaría a ${horasDe(delDia) + c.horas} hs y el tope con actividades combinadas es de ${HORAS_CON_COMBOS} hs. Probá con una opción más corta o quitá otra.`;
    }
    if (texto) {
      setAvisoCombo({ id: c.id, texto });
      return;
    }
    setAvisoCombo(null);
    setAviso(null);
    sonar();
    setPlanCargado("");
    setCarrito([...carrito, { ...c, dia: padre.dia, opcionalDe: padre.id }]);
    setCombosExpandidos((prev) => ({ ...prev, [c.id]: false }));
  };

  const quitar = (id) => {
    setPlanCargado("");
    setCarrito(carrito.filter((a) => a.id !== id && a.opcionalDe !== id));
  };

  // ---------- CÁLCULOS ----------
  const horasTotales = carrito.reduce((s, a) => s + a.horas, 0);
  const presupuesto = carrito.reduce((tAcc, a) => tAcc + costoEntrada(a.entrada, divisa, false), 0) * personas;
  const presupuestoLocal = carrito.reduce((tAcc, a) => tAcc + costoEntrada(a.entrada, divisa, true), 0) * personas;
  const porDia = Array.from({ length: dias }, (_, i) => {
    const dia = i + 1;
    const items = carrito.filter((x) => x.dia === dia);
    return { dia, items, pais: items[0]?.pais, horas: horasDe(items), limite: limiteDia(items) };
  });
  const listaAccesible = ATRACTIVOS.filter((a) => a.accesible);
  const idAtractivoAbierto = pestana === "destinos"
    ? Object.keys(expandidas).find((k) => expandidas[k] && FONDOS_ATRACTIVOS[Number(String(k).replace("acc-", ""))])
    : null;
  const fondoAtractivoActivo = idAtractivoAbierto ? FONDOS_ATRACTIVOS[Number(String(idAtractivoAbierto).replace("acc-", ""))] : null;

  // ---------- MENSAJE DE WHATSAPP ----------
  const detalle = porDia
    .filter((d) => d.items.length)
    .map((d) => {
      const lineas = d.items
        .filter((x) => !x.opcionalDe)
        .map((a) => `  • ${a.nombre} (${a.horas} hs)` + d.items.filter((o) => o.opcionalDe === a.id).map((o) => ` + Opcional: ${o.nombre} (${o.horas} hs)`).join(""));
      return `Día ${d.dia} (${d.pais}) - ${d.horas} hs:\n${lineas.join("\n")}`;
    })
    .join("\n\n");
  const nombre = nombreTurista.trim();
  const rawPrimer = nombre.split(/\s+/)[0] || "";
  const primerNombre = rawPrimer ? rawPrimer.charAt(0).toUpperCase() + rawPrimer.slice(1) : "";
  const origenTxt = origen.trim();
  const grupoExtras = [
    conChicos ? `${adultos} ${adultos === 1 ? "adulto" : "adultos"} y ${ninos} ${ninos === 1 ? "niño" : "niños"}` : "",
    conMayores ? "con adultos mayores / movilidad reducida" : "",
  ].filter(Boolean).join(" · ");

  const saludo = nombre
    ? `¡Hola! Soy ${nombre} y me encantaría coordinar mi viaje por las Tres Fronteras con ustedes. Les comparto mi itinerario:`
    : "¡Hola! Me encantaría coordinar mi viaje por las Tres Fronteras con ustedes. Les comparto mi itinerario:";
  const mensajeReserva =
    `${saludo}\n\n` +
    `*Datos del viaje*\n` +
    (origenTxt ? `- De dónde vengo: ${origenTxt}\n` : "") +
    `- Días de estadía: ${dias}\n- Cantidad de personas: ${personas}${grupoExtras ? ` (${grupoExtras})` : ""}\n` +
    `- Movilidad: ${movilidad === "si" ? "Tengo vehículo propio" : "No tengo, necesito traslado / chofer"}\n` +
    `- Alojamiento: ${hotel.trim() || "A confirmar"}\n\n*Itinerario*\n${detalle}\n\n` +
    `Total: ${horasTotales} hs de paseo.\n\n*Condiciones de reserva*\n- ${choferAsignado?.modalidad === "B" ? POLITICA_SENA_OPCION_B : POLITICA_SENA}\n- ${POLITICA_ENTRADAS}\n\n` +
    (choferAsignado?.modalidad === "B"
      ? `Quedo a la espera del presupuesto y disponibilidad para coordinar los traslados. ¡Gracias!`
      : `Quedo a la espera del presupuesto y los datos para confirmar la reserva (10% de seña). ¡Gracias!`);
  const mensajeConsulta = `Hola ${GUIA.nombre}, quiero consultar por excursiones en las Tres Fronteras.`;
  const linkWhatsApp = armarLinkWhatsAppGuia(carrito.length ? mensajeReserva : mensajeConsulta, choferAsignado);

  const confirmarReserva = (e) => {
    if (nombre) return;
    e.preventDefault();
    setDatosMinimizados(false);
    setFaltaNombre(true);
    refNombre.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => refNombre.current?.focus({ preventScroll: true }), 500);
  };

  const irAlCarrito = () => {
    const ir = () => refCarrito.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (pestana !== "destinos") { cambiarPestana("destinos", "der"); window.setTimeout(ir, 120); } else ir();
  };

  const nodo = (a, opcional, primero) => (
    <div key={a.id} className={`nodo ${opcional ? "opcional" : ""}`}>
      <div>
        {!primero && <span className="flecha" aria-hidden="true">──▶</span>}
        {opcional && <span className="etq">+ Opcional</span>}
        <strong>{a.nombre}</strong>
        <small>{a.horas} hs · {a.lugar}</small>
      </div>
      <button className="btn-quitar" onClick={() => quitar(a.id)} aria-label={`Quitar ${a.nombre}`}>Quitar</button>
    </div>
  );

  const PESTANAS = [
    { id: "destinos", etiqueta: t.tabs.destinos, icono: "🏞️" },
    { id: "mapas", etiqueta: t.tabs.mapas, icono: "🗺️" },
    { id: "colab", etiqueta: t.tabs.colab, icono: "🏨" },
    { id: "agenda", etiqueta: t.tabs.agenda, icono: "🎭" },
    { id: "guia", etiqueta: t.tabs.guia, icono: "💬" },
  ];

  const qColab = normalizarTxt(busquedaColab.trim());
  const colabsDeCategoria = qColab
    ? COLABORADORES.filter((c) =>
        normalizarTxt(`${c.nombre} ${c.categoria} ${c.descripcion} ${c.servicios.join(" ")}`).includes(qColab)
      )
    : COLABORADORES.filter((c) => c.tipo === colabCat);
  const destacadosColab = COLABORADORES.filter((c) => c.destacado);
  const promosActivas = colabsDeCategoria.filter((c) => c.promo && c.promo.trim());

  const seleccionarBento = (idCat) => {
    setBusquedaColab("");
    setColabCat(idCat);
    if (modoTangara === "guiado") volarTangara();
    window.setTimeout(() => refColabLista.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  };

  const tienePais = (p) => carrito.some((x) => x.pais === p);
  const consejoTangara = (() => {
    const hola = primerNombre ? `¡Hola ${primerNombre}! ` : "¡Hola! ";
    const pref = primerNombre ? `${primerNombre}, ` : "";

    if (pestana === "mapas") {
      return `${pref}importante: estos mapas son meramente ilustrativos para darte una orientación general; ningún mapa representa con total exactitud el recorrido real. Usá el botón de Google Maps para navegar con precisión.`;
    }
    if (pestana === "colab") {
      const listaNombres = colabsDeCategoria.map((c) => c.nombre).join(", ");
      const promoTexto = promosActivas.length
        ? ` Promos activas ahora: ${promosActivas.map((p) => `${p.nombre} (${p.promo})`).join(" · ")}.`
        : "";
      if (colabCat === "hoteles") {
        return `${pref}¿estás buscando hospedaje para ${personas} ${personas === 1 ? "persona" : "personas"} (${dias} ${dias === 1 ? "día" : "días"})? Hoy te recomiendo consultar disponibilidad en: ${listaNombres || "nuestros aliados"}.${promoTexto}`;
      }
      if (colabCat === "restaurantes") {
        return colabsDeCategoria.length
          ? `${pref}¿viendo qué cenar o almorzar en la ciudad? Te recomiendo: ${listaNombres}.${promoTexto}`
          : `${pref}¿viendo qué cenar en la ciudad? Muy pronto vamos a sumar restaurantes aliados con promos. Mientras tanto, preguntale a Alan por WhatsApp sus lugares favoritos.`;
      }
      if (colabCat === "guias") {
        return colabsDeCategoria.length
          ? `${pref}¿buscás un guía habilitado de confianza? Podés contactar a: ${listaNombres}.${promoTexto}`
          : `${pref}¿necesitás un guía de confianza para tu recorrido? Pronto sumamos el listado completo; por ahora coordinamos directo con Alan por WhatsApp.`;
      }
      if (colabCat === "choferes") {
        return colabsDeCategoria.length
          ? `${pref}¿buscás chofer o traslado privado? Tenés disponible a: ${listaNombres}.${promoTexto}`
          : `${pref}¿necesitás chofer o traslado privado entre Argentina, Brasil y Paraguay? Pronto sumamos más choferes acá; consultanos por WhatsApp para reservar.`;
      }
      if (colabCat === "actividades") {
        return colabsDeCategoria.length
          ? `${pref}¿buscando experiencias extras? Mirá estas opciones: ${listaNombres}.${promoTexto}`
          : `${pref}muy pronto sumamos actividades y experiencias de aliados locales acá. Mientras tanto, consultale a Alan por WhatsApp.`;
      }
    }
    if (pestana === "agenda") {
      return AGENDA_CULTURAL.length
        ? `${pref}mirá la Agenda Cultural de Iguazú y las Tres Fronteras: ferias, música en vivo, muestras y eventos locales para sumar a tu viaje.`
        : `${pref}acá vamos a publicar ferias municipales, recitales, muestras y maratones que nos envíen nuestros colaboradores. Podés consultarle a Alan qué hay esta semana por WhatsApp.`;
    }
    if (pestana === "guia") return `${pref}¿tenés dudas antes de reservar? Escribinos directo por WhatsApp o mail.`;
    if (paisAbierto === "accesible") {
      return `${pref}en Turismo Accesible reunimos todos los paseos con senderos planos, rampas, tren o bus adaptado para que disfruten cómodos adultos mayores, usuarios de silla de ruedas y familias con cochecito.`;
    }
    if (paisAbierto === "Argentina") {
      if (tienePais("Argentina")) {
        return `¡Circuito argentino listo${primerNombre ? `, ${primerNombre}` : ""}! Llevá DNI físico vigente, calzado cerrado, piloto de lluvia, repelente y agua.${dias >= 2 && dias <= 3 && !tienePais("Brasil") ? " Con " + dias + " días te recomiendo sumar Brasil mañana." : ""}`;
      }
      return dias <= 2
        ? `${pref}con ${dias} días priorizá Cataratas Argentinas (7 hs) y sumá Gran Aventura si querés lancha. Luego te recomiendo cruzar a Brasil.`
        : `${pref}en ${dias} días podés hacer Cataratas Argentinas un día y dejar Minas de Wanda, GüiráOga o San Ignacio para otro día.`;
    }
    if (paisAbierto === "Brasil") {
      if (tienePais("Brasil")) {
        return `¡Gran circuito en Foz${primerNombre ? `, ${primerNombre}` : ""}! Llevá DNI o pasaporte original (sin fotocopias) para aduana, protector solar, gorra y piloto.`;
      }
      return `${pref}Cataratas Brasileñas lleva medio día: combinala el mismo día con Parque das Aves, Macuco Safari, Helisul o AquaFoz.`;
    }
    if (paisAbierto === "Paraguay") {
      if (tienePais("Paraguay")) {
        return `${pref}para el Puente de la Amistad llevá documento original vigente, efectivo (USD o Gs) y calzado antideslizante para Saltos del Monday.`;
      }
      return `${pref}en Paraguay podés combinar Compras en Ciudad del Este por la mañana y Saltos del Monday por la tarde.`;
    }
    if (paisAbierto === "aventura") {
      return `${pref}son tours privados a medida (bici, kayak, aves o sunset). Tocá «Quiero saber más» y coordinamos según el clima.`;
    }
    if (diaClimaTip !== null && clima?.[diaClimaTip]) {
      const d = clima[diaClimaTip];
      const etq = etiquetaDiaClima(d.fecha, diaClimaTip, t, idioma);
      if (esLluvia(d.code)) {
        return `${pref}para ${etq} se esperan lluvias (${d.min}°/${d.max}°). Te recomiendo Itaipú (en bus), AquaFoz, Dreamland, Minas de Wanda o La Aripuca para disfrutar sin mojarte.`;
      }
      if (d.max >= 32) {
        return `${pref}para ${etq} hace calor (${d.min}°/${d.max}°). Ideal para Cataratas temprano, Parque das Aves con sombra o Saltos del Monday; llevá agua, gorra y protector.`;
      }
      return `${pref}para ${etq} pinta un día ideal (${d.min}°/${d.max}°). Excelente para Cataratas Argentinas, Brasileñas, Parque das Aves o Hito Tres Fronteras.`;
    }
    if (conMayores && conChicos) {
      return `${pref}como viajan con chicos y adultos mayores, lo más cómodo son paseos planos y con transporte interno: Parque das Aves, Cataratas Brasileñas (bus + ascensor), Itaipú en bus, AquaFoz y Cataratas Argentinas (tren + Circuito Superior). Mirá «♿ Turismo Accesible» abajo.`;
    }
    if (conMayores) {
      return `${pref}como viajan con adultos mayores o movilidad reducida, abrí «♿ Turismo Accesible» abajo: tenés Cataratas Argentinas (tren + rampas), Brasileñas (bus + ascensor), Itaipú en bus, Parque das Aves y Hito Tres Fronteras con bancos para descansar.`;
    }
    if (conChicos) {
      return `${pref}como viajan con chicos, los imperdibles son Parque das Aves (aves libres y sendero plano), AquaFoz, Dreamland, GüiráOga y ambos lados de Cataratas (aptos para cochecito).`;
    }
    if (clima && clima.length > 0 && carrito.length === 0) {
      return consejoClimaInteligente(clima, dias, primerNombre, conChicos, conMayores);
    }
    if (carrito.length > 0) {
      return `¡Vas bárbaro${primerNombre ? `, ${primerNombre}` : ""}! Ya armaste ${carrito.length} actividad(es). Recordá que los traslados privados se cotizan por vehículo y las entradas a parques se abonan aparte en boletería.`;
    }
    return dias <= 3
      ? `${hola}Completá tus datos abajo y para ${dias} días te sugiero empezar abriendo Argentina o cargar un plan sugerido en 1 clic.`
      : `${hola}Completá tus datos abajo y con ${dias} días podés recorrer los 3 países tranquilos. Abrí un bloque para empezar.`;
  })();

  const botonesColabTangara = pestana === "colab"
    ? CATEGORIAS_COLAB.map((cat) => ({
        id: cat.id,
        label: cat.preguntaBtn,
        activo: colabCat === cat.id && !qColab,
        onClick: () => seleccionarBento(cat.id),
      }))
    : null;

  const dondeSePosa =
    pestana === "mapas" ? "mapas-top" :
    pestana === "colab" ? "colab-top" :
    pestana !== "destinos" ? "pestana" :
    paisAbierto ? `pais-${paisAbierto}` :
    carrito.length > 0 ? "carrito" : "inicio";

  const ctxChat = { primerNombre, personas, dias, movilidad, clima, conChicos, conMayores, divisa, carrito };

  return (
    <div
      className={`app ${pestana === "inicio" ? "en-inicio" : ""} ${carrito.length > 0 ? "con-barra" : ""} ${modoClaro ? "claro" : ""} ${fondoAtractivoActivo ? "con-fondo-atractivo" : ""}`}
      onTouchStart={onTouchStartTab}
      onTouchEnd={onTouchEndTab}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Outfit:wght@700;800;900&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; display: block; }
        .app { --tinta: #f4f4f5; --rio: #34d399; --niebla: #1c1c21; --papel: #141417; --suave: #a1a1aa; --fondo: #09090b;
          position: relative; color-scheme: dark; text-align: left; min-height: 100vh; background: var(--fondo); color: var(--tinta);
          font-family: "Segoe UI", system-ui, sans-serif; padding: 16px 16px 48px; transition: background .25s, color .25s; touch-action: pan-y; }
        .fondo-portada { position: absolute; top: 0; left: 0; right: 0; height: clamp(380px, 72vw, 540px); overflow: hidden; pointer-events: none; z-index: 0; background: radial-gradient(circle at 20% 20%, rgba(16,185,129,.22), transparent 55%), radial-gradient(circle at 80% 15%, rgba(14,165,233,.18), transparent 52%);
          -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%);
          mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%); }
        .fondo-portada.difuminado { filter: blur(8px) brightness(.72); }
        .fondo-portada-img { position: absolute; inset: -16px 0 -40px; width: 100%; height: calc(100% + 56px); object-fit: cover; object-position: center 35%;
          will-change: transform; opacity: .88; }
        .fondo-portada-velo { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(5,16,26,.48) 0%, rgba(9,9,11,.28) 55%, var(--fondo) 100%); }
        .app.claro .fondo-portada-velo { background: linear-gradient(180deg, rgba(10,25,35,.32) 0%, rgba(244,247,242,.38) 55%, var(--fondo) 100%); }
        .contenedor { position: relative; z-index: 1; max-width: 1100px; margin: 0 auto; transition: filter .35s ease; }
        .contenedor.difuminado { filter: blur(8px) brightness(.72); pointer-events: none; user-select: none; -webkit-user-select: none; }
        .app h1, .app h2, .app h3 { color: var(--tinta); }
        @keyframes entrarVista { from { opacity: 0; transform: translateY(12px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes entrarDesdeDer { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes entrarDesdeIzq { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: translateX(0); } }
        .vista-animada { animation: entrarVista .3s cubic-bezier(.22, 1, .36, 1) both; }
        .vista-animada.dir-izq { animation: entrarDesdeDer .28s cubic-bezier(.22, 1, .36, 1) both; }
        .vista-animada.dir-der { animation: entrarDesdeIzq .28s cubic-bezier(.22, 1, .36, 1) both; }
        .plumas-capa { position: fixed; inset: 0; pointer-events: none; z-index: 900; overflow: hidden; perspective: 600px; }
        .pluma-raf { position: absolute; top: 0; left: 0; opacity: 0; will-change: transform, opacity; filter: drop-shadow(0 8px 14px rgba(0,0,0,.45)); }
        .bienvenida-capa { position: fixed; inset: 0; z-index: 950; display: flex; align-items: center; justify-content: center; padding: 18px;
          background: rgba(9,9,11,.55); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); animation: lbEntrada .35s ease; }
        .bienvenida-card { width: 100%; max-width: 440px; background: rgba(20,20,23,.96); border: 1.5px solid #34d399; border-radius: 24px;
          padding: 22px 20px 20px; text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,.7), 0 0 0 1px rgba(52,211,153,.25);
          display: flex; flex-direction: column; align-items: center; gap: 10px; animation: entrarVista .38s cubic-bezier(.22, 1, .36, 1); }
        .bienvenida-ave { width: clamp(148px, 38vw, 196px); height: auto; display: block; filter: drop-shadow(0 12px 24px rgba(0,0,0,.55)); animation: flotarAve 3.2s ease-in-out infinite; }
        .bienvenida-sello { display: inline-block; font-size: .78rem; font-weight: 800; color: #34d399; background: rgba(16,185,129,.14); border: 1px solid #065f46; border-radius: 999px; padding: 4px 12px; }
        .bienvenida-card h2 { margin: 2px 0 0; font-family: Georgia, serif; font-size: clamp(1.3rem, 4.5vw, 1.6rem); line-height: 1.2; }
        .bienvenida-card p { margin: 0; font-size: .92rem; line-height: 1.45; color: #d4d4d8; }
        .bienvenida-preg { font-weight: 700; color: #f4f4f5 !important; margin-top: 2px !important; }
        .bienvenida-botones { width: 100%; display: flex; flex-direction: column; gap: 9px; margin-top: 6px; }
        .b-btn { width: 100%; border: none; border-radius: 14px; padding: 13px 16px; font-family: inherit; font-weight: 800; font-size: .96rem; cursor: pointer; transition: transform .15s; }
        .b-btn:active { transform: scale(.98); }
        .b-btn.si { background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; }
        .b-btn.no { background: #27272a; color: #e4e4e7; border: 1px solid #3f3f46; }
        .chat-capa { position: fixed; inset: 0; z-index: 980; display: flex; align-items: flex-end; justify-content: center; padding: 12px;
          background: rgba(9,9,11,.65); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); animation: lbEntrada .2s ease; }
        @media (min-width: 640px) { .chat-capa { align-items: center; } }
        .chat-caja { width: 100%; max-width: 480px; max-height: 88vh; display: flex; flex-direction: column; background: var(--papel);
          border: 1.5px solid #34d399; border-radius: 22px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,.7); animation: entrarVista .25s ease; }
        .chat-cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; background: rgba(16,185,129,.1); border-bottom: 1px solid #27272a; }
        .chat-cab-info { display: flex; align-items: center; gap: 10px; }
        .chat-avatar { width: 44px; height: 44px; object-fit: contain; }
        .chat-cab-info strong { display: block; font-size: .98rem; color: #34d399; }
        .chat-cab-info small { display: block; font-size: .75rem; color: var(--suave); }
        .chat-cerrar { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #3f3f46; background: #27272a; color: #f4f4f5; font-size: 1rem; cursor: pointer; }
        .chat-mensajes { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; min-height: 160px; max-height: 42vh; }
        .chat-burbuja { max-width: 88%; padding: 10px 13px; border-radius: 16px; font-size: .88rem; line-height: 1.45; }
        .chat-burbuja.bot { align-self: flex-start; background: var(--niebla); border: 1px solid #27272a; color: var(--tinta); border-bottom-left-radius: 4px; }
        .chat-burbuja.user { align-self: flex-end; background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; font-weight: 600; border-bottom-right-radius: 4px; }
        .chat-faqs { display: flex; gap: 6px; padding: 8px 12px; overflow-x: auto; border-top: 1px solid #27272a; background: rgba(255,255,255,.02); }
        .chat-faq-btn { flex: none; border: 1px solid #3f3f46; background: var(--niebla); color: var(--tinta); border-radius: 999px; padding: 6px 11px; font-size: .76rem; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .chat-faq-btn:hover { border-color: #34d399; }
        .chat-form { display: flex; gap: 8px; padding: 10px 12px; border-top: 1px solid #27272a; }
        .chat-form input { flex: 1; padding: 10px 12px; border-radius: 12px; border: 1.5px solid #3f3f46; background: var(--niebla); color: var(--tinta); font-size: .92rem; }
        .chat-form button { border: none; border-radius: 12px; padding: 0 16px; background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; font-weight: 800; cursor: pointer; }
        .chat-form button:disabled { background: #27272a; color: #71717a; cursor: default; }
        .chat-wa { display: block; text-align: center; text-decoration: none; padding: 9px 12px; font-size: .8rem; font-weight: 700; color: #6ee7b7; background: rgba(16,185,129,.08); border-top: 1px solid #27272a; }
        .grupo-checks { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
        .check-pill { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 10px; border: 1px solid #27272a; background: var(--niebla); font-size: .82rem; font-weight: 600; cursor: pointer; user-select: none; }
        .check-pill input { width: 16px; height: 16px; margin: 0; accent-color: #10b981; cursor: pointer; flex: none; }
        .check-pill.activo { border-color: #10b981; background: rgba(16,185,129,.12); color: #6ee7b7; }
        .caja-cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
        .caja-cab h2 { margin: 0; }
        .btn-minimizar { border: 1px solid #3f3f46; background: var(--niebla); color: var(--tinta); border-radius: 999px; padding: 6px 12px; font-size: .8rem; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .btn-minimizar:hover { border-color: #34d399; }
        .datos-resumen { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: .86rem; color: var(--suave); line-height: 1.4; background: var(--niebla); padding: 10px 12px; border-radius: 10px; border: 1px solid #27272a; }
        .datos-resumen strong { color: var(--tinta); }
        .btn-listo-datos { margin-top: 14px; width: 100%; border: 1.5px solid #10b981; background: rgba(16,185,129,.12); color: #6ee7b7; border-radius: 10px; padding: 10px 14px; font-size: .92rem; font-weight: 800; cursor: pointer; font-family: inherit; }
        .app.claro .btn-listo-datos { color: #065f46; }
        .desglose-chicos { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 8px 10px; border-radius: 10px; background: rgba(16,185,129,.08); border: 1px solid rgba(16,185,129,.35); }
        .desglose-chicos label { margin: 0 0 4px; font-size: .78rem; font-weight: 700; color: var(--tinta); }
        .desglose-chicos input { padding: 6px 8px; font-size: .92rem; }
        .acc-nota { margin: 0; padding: 8px 10px; border-radius: 8px; background: rgba(2,132,199,.14); border-left: 3px solid #38bdf8; font-size: .83rem; line-height: 1.4; color: var(--tinta); }

        /* ---------- BENTO GRID MODERNO EN COLABORADORES (OPCIÓN 1) ---------- */
        .bento-buscador { display: flex; align-items: center; gap: 8px; margin: 14px 0 14px; padding: 4px 12px; border-radius: 14px; background: var(--papel); border: 1.5px solid #27272a; box-shadow: 0 4px 16px rgba(0,0,0,.25); }
        .bento-buscador:focus-within { border-color: #10b981; }
        .bento-buscador input { flex: 1; border: none; background: transparent; color: var(--tinta); font-size: .95rem; padding: 10px 4px; outline: none; }
        .bento-buscador input::placeholder { color: var(--suave); }
        .bento-limpiar { border: none; background: #27272a; color: #f4f4f5; width: 26px; height: 26px; border-radius: 50%; font-size: .8rem; cursor: pointer; }
        .bento-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 18px; }
        @media (min-width: 720px) { .bento-grid { grid-template-columns: 1.25fr 1fr 1fr; } }
        .bento-card { position: relative; min-height: 104px; border-radius: 18px; overflow: hidden; border: 1.5px solid #27272a; background-color: #141417; background-size: cover; background-position: center;
          padding: 14px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; color: #fff; font-family: inherit; cursor: pointer; transition: transform .18s, border-color .2s, box-shadow .2s; }
        .bento-card::before { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(9,9,11,.5) 0%, rgba(9,9,11,.84) 100%); transition: opacity .2s; }
        .bento-card > * { position: relative; z-index: 1; }
        .bento-card:hover { transform: translateY(-2px); border-color: #34d399; }
        .bento-card.activa { border-color: #34d399; box-shadow: 0 0 0 2px rgba(52,211,153,.35), 0 12px 28px rgba(0,0,0,.5); }
        .bento-card.grande { grid-row: span 2; min-height: 218px; }
        .bento-top { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .bento-ico { width: 34px; height: 34px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(16,185,129,.22); border: 1px solid rgba(52,211,153,.45); font-size: 1.1rem; }
        .bento-badge { font-size: .68rem; font-weight: 800; padding: 3px 8px; border-radius: 999px; background: #fbbf24; color: #1c0b00; }
        .bento-cant { font-size: .72rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,.14); color: #f4f4f5; }
        .bento-titulo { font-family: Georgia, serif; font-size: clamp(1rem, 3.2vw, 1.18rem); font-weight: 700; line-height: 1.15; margin: 0; color: #fff; text-shadow: 0 2px 6px rgba(0,0,0,.6); }
        .bento-sub { font-size: .76rem; color: #d4d4d8; margin-top: 2px; }
        .bento-destacados { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 18px; scroll-snap-type: x mandatory; }
        .bento-mini-card { flex: 0 0 min(330px, 88%); scroll-snap-align: start; display: flex; gap: 12px; align-items: center; padding: 10px; border-radius: 18px; background: var(--papel); border: 1px solid #27272a; box-shadow: 0 8px 24px rgba(0,0,0,.35); }
        .bento-mini-foto { width: 96px; height: 84px; border-radius: 12px; object-fit: cover; flex: none; background: #27272a; }
        .bento-mini-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
        .bento-mini-info strong { font-size: .95rem; line-height: 1.15; display: block; color: var(--tinta); }
        .bento-mini-btns { display: flex; gap: 6px; flex-wrap: wrap; }
        .bento-mini-btns a { text-decoration: none; font-size: .74rem; font-weight: 800; padding: 5px 10px; border-radius: 999px; }
        .bento-mini-wa { background: #10b981; color: #04261a; }
        .bento-mini-map { background: #27272a; color: #f4f4f5; border: 1px solid #3f3f46; }
        .colab-sec-titulo { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 6px 0 14px; font-family: Georgia, serif; font-size: 1.2rem; }

        @media (prefers-reduced-motion: reduce) {
          .vista-animada, .vista-animada.dir-izq, .vista-animada.dir-der, .bienvenida-capa, .bienvenida-card, .bienvenida-ave, .chat-capa, .chat-caja { animation: none; }
          .plumas-capa { display: none; }
        }
        .app .portada { border-radius: 0; padding: clamp(62px, 10vw, 96px) clamp(8px, 3vw, 24px) clamp(26px, 5vw, 42px); margin-bottom: 10px;
          background: transparent; position: relative; border: none; }
        .titulo-cartel-wrap { margin: 4px 0 6px; padding: 0; display: flex; align-items: center; }
        .titulo-cartel-img { width: min(100%, 440px); height: auto; display: block; filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.55)); }
        .app .portada .subtitulo { color: #fff; margin: 0; font-size: 1.05rem; text-shadow: 0 1px 6px rgba(0,0,0,.4); }
        .controles-top { position: absolute; top: 12px; right: 12px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
        .ctrl-top { height: 36px; min-width: 36px; padding: 0 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.28); background: rgba(9,9,11,.6);
          -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); color: #fff; font-size: .82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
        .ctrl-top.activo { background: #10b981; color: #04261a; border-color: #10b981; }
        .app button:focus-visible, .app select:focus-visible, .app input:focus-visible, .app a:focus-visible { outline: 3px solid #f2b705; outline-offset: 2px; }
        .clima-tira { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
          padding: 8px 14px; margin: 0 auto 18px; border-radius: 12px; background: var(--papel); border: 1px solid #27272a; font-size: .8rem; }
        .clima-etiq { font-weight: 700; color: var(--suave); white-space: nowrap; }
        .clima-dias { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .clima-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; background: var(--niebla); border: 1px solid #27272a; color: var(--tinta); white-space: nowrap; font-family: inherit; font-size: inherit; cursor: pointer; transition: border-color .2s; }
        .clima-chip:hover, .clima-chip.activo { border-color: #34d399; background: rgba(16,185,129,.14); }
        .clima-chip strong { font-weight: 700; color: var(--suave); font-size: .76rem; }
        .clima-chip span { font-weight: 700; }
        .clima-reintentar { border: 1px solid #3f3f46; background: transparent; color: var(--rio); border-radius: 999px; padding: 2px 9px; font-size: .76rem; font-weight: 700; cursor: pointer; }
        .caja { background: var(--papel); border-radius: 16px; padding: 20px; box-shadow: 0 2px 10px rgba(11,37,64,.12); }
        .caja h2 { margin: 0 0 14px; font-family: Georgia, serif; font-size: 1.35rem; }
        .form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 24px; }
        .campo label { display: block; font-weight: 700; margin-bottom: 6px; font-size: .92rem; }
        .campo select, .campo input[type="text"], .campo input[type="number"] { width: 100%; font-size: 1rem; padding: 10px 12px; border-radius: 8px; border: 2px solid var(--rio); background: var(--papel); color: var(--tinta); }
        .layout { display: grid; grid-template-columns: 1fr; gap: 24px; align-items: start; }
        @media (min-width: 900px) { .layout { grid-template-columns: 3fr 2fr; } .carrito { position: sticky; top: 16px; } }
        .paises { display: flex; flex-direction: column; gap: 14px; }
        .pais-bloque { background: var(--papel); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 10px rgba(11,37,64,.12); border-left: 8px solid var(--c); }
        .pais-cab { width: 100%; display: flex; align-items: center; gap: 14px; padding: 16px 18px; border: none; background: transparent; color: var(--tinta); cursor: pointer; text-align: left; font-family: inherit; }
        .pais-bandera { font-size: 2.2rem; line-height: 1; }
        .medallon-acuarela-img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; flex-shrink: 0; border: 1.5px solid rgba(251, 191, 36, 0.42); box-shadow: 0 3px 12px rgba(0, 0, 0, 0.45); display: block; }
        .pais-nombre { font-family: Georgia, serif; font-size: 1.35rem; font-weight: 700; display: block; }
        .pais-cant { font-size: .9rem; color: var(--suave); }
        .pais-flecha { margin-left: auto; font-size: 1.2rem; transition: transform .2s; }
        .pais-flecha.abierta { transform: rotate(180deg); }
        .pais-cuerpo { padding: 4px 18px 18px; display: flex; flex-direction: column; gap: 10px; }
        .tarjeta { background: var(--niebla); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; }
        .tarjeta-foto { width: 100%; height: 160px; object-fit: cover; display: block; background: #c5d6d1; }
        .tarjeta-cuerpo { padding: 14px; display: flex; flex-direction: column; gap: 8px; }
        .tarjeta h3 { margin: 0; font-size: 1.08rem; }
        .lugar { margin: 0; font-size: .88rem; color: var(--suave); }
        .desc { margin: 0; font-size: .9rem; line-height: 1.4; }
        .btn-info { border: 2px solid var(--rio); background: transparent; color: var(--rio); padding: 8px; border-radius: 10px; font-weight: 700; cursor: pointer; }
        .info { background: var(--papel); border-radius: 10px; padding: 12px; font-size: .88rem; line-height: 1.45; display: grid; gap: 10px; }
        .info h4 { margin: 0 0 4px; font-size: .85rem; color: var(--tinta); text-transform: uppercase; letter-spacing: .03em; }
        .info ul { margin: 0; padding-left: 18px; }
        .asignar { display: flex; gap: 8px; align-items: center; }
        .asignar select { padding: 9px 8px; border-radius: 8px; border: 2px solid var(--rio); background: var(--papel); color: var(--tinta); font-size: .95rem; }
        .btn-agregar { flex: 1; border: none; background: var(--tinta); color: #fff; padding: 10px; border-radius: 10px; font-size: .92rem; font-weight: 700; cursor: pointer; }
        .btn-agregar:disabled { background: #b9c7c4; color: #2f403d; cursor: default; }
        .alerta { margin: 0; padding: 10px 12px; border-radius: 10px; background: #f9d9d5; color: #5a120c; font-size: .88rem; line-height: 1.4; }
        .alerta.global { margin-bottom: 14px; background: #fdf0c4; color: #4d3b00; }
        .vacio { color: var(--suave); margin: 0 0 12px; }
        .foto-fallback { background: linear-gradient(135deg, #1f6f8b 0%, #1f8a4c 60%, #7bbf9a 100%); }
        .resumen { background: #e3f3f7; border-left: 4px solid var(--rio); border-radius: 8px; padding: 10px 12px; }
        .combos { grid-column: 1 / -1; background: #f6fbfa; border: 2px solid var(--c); border-radius: 14px; padding: 16px; margin: 10px; }
        .combos h3 { margin: 0 0 4px; font-size: 1.15rem; }
        .combos-sub { margin: 0 0 14px; font-size: .9rem; color: var(--suave); }
        .combo { background: var(--papel); border-radius: 12px; overflow: hidden; box-shadow: 0 1px 6px rgba(11,37,64,.12); }
        .combo-foto { width: 100%; height: 150px; object-fit: cover; display: block; }
        .combo-cuerpo { padding: 12px; display: flex; flex-direction: column; gap: 6px; }
        .combo h4 { margin: 0; font-size: 1rem; color: var(--tinta); }
        .combo-datos { margin: 0; font-size: .84rem; line-height: 1.4; }
        .etq { display: inline-block; font-size: .72rem; font-weight: 700; background: #fff4c7; color: #3d2f00; border-radius: 999px; padding: 1px 8px; margin-bottom: 2px; }
        .dia { border-radius: 12px; border: 2px solid #d4e0dc; padding: 10px 12px; margin-bottom: 10px; }
        .dia.activo { border-color: var(--c); }
        .dia-cab { display: flex; justify-content: space-between; gap: 8px; font-weight: 700; margin-bottom: 6px; }
        .dia-libre { color: var(--suave); font-weight: 400; }
        .btn-quitar { border: none; background: transparent; color: #a82a21; font-weight: 700; cursor: pointer; padding: 6px 8px; }
        .totales { display: flex; justify-content: space-between; font-weight: 700; margin: 12px 0; }
        .condiciones { background: #fff4c7; border: 2px solid #e0a800; border-radius: 12px; padding: 14px; margin-bottom: 14px; color: #3d2f00; line-height: 1.45; }
        .condiciones strong { display: block; margin-bottom: 4px; }
        .btn-whatsapp { display: block; width: 100%; text-align: center; text-decoration: none; border: none; background: #1a8f45; color: #fff !important; padding: 14px; border-radius: 12px; font-size: 1.02rem; font-weight: 700; cursor: pointer; }
        .btn-whatsapp:disabled { background: #b9c7c4; color: #2f403d !important; cursor: default; }
        .nota { font-size: .88rem; color: var(--suave); margin: 10px 0 0; }
        .pais-tag { font-size: .8rem; padding: 2px 10px; border-radius: 999px; color: #fff; }
        .Argentina { background: #2b86c5; } .Brasil { background: #1f8a4c; } .Paraguay { background: #c93a30; }
        .grilla-mapas { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); gap: 20px; margin-top: 14px; }
        .mapa-tarjeta { background: var(--papel); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 10px rgba(11,37,64,.12); }
        .mapa-info { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
        .mapa-info h3 { margin: 0; font-size: 1.1rem; }
        .btn-link { display: inline-block; text-align: center; text-decoration: none; background: var(--rio); color: #fff; padding: 10px 14px; border-radius: 10px; font-weight: 700; }
        .guia-card { max-width: 640px; border-radius: 28px; overflow: hidden; padding: clamp(16px, 4vw, 34px);
          background: url('/fotos/tarjeta-guia.jpg') center / cover no-repeat, linear-gradient(135deg, #2f6f55 0%, #1f6f8b 60%, #7bbf9a 100%);
          box-shadow: 0 30px 60px -18px rgba(11,37,64,.55), 0 8px 20px rgba(11,37,64,.25); }
        .guia-capa { background: rgba(9,9,11,.72); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
          border: 1px solid rgba(255,255,255,.12); border-radius: 22px; padding: clamp(20px, 4vw, 34px); }
        .guia-sello { display: inline-block; font-size: .78rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #04261a; background: #10b981; border-radius: 999px; padding: 4px 12px; }
        .guia-capa h2 { margin: 12px 0 4px; font-family: Georgia, serif; font-size: clamp(1.5rem, 4vw, 2rem); line-height: 1.15; }
        .guia-titulo { margin: 0 0 18px; color: var(--suave); font-weight: 600; }
        .guia-datos { list-style: none; margin: 0 0 20px; padding: 0; display: grid; gap: 10px; font-size: 1.05rem; font-weight: 600; }
        .guia-datos li { overflow-wrap: anywhere; }
        .guia-datos a { color: var(--tinta); text-decoration: none; border-bottom: 2px solid #10b981; }
        .guia-botones { display: flex; flex-wrap: wrap; gap: 10px; }
        .guia-botones .btn-whatsapp, .guia-botones .btn-mail { width: auto; flex: 1 1 170px; }
        .btn-mail { display: block; text-align: center; text-decoration: none; background: #27272a; color: #f4f4f5 !important; border: 1px solid #3f3f46; padding: 14px; border-radius: 12px; font-size: 1.02rem; font-weight: 700; }
        .colab-vacio { background: var(--papel); border: 1px dashed #3f3f46; border-radius: 20px; padding: 28px 20px; text-align: center; margin-bottom: 18px; }
        .colab-vacio h3 { margin: 0 0 8px; font-family: Georgia, serif; }
        .colab-vacio p { margin: 0 auto 16px; max-width: 520px; color: var(--suave); line-height: 1.45; }
        .colab-vacio .btn-whatsapp { max-width: 320px; margin: 0 auto; }
        .colab-promo { display: inline-block; margin-top: 6px; padding: 4px 10px; border-radius: 999px; background: rgba(251,191,36,.18); border: 1px solid #f59e0b; color: #fde68a; font-size: .8rem; font-weight: 700; }
        .colab-card { background: var(--papel); border-radius: 24px; overflow: hidden; margin-bottom: 24px; border-top: 8px solid #1f8a4c; }
        .colab-card.destacado { position: relative; border: 2px solid #f59e0b; border-top: 7px solid #f59e0b; background: linear-gradient(165deg, #1b1812 0%, #141417 65%, #1c140f 100%); box-shadow: 0 0 0 1px rgba(245,158,11,.35), 0 14px 36px rgba(245,158,11,.18), 0 12px 32px rgba(0,0,0,.55); }
        .app.claro .colab-card.destacado { background: linear-gradient(165deg, #faf6ee 0%, #ffffff 68%, #fff7ed 100%); border: 2px solid #d97706; border-top: 7px solid #d97706; box-shadow: 0 0 0 1px rgba(217,119,6,.25), 0 12px 30px rgba(180,83,9,.14); }
        .colab-card.destacado .badge { background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%); color: #1c1917; font-weight: 800; letter-spacing: .04em; box-shadow: 0 2px 10px rgba(245,158,11,.35); }
        .colab-card.destacado .colab-promo { background: linear-gradient(135deg, rgba(251,191,36,.24) 0%, rgba(180,83,9,.22) 100%); border: 1px solid rgba(251,191,36,.55); color: #fde68a; font-weight: 700; padding: 5px 12px; }
        .app.claro .colab-card.destacado .colab-promo { background: #fef3c7; border-color: #d97706; color: #92400e; }
        .colab-sello-dest { position: absolute; top: 14px; right: 14px; z-index: 4; width: 74px; height: 74px; border-radius: 50%; border: 2px dashed #ea580c; outline: 1.5px solid rgba(251,191,36,.55); outline-offset: 3px; background: rgba(24,18,14,.84); color: #fdba74; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: .56rem; font-weight: 800; letter-spacing: .06em; line-height: 1.2; text-transform: uppercase; transform: rotate(-10deg); pointer-events: none; box-shadow: 0 4px 12px rgba(0,0,0,.35); }
        .app.claro .colab-sello-dest { background: rgba(250,246,238,.94); color: #9a3412; border-color: #9a3412; outline-color: rgba(217,119,6,.55); }
        .colab-helecho-deco { position: absolute; bottom: -6px; right: -6px; width: 112px; height: 112px; pointer-events: none; z-index: 1; opacity: .24; }
        .colab-card.destacado .colab-cuerpo { position: relative; z-index: 2; }
        .bento-mini-card { border: 1.5px solid rgba(245,158,11,.55); box-shadow: 0 4px 14px rgba(245,158,11,.12); }
        .bento-mini-dest { display: inline-block; font-size: .68rem; font-weight: 800; color: #fbbf24; letter-spacing: .04em; text-transform: uppercase; margin-bottom: 2px; }
        .app.claro .bento-mini-dest { color: #b45309; }
        .colab-cab { position: relative; overflow: hidden; display: flex; flex-wrap: wrap; align-items: center; gap: 18px; padding: 24px 24px 18px; }
        .colab-cab > *:not(.colab-cab-fondo) { position: relative; z-index: 2; }
        .colab-cab-fondo { position: absolute; top: 0; right: 0; bottom: 0; width: min(74%, 420px); pointer-events: none; z-index: 1; overflow: hidden; }
        .colab-cab-img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; opacity: .9; animation: lbEntrada .45s ease;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.35) 28%, rgba(0,0,0,.92) 68%, #000 100%), linear-gradient(180deg, #000 62%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.35) 28%, rgba(0,0,0,.92) 68%, #000 100%), linear-gradient(180deg, #000 62%, transparent 100%);
          -webkit-mask-composite: source-in; mask-composite: intersect; }
        .medallon { width: 120px; height: 120px; flex: none; border-radius: 50%; background: #fff; border: 4px solid #1f8a4c; box-shadow: 0 8px 20px rgba(11,37,64,.25); display: flex; align-items: center; justify-content: center; overflow: hidden; }
        .medallon img { width: 100%; height: 100%; object-fit: contain; padding: 8px; }
        .medallon-ini { font-family: Georgia, serif; font-size: 2.2rem; font-weight: 700; color: #1f8a4c; }
        .colab-cab h2 { margin: 6px 0; font-family: Georgia, serif; font-size: clamp(1.5rem, 4vw, 2rem); }
        .badge { display: inline-block; font-size: .75rem; font-weight: 700; background: #3a2e07; color: #fde68a; border: 1px solid #b45309; border-radius: 999px; padding: 2px 10px; }
        .cat { display: inline-block; font-size: .85rem; font-weight: 700; color: #6ee7b7; background: rgba(16,185,129,.18); border: 1px solid #065f46; border-radius: 999px; padding: 3px 12px; }
        .colab-cuerpo { display: grid; grid-template-columns: 1fr; gap: 22px; padding: 16px 24px 26px; align-items: start; }
        @media (min-width: 820px) { .colab-cuerpo { grid-template-columns: 1.2fr 1fr; } }
        .car-wrap { min-width: 0; }
        .carrusel { position: relative; border-radius: 16px; overflow: hidden; background: #0d2a35; aspect-ratio: 4 / 3; }
        .carrusel.clic { cursor: zoom-in; }
        .carrusel .slide { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transform: scale(1.06); transition: opacity .9s ease; }
        .carrusel .slide.activa { opacity: 1; animation: kenburns 5s linear forwards; }
        .carrusel.pausado .slide.activa { animation-play-state: paused; }
        @keyframes kenburns { from { transform: scale(1); } to { transform: scale(1.06); } }
        @media (prefers-reduced-motion: reduce) { .carrusel .slide.activa { animation: none; transform: scale(1); } }
        .car-vacio { display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; }
        .car-btn { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; width: 44px; height: 44px; border-radius: 50%; border: none; background: rgba(255,255,255,.9); color: #09090b; font-size: 1.8rem; line-height: 1; cursor: pointer; }
        .car-btn.prev { left: 10px; } .car-btn.next { right: 10px; }
        .car-badge { position: absolute; left: 12px; bottom: 12px; z-index: 2; display: flex; align-items: center; gap: 10px; padding: 5px 6px 5px 14px; border-radius: 999px; color: #fff; font-weight: 700; font-size: .85rem;
          background: rgba(10,25,35,.45); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); border: 1px solid rgba(255,255,255,.25); cursor: default; }
        .car-ampliar { border: none; background: rgba(255,255,255,.92); color: #09090b; font-weight: 700; font-size: .8rem; border-radius: 999px; padding: 6px 12px; cursor: pointer; }
        .thumbs { display: flex; gap: 6px; margin-top: 10px; padding: 6px 2px 10px; overflow: visible; }
        .thumb { flex: 1 1 0; width: auto; min-width: 0; max-width: 96px; aspect-ratio: 4 / 3; padding: 0; border-radius: 10px; overflow: hidden; border: 3px solid transparent; background: #0d2a35; cursor: pointer; opacity: .7; transition: opacity .2s, transform .2s, box-shadow .2s; }
        .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .thumb:hover { opacity: 1; }
        .thumb.activa { opacity: 1; border-color: #10b981; box-shadow: 0 0 0 2px #09090b, 0 6px 16px rgba(16,185,129,.6); transform: translateY(-2px); }
        .lightbox { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; background: rgba(5,15,25,.88);
          -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); touch-action: pan-y; animation: lbEntrada .2s ease; }
        @keyframes lbEntrada { from { opacity: 0; } to { opacity: 1; } }
        .lb-img { max-width: 92vw; max-height: 84vh; object-fit: contain; border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,.6); user-select: none; }
        .lb-btn { position: absolute; top: 50%; transform: translateY(-50%); width: 60px; height: 60px; border-radius: 50%; border: none; background: rgba(255,255,255,.9); color: #09090b; font-size: 2.4rem; line-height: 1; cursor: pointer; }
        .lb-btn.prev { left: 16px; } .lb-btn.next { right: 16px; }
        .lb-cerrar { position: absolute; top: 16px; right: 16px; width: 52px; height: 52px; border-radius: 50%; border: none; background: rgba(255,255,255,.9); color: #09090b; font-size: 1.5rem; cursor: pointer; }
        .lb-cont { position: absolute; top: 24px; left: 50%; transform: translateX(-50%); color: #fff; font-weight: 700; background: rgba(0,0,0,.5); padding: 4px 14px; border-radius: 999px; }
        @media (max-width: 600px) { .lb-btn { width: 48px; height: 48px; font-size: 2rem; } .lb-btn.prev { left: 8px; } .lb-btn.next { right: 8px; } }
        .colab-info p { margin: 0 0 14px; line-height: 1.5; }
        .colab-datos { list-style: none; margin: 0 0 14px; padding: 0; display: grid; gap: 8px; font-size: .95rem; }
        .colab-datos a { color: #34d399; font-weight: 600; }
        .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
        .chip { background: rgba(16,185,129,.15); color: #6ee7b7; font-size: .85rem; font-weight: 600; border-radius: 999px; padding: 4px 12px; }
        .colab-botones { display: flex; flex-wrap: wrap; gap: 10px; }
        .colab-botones .btn-whatsapp, .colab-botones .btn-link { width: auto; flex: 1 1 150px; }
        .btn-pase { width: auto; flex: 1 1 140px; min-height: 44px; padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(251,191,36,.45); background: rgba(251,191,36,.15); color: #fde68a; font-weight: 700; font-size: .92rem; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: transform .12s, background .15s; }
        .btn-pase:active { transform: scale(.98); }
        .app.claro .btn-pase { background: rgba(245,158,11,.14); border-color: rgba(217,119,6,.45); color: #92400e; }
        .pase-capa { position: fixed; inset: 0; z-index: 95; background: rgba(0,0,0,.72); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 20px; }
        .pase-caja { width: min(100%, 400px); background: #141417; color: #f4f4f5; border: 2px dashed rgba(52,211,153,.55); border-radius: 22px; padding: 22px 20px; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,.6); }
        .app.claro .pase-caja { background: #ffffff; color: #0f172a; border-color: #059669; }
        .pase-sello { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgba(16,185,129,.16); color: #34d399; font-size: .75rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; margin-bottom: 10px; }
        .app.claro .pase-sello { background: #d1fae5; color: #065f46; }
        .pase-caja h3 { margin: 4px 0 4px; font-family: Georgia, serif; font-size: 1.45rem; }
        .pase-cat { font-size: .85rem; color: var(--suave); margin-bottom: 12px; display: block; }
        .pase-beneficio { background: rgba(251,191,36,.15); border: 1px solid rgba(251,191,36,.35); border-radius: 12px; padding: 10px 12px; color: #fde68a; font-weight: 700; font-size: .95rem; margin-bottom: 14px; }
        .app.claro .pase-beneficio { background: #fef3c7; border-color: #f59e0b; color: #92400e; }
        .pase-codigo { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 1.35rem; font-weight: 800; letter-spacing: .08em; padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.14); margin: 0 auto 14px; display: inline-block; }
        .app.claro .pase-codigo { background: #f1f5f9; border-color: #cbd5e1; color: #0f172a; }
        .pase-datos { text-align: left; font-size: .9rem; display: grid; gap: 6px; padding: 12px 0; border-top: 1px dashed rgba(255,255,255,.15); border-bottom: 1px dashed rgba(255,255,255,.15); margin-bottom: 14px; }
        .app.claro .pase-datos { border-color: #cbd5e1; }
        .pase-ayuda { font-size: .8rem; color: var(--suave); margin: 0 0 14px; line-height: 1.4; }
        .pase-cerrar { width: 100%; min-height: 44px; border-radius: 12px; border: none; background: #10b981; color: #052e16; font-weight: 800; font-size: .95rem; cursor: pointer; }
        .firma { display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-top: 40px; }
        .firma-logo { height: 40px; width: auto; display: block; }
        .firma span { font-family: 'Caveat', 'Segoe Script', 'Bradley Hand', cursive; font-size: 1.6rem; color: var(--tinta); opacity: .85; }
        .app option { background: #1c1c21; color: #f4f4f5; }
        .historias { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; max-width: 540px; margin: 4px auto 22px; }
        .historia { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; padding: 0; border: none; background: transparent; color: #a1a1aa; font-family: inherit; cursor: pointer; }
        .historia.activa { color: var(--tinta); }
        .aro { position: relative; width: min(64px, 14.8vw); height: min(64px, 14.8vw); padding: 3px; border-radius: 50%; background: #3f3f46; transition: transform .2s; }
        .historia:hover .aro { transform: scale(1.06); }
        .historia.activa .aro { background: linear-gradient(45deg, #f9ce34, #ee2a7b 55%, #6228d7); box-shadow: 0 0 18px rgba(238,42,123,.45); }
        .aro-interior { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 3px solid #09090b; background: radial-gradient(circle at 30% 25%, #2e2e35, #141417); font-size: clamp(1.2rem, 4.8vw, 1.7rem); }
        .aro-cont { position: absolute; top: -3px; right: -3px; min-width: 20px; height: 20px; padding: 0 5px; display: flex; align-items: center; justify-content: center; border-radius: 999px; border: 2px solid #09090b; background: #10b981; color: #04261a; font-size: .72rem; font-weight: 800; }
        .historia-titulo { font-size: clamp(.56rem, 2.35vw, .76rem); font-weight: 700; white-space: nowrap; }
        .agenda-cab { margin-bottom: 14px; }
        .agenda-cab h2 { margin: 0 0 4px; font-family: Georgia, serif; font-size: clamp(1.4rem, 4vw, 1.8rem); }
        .agenda-cab p { margin: 0; color: var(--suave); font-size: .92rem; }
        .agenda-filtros { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 16px; }
        .agenda-pill { flex: none; border: 1px solid #27272a; background: var(--papel); color: var(--tinta); border-radius: 999px; padding: 8px 14px; font-family: inherit; font-weight: 700; font-size: .84rem; cursor: pointer; white-space: nowrap; }
        .agenda-pill.activa { background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; border-color: #10b981; }
        .agenda-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); gap: 18px; }
        .agenda-card { background: var(--papel); border: 1px solid #27272a; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 10px 28px rgba(0,0,0,.4); }
        .agenda-foto { width: 100%; height: 170px; object-fit: cover; display: block; background: #1c1c21; }
        .agenda-cuerpo { padding: 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
        .agenda-badge { align-self: flex-start; font-size: .74rem; font-weight: 800; padding: 3px 10px; border-radius: 999px; background: rgba(16,185,129,.16); color: #6ee7b7; border: 1px solid #065f46; }
        .agenda-cuerpo h3 { margin: 0; font-family: Georgia, serif; font-size: 1.15rem; }
        .agenda-meta { font-size: .84rem; color: var(--suave); display: grid; gap: 3px; }
        .agenda-desc { margin: 2px 0 6px; font-size: .9rem; line-height: 1.45; }
        .app.claro .agenda-pill, .app.claro .agenda-card { border-color: #d4d4d8; box-shadow: 0 6px 20px rgba(0,0,0,.07); }
        .app.claro .agenda-badge { color: #059669; border-color: #a7f3d0; }
        .caja, .pais-bloque, .mapa-tarjeta, .colab-card { box-shadow: 0 0 0 1px #27272a, 0 12px 32px rgba(0,0,0,.55); }
        .tarjeta, .combo { border: 1px solid #27272a; }
        .tarjeta-foto { background: #27272a; }
        .campo select, .campo input[type="text"], .campo input[type="number"], .asignar select { background: #1c1c21; border: 2px solid #27272a; color: #f4f4f5; }
        .campo select:focus, .campo input:focus, .asignar select:focus { border-color: #10b981; }
        .campo input::placeholder { color: #71717a; }
        .btn-info { border-color: #3f3f46; color: #6ee7b7; }
        .info { background: #141417; border: 1px solid #27272a; }
        .resumen { background: rgba(16,185,129,.12); border-left-color: #10b981; }
        .combos { background: #141417; }
        .btn-agregar { background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; }
        .btn-agregar:disabled { background: #27272a; color: #71717a; }
        .alerta { background: #3b1213; color: #fecaca; border: 1px solid #7f1d1d; }
        .alerta.global { background: #3a2e07; color: #fde68a; border-color: #854d0e; }
        .btn-link { background: linear-gradient(135deg, #fbbf24, #fb923c); color: #1c0b00; }
        .btn-whatsapp { background: linear-gradient(135deg, #25d366, #10b981); color: #04261a !important; }
        .btn-whatsapp:disabled { background: #27272a; color: #71717a !important; }
        .condiciones { background: #2a2208; border-color: #b45309; color: #fde68a; }
        .dia { border-color: #27272a; }
        .btn-quitar { color: #f87171; }
        .etq { background: #3a2e07; color: #fde68a; }
        .deslizable { position: relative; touch-action: pan-y; transition: transform .25s ease; }
        .deslizable.puede { cursor: grab; }
        .deslizable.arrastrando { transition: none; cursor: grabbing; user-select: none; -webkit-user-select: none; }
        .swipe { position: relative; height: 34px; margin: 0 14px 14px; border-radius: 999px; background: #27272a; overflow: hidden; display: flex; align-items: center; justify-content: center; }
        .swipe-fill { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #059669, #34d399); }
        .swipe span { position: relative; font-size: .8rem; font-weight: 700; color: #f4f4f5; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
        .ruta { position: relative; margin: 6px 0 4px 10px; padding-left: 22px; border-left: 3px solid var(--c); }
        .nodo { position: relative; display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 0; }
        .nodo::before { content: ""; position: absolute; left: -31px; top: 50%; width: 14px; height: 14px; margin-top: -7px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 4px #141417; }
        .nodo.opcional::before { background: #fbbf24; }
        .nodo small { display: block; color: var(--suave); }
        .flecha { display: block; font-size: .8rem; font-weight: 700; color: #fbbf24; letter-spacing: -1px; }
        .entrada { margin: 0; font-size: .85rem; font-weight: 700; color: #6ee7b7; }
        .oficial { display: block; margin-top: 3px; color: var(--suave); font-size: .8rem; }
        .campo .ayuda { display: block; margin-top: 4px; color: var(--suave); font-size: .78rem; }
        .presupuesto { display: grid; gap: 4px; margin: 0 0 14px; padding: 14px; border-radius: 12px; background: rgba(16,185,129,.1); border: 1px solid #065f46; }
        .presupuesto-monto { font-size: 1.5rem; font-weight: 800; color: #34d399; }
        .presupuesto small { color: var(--suave); line-height: 1.4; }
        .presupuesto b { color: var(--tinta); }
        .condiciones p { margin: 0 0 8px; }
        .condiciones p:last-child { margin: 0; }
        .condiciones .importante { font-weight: 700; }
        .planes { background: #141417; border: 1px dashed #3f3f46; border-radius: 16px; padding: 14px; }
        .planes-titulo { margin: 0 0 10px; font-weight: 700; font-size: .95rem; }
        .planes-botones { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr)); gap: 10px; }
        .plan { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 12px; border: 1px solid #27272a; border-radius: 14px; background: linear-gradient(135deg, #1c1c21, #141417); color: #f4f4f5; font-family: inherit; text-align: left; cursor: pointer; transition: transform .15s, border-color .15s; }
        .plan:hover { border-color: #10b981; transform: translateY(-2px); }
        .plan:active { transform: scale(.98); }
        .plan-icono { font-size: 1.4rem; }
        .plan-nombre { font-weight: 800; font-size: 1rem; background: linear-gradient(90deg, #fbbf24, #fb923c); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .plan-detalle { font-size: .78rem; color: #a1a1aa; }
        .plan-ok { margin: 10px 0 0; font-size: .88rem; color: #6ee7b7; }
        .excede { color: #fbbf24; }
        .campo.falta input { border-color: #f59e0b; box-shadow: 0 0 0 4px rgba(245,158,11,.35); animation: latido 1.2s ease-in-out 2; }
        @keyframes latido { 50% { box-shadow: 0 0 0 8px rgba(245,158,11,.15); } }
        @media (prefers-reduced-motion: reduce) { .campo.falta input { animation: none; } }
        .aviso-nombre { margin: 8px 0 0; padding: 8px 10px; border-radius: 10px; background: #3a2e07; color: #fde68a; border: 1px solid #854d0e; font-size: .85rem; line-height: 1.35; }
        .barra-movil { display: none; position: fixed; left: 10px; right: 10px; bottom: calc(10px + env(safe-area-inset-bottom, 0px)); z-index: 500; align-items: center; justify-content: space-between; gap: 10px;
          padding: 10px 10px 10px 16px; border-radius: 18px; border: 1px solid #10b981; background: rgba(9,9,11,.82); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
          box-shadow: 0 10px 30px rgba(0,0,0,.6), 0 0 0 1px rgba(16,185,129,.2); font-weight: 700; font-size: .92rem; }
        .barra-movil button { flex: none; border: none; border-radius: 999px; padding: 10px 16px; background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; font-family: inherit; font-weight: 800; font-size: .9rem; cursor: pointer; }
        .carrito { scroll-margin-top: 12px; }
        @media (max-width: 899px) { .barra-movil { display: flex; } .app.con-barra { padding-bottom: 104px; } }
        .app { overflow-x: clip; }
        .colab-card, .caja, .pais-bloque { max-width: 100%; }
        .act { background: #1c1c21; border: 1px solid #27272a; border-radius: 14px; overflow: hidden; }
        .act.abierta { border-color: #3f3f46; }
        .act.conectada { border-color: #065f46; }
        .barra-act { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: none; background: transparent; color: var(--tinta); font-family: inherit; text-align: left; cursor: pointer; }
        .barra-act:hover { background: rgba(255,255,255,.03); }
        .act.abierta > .barra-act { background: rgba(16,185,129,.08); }
        .barra-miniatura { width: 48px; height: 48px; flex: none; border-radius: 10px; object-fit: cover; display: block; background: #27272a; }
        .barra-texto { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .barra-titulo { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
        .barra-nombre { font-weight: 800; font-size: .95rem; line-height: 1.2; }
        .badge-conectado { font-size: .7rem; font-weight: 800; padding: 1px 8px; border-radius: 999px; background: #10b981; color: #04261a; white-space: nowrap; }
        .barra-meta { font-size: .78rem; line-height: 1.3; color: var(--suave); }
        .tags-fila { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
        .tag-chip { font-size: .68rem; padding: 2px 7px; border-radius: 999px; background: rgba(255,255,255,.06); border: 1px solid #3f3f46; color: #d4d4d8; white-space: nowrap; }
        .barra-flecha { flex: none; min-width: 54px; display: flex; flex-direction: column; align-items: center; font-size: .7rem; font-weight: 700; color: #6ee7b7; }
        .barra-flecha b { font-size: 1rem; line-height: 1; }
        .act .tarjeta, .act .combo { border: none; border-top: 1px solid #27272a; border-radius: 0; }
        .combos-lista { display: flex; flex-direction: column; gap: 8px; }
        @media (min-width: 700px) { .tarjeta-foto { height: 220px; } }
        .tangara-posado { display: flex; align-items: flex-end; justify-content: flex-end; gap: 8px; margin: 0 0 -6px; padding: 0 8px; position: relative; z-index: 5; }
        .tangara-posado.esquina { position: fixed; bottom: 14px; right: 14px; z-index: 600; margin: 0; max-width: min(310px, calc(100vw - 24px)); pointer-events: none; }
        .tangara-posado.esquina .tangara-globo, .tangara-posado.esquina .tangara-ave { pointer-events: auto; }
        .tangara-posado.volando .tangara-ave { animation: vueloSalto .6s ease-out; }
        @keyframes vueloSalto { 0% { transform: translate(-26px, -28px) scale(1.08) rotate(-8deg); } 60% { transform: translate(4px, -10px) rotate(3deg); } 100% { transform: translate(0, 0) scale(1) rotate(0); } }
        .tangara-ave { width: 58px; height: auto; flex: none; filter: drop-shadow(0 6px 12px rgba(0,0,0,.55)); animation: flotarAve 3s ease-in-out infinite; }
        @keyframes flotarAve { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .tangara-globo { max-width: 440px; background: rgba(20,20,23,.94); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
          border: 1px solid #34d399; border-radius: 14px; padding: 8px 11px; color: #f4f4f5; box-shadow: 0 8px 22px rgba(0,0,0,.45); font-size: .78rem; line-height: 1.35; }
        .tangara-cab { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 2px; color: #34d399; font-size: .74rem; }
        .tangara-cerrar { border: none; background: transparent; color: #a1a1aa; cursor: pointer; font-size: .85rem; padding: 0 4px; }
        .tangara-globo p { margin: 0; }
        .tangara-acciones { display: flex; gap: 6px; margin-top: 7px; flex-wrap: wrap; }
        .tangara-rapidos .t-btn { flex: 1 1 auto; white-space: nowrap; }
        .t-btn { flex: 1; border: none; border-radius: 999px; padding: 5px 8px; font-family: inherit; font-weight: 700; font-size: .73rem; cursor: pointer; }
        .t-btn.si { background: linear-gradient(135deg, #34d399, #10b981); color: #04261a; }
        .t-btn.no { background: #27272a; color: #e4e4e7; border: 1px solid #3f3f46; }
        .tangara-mini { position: fixed; bottom: 76px; right: 12px; z-index: 600; display: flex; align-items: center; gap: 5px; padding: 4px 10px 4px 5px;
          border-radius: 999px; border: 1px solid #34d399; background: rgba(20,20,23,.9); color: #f4f4f5; font-family: inherit; font-weight: 700; font-size: .73rem;
          cursor: pointer; box-shadow: 0 6px 16px rgba(0,0,0,.5); }
        .tangara-mini img { width: 26px; height: 26px; object-fit: contain; }
        @media (max-width: 480px) { .tangara-ave { width: 50px; } .tangara-globo { font-size: .74rem; padding: 7px 10px; } }
        .btn-mapa { border: 2px solid #fbbf24; background: rgba(251,191,36,.1); color: #fbbf24; padding: 8px 10px; border-radius: 10px; font-weight: 700; cursor: pointer; font-family: inherit; font-size: .88rem; }
        .btn-mapa:hover { background: rgba(251,191,36,.2); }
        .mapa-img-wrap { position: relative; cursor: zoom-in; background: #1c1c21; overflow: hidden; }
        .mapa-img { width: 100%; height: 240px; object-fit: cover; display: block; transition: transform .25s ease; }
        .mapa-img-wrap:hover .mapa-img { transform: scale(1.03); }
        .mapa-zoom-badge { position: absolute; right: 10px; bottom: 10px; background: rgba(9,9,11,.78); color: #f4f4f5; font-size: .76rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.2); }
        .mapa-botones { display: flex; gap: 8px; flex-wrap: wrap; }
        .mapa-botones .btn-mapa, .mapa-botones .btn-link { flex: 1 1 120px; text-align: center; }
        .mapa-modal { flex-direction: column; padding: 14px; gap: 10px; }
        .mapa-toolbar { width: 100%; max-width: 960px; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #141417; border: 1px solid #27272a; padding: 10px 14px; border-radius: 14px; color: #f4f4f5; }
        .mapa-zoom-btns { display: flex; align-items: center; gap: 6px; }
        .mapa-zoom-btns button { border: 1px solid #3f3f46; background: #27272a; color: #f4f4f5; width: 34px; height: 34px; border-radius: 10px; font-size: 1.1rem; font-weight: 800; cursor: pointer; }
        .mapa-zoom-btns button.cerrar { background: #7f1d1d; border-color: #991b1b; }
        .mapa-zoom-btns span { min-width: 44px; text-align: center; font-size: .85rem; font-weight: 700; }
        .mapa-scroll { width: 100%; max-width: 960px; max-height: calc(100vh - 96px); overflow: auto; border-radius: 14px; display: flex; justify-content: center; align-items: flex-start; }
        .mapa-scroll img { height: auto; border-radius: 12px; display: block; }
        .tips-card { background: var(--papel); border: 1px solid #27272a; border-radius: 16px; overflow: hidden; box-shadow: 0 0 0 1px #27272a, 0 8px 24px rgba(0,0,0,.45); }
        .tips-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px; border: none; background: transparent; color: var(--tinta); font-family: inherit; font-weight: 700; font-size: .95rem; cursor: pointer; text-align: left; }
        .tips-body { padding: 0 16px 16px; display: grid; gap: 10px; font-size: .88rem; line-height: 1.45; }
        .tips-item { background: var(--niebla); border-radius: 10px; padding: 10px 12px; border: 1px solid #27272a; }
        .tips-item strong { display: block; margin-bottom: 3px; color: #34d399; }
        .tips-item p { margin: 0; color: var(--suave); }
        .carrito-cab { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
        .carrito-cab h2 { margin: 0; }
        .btn-limpiar { border: 1px solid #7f1d1d; background: rgba(127,29,29,.22); color: #fca5a5; border-radius: 999px; padding: 6px 12px; font-size: .78rem; font-weight: 700; cursor: pointer; }
        .app.claro { --tinta: #182720; --rio: #059669; --niebla: #f0f5f2; --papel: #ffffff; --suave: #52665c; --fondo: #f4f7f2; color-scheme: light; background: #f4f7f2; color: #182720; }
        .app.claro .bienvenida-capa { background: rgba(228,228,231,.65); }
        .app.claro .bienvenida-card { background: rgba(255,255,255,.97); border-color: #059669; box-shadow: 0 20px 50px rgba(0,0,0,.18); }
        .app.claro .bienvenida-card p { color: #3f3f46; }
        .app.claro .bienvenida-preg { color: #18181b !important; }
        .app.claro .bienvenida-sello { color: #059669; background: rgba(16,185,129,.12); border-color: #a7f3d0; }
        .app.claro .b-btn.no { background: #f4f4f5; color: #18181b; border-color: #d4d4d8; }
        .app.claro .chat-caja { border-color: #059669; box-shadow: 0 20px 50px rgba(0,0,0,.22); }
        .app.claro .chat-cab, .app.claro .chat-faqs, .app.claro .chat-form, .app.claro .chat-wa, .app.claro .chat-burbuja.bot { border-color: #d4d4d8; }
        .app.claro .chat-cerrar { background: #f4f4f5; color: #18181b; border-color: #d4d4d8; }
        .app.claro .chat-faq-btn, .app.claro .chat-form input { border-color: #cbd5e1; }
        .app.claro .chat-wa { color: #059669; }
        .app.claro .check-pill { border-color: #cbd5e1; background: #f8fafc; }
        .app.claro .check-pill.activo { border-color: #059669; background: rgba(16,185,129,.12); color: #065f46; }
        .app.claro .acc-nota { background: rgba(2,132,199,.08); }
        .app.claro .bento-buscador, .app.claro .bento-mini-card { border-color: #d4d4d8; box-shadow: 0 4px 16px rgba(0,0,0,.08); }
        .app.claro .bento-limpiar, .app.claro .bento-mini-map { background: #e4e4e7; color: #18181b; border-color: #cbd5e1; }
        .app.claro .portada { border-color: #d4d4d8; }
        .app.claro .clima-tira, .app.claro .clima-chip { border-color: #d4d4d8; }
        .app.claro .caja, .app.claro .pais-bloque, .app.claro .mapa-tarjeta, .app.claro .colab-card, .app.claro .tips-card, .app.claro .colab-vacio { box-shadow: 0 0 0 1px #d4d4d8, 0 8px 24px rgba(0,0,0,.08); border-color: #d4d4d8; }
        .app.claro .campo select, .app.claro .campo input[type="text"], .app.claro .campo input[type="number"], .app.claro .asignar select { background: #ffffff; border-color: #cbd5e1; color: #18181b; }
        .app.claro option { background: #ffffff; color: #18181b; }
        .app.claro .planes { background: #ffffff; border-color: #cbd5e1; }
        .app.claro .plan { background: #f8fafc; border-color: #cbd5e1; color: #18181b; }
        .app.claro .plan-detalle { color: #52525b; }
        .app.claro .act { background: #f8fafc; border-color: #d4d4d8; }
        .app.claro .act.conectada { border-color: #10b981; }
        .app.claro .tarjeta, .app.claro .combo, .app.claro .info, .app.claro .combos, .app.claro .tips-item { background: #ffffff; border-color: #d4d4d8; }
        .app.claro .tag-chip { background: #e4e4e7; border-color: #cbd5e1; color: #27272a; }
        .app.claro .barra-flecha, .app.claro .btn-info, .app.claro .entrada { color: #059669; }
        .app.claro .tangara-globo { background: rgba(255,255,255,.96); color: #18181b; border-color: #059669; }
        .app.claro .tangara-cab { color: #059669; }
        .app.claro .aro-interior { border-color: #e4e4e7; background: #ffffff; }
        .app.claro .historia { color: #52525b; }
        .app.claro .barra-movil { background: rgba(255,255,255,.94); color: #18181b; }
        .app.claro .guia-capa { background: rgba(255,255,255,.85); color: #18181b; }
        .app.claro .btn-limpiar { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
        .app.claro .btn-mapa { color: #b45309; border-color: #d97706; background: rgba(245,158,11,.12); }
        .app.claro .nodo::before { box-shadow: 0 0 0 4px #ffffff; }
        .app.claro .dia { border-color: #cbd5e1; }
        .app.claro .colab-promo { color: #92400e; background: rgba(245,158,11,.15); }

        .app { padding-bottom: 108px !important; }

        /* ---------- BIENVENIDA GUÍA ---------- */
        .bienvenida-guia { margin: 4px 0 2px; padding: 10px 14px; list-style: none; text-align: left; background: rgba(255,255,255,.04); border: 1px solid rgba(52,211,153,.22); border-radius: 14px; display: flex; flex-direction: column; gap: 6px; font-size: .82rem; line-height: 1.35; color: #e4e4e7; width: 100%; }
        .bienvenida-guia strong { color: #6ee7b7; }
        .bienvenida-capa { background: rgba(244, 247, 242, 0.78) !important; }
        .bienvenida-onboarding {
          max-height: 92vh;
          overflow-y: auto;
          padding: 20px 18px 22px;
          gap: 8px;
          background-color: #f8faf6 !important;
          background-size: cover;
          background-position: center top;
          background-repeat: no-repeat;
          border: 1.5px solid rgba(36, 180, 126, 0.35) !important;
          box-shadow: 0 22px 54px rgba(18, 42, 32, 0.2) !important;
          color: #1a3829;
        }
        .bienvenida-onboarding .bienvenida-ave { width: clamp(104px, 28vw, 138px); filter: drop-shadow(0 10px 14px rgba(24, 42, 32, 0.28)); }
        .bienvenida-onboarding h2 { color: #1a3829 !important; font-family: 'Outfit', 'Segoe UI', sans-serif; font-weight: 900; letter-spacing: -0.02em; }
        .bienvenida-onboarding p { color: #2f4a3c !important; }
        .bienvenida-onboarding .bienvenida-preg { color: #1a3829 !important; font-weight: 800; }
        .bienvenida-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 9px;
          text-align: left;
          margin-top: 4px;
          background: rgba(255, 255, 255, 0.78);
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.92);
          border-radius: 18px;
          padding: 14px;
          box-shadow: 0 8px 22px rgba(24, 52, 40, 0.08);
        }
        .b-fila-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .b-campo label { display: block; font-size: .78rem; font-weight: 700; color: #243e31; margin-bottom: 4px; }
        .b-campo input, .b-campo select { width: 100%; padding: 9px 10px; border-radius: 10px; border: 1.5px solid #cbd9d0; background: #ffffff; color: #182720; font-size: .92rem; font-family: inherit; }
        .b-campo input::placeholder { color: #7c9186; }
        .b-campo input:focus, .b-campo select:focus { border-color: #1f8a65; outline: none; }
        .bienvenida-onboarding .check-pill { background: #ffffff; border-color: #cbd9d0; color: #1c2b24; }
        .bienvenida-onboarding .check-pill.activo { background: rgba(16, 185, 129, 0.14); border-color: #10b981; color: #065f46; }
        .bienvenida-onboarding .desglose-chicos { background: rgba(16, 185, 129, 0.09); border-color: rgba(16, 185, 129, 0.35); }
        .bienvenida-onboarding .desglose-chicos label { color: #1c2b24; }
        .bienvenida-onboarding .desglose-chicos input { background: #ffffff; border: 1.5px solid #cbd9d0; color: #182720; border-radius: 8px; }
        .bienvenida-onboarding .b-btn.si { background: linear-gradient(90deg, #1b86c6 0%, #24b47e 100%); color: #ffffff; box-shadow: 0 8px 18px rgba(27, 134, 198, 0.26); }
        .bienvenida-onboarding .b-btn.no { background: rgba(24, 46, 36, 0.07); color: #243e31; border: 1px solid #cbd9d0; }

        /* ---------- FONDO DINÁMICO POR ATRACTIVO ---------- */
        .fondo-atractivo-capa { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; opacity: 0; transition: opacity .45s ease; }
        .fondo-atractivo-capa.visible { opacity: 1; }
        .fondo-atractivo-halo { position: absolute; right: -10%; bottom: -10%; width: 78%; height: 68%; border-radius: 50%; background: radial-gradient(circle, rgba(185,115,65,.22) 0%, rgba(16,185,129,.08) 45%, transparent 72%); filter: blur(22px); }
        .fondo-atractivo-img { position: absolute; right: 0; bottom: 0; width: min(100vw, 520px); max-height: 86vh; object-fit: contain; object-position: right bottom; opacity: .68;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.85) 38%, #000 100%), linear-gradient(180deg, transparent 0%, #000 16%);
          mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.85) 38%, #000 100%), linear-gradient(180deg, transparent 0%, #000 16%);
          -webkit-mask-composite: source-in; mask-composite: intersect; }
        .fondo-atractivo-capa.claro .fondo-atractivo-img { opacity: .82; }
        .app.con-fondo-atractivo .caja, .app.con-fondo-atractivo .pais-bloque, .app.con-fondo-atractivo .tarjeta { background: rgba(20, 20, 23, 0.82); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
        .app.claro.con-fondo-atractivo .caja, .app.claro.con-fondo-atractivo .pais-bloque, .app.claro.con-fondo-atractivo .tarjeta { background: rgba(255, 255, 255, 0.84); }

        /* ---------- PANTALLA DE INICIO (ESTILO ACUARELA BOTÁNICA) ---------- */
        .app.en-inicio { padding-top: 10px !important; }
        .app.en-inicio.claro { background: #f4f7f2 !important; color: #1d2b24 !important; }
        .app.en-inicio:not(.claro) { background: #090d0c !important; color: #f4f4f5 !important; }
        .app.en-inicio .fondo-portada { display: none; }
        .app.en-inicio.claro .firma span { color: #243b31; opacity: .92; }
        .app.en-inicio:not(.claro) .firma span { color: #e4e4e7; opacity: .88; }
        .titulo-typo-interna { margin: 4px 0 8px; font-family: 'Outfit', 'Segoe UI', sans-serif; font-weight: 900; letter-spacing: -0.02em; font-size: clamp(2rem, 6.2vw, 3.1rem); line-height: 1.05; color: #ffffff !important; text-shadow: 0 3px 14px rgba(0, 0, 0, 0.52); }
        .inicio-papel {
          position: relative;
          max-width: 440px;
          margin: 0 auto;
          padding: 14px 16px 22px;
          border-radius: 28px;
          overflow: hidden;
          background-color: #f8faf6;
          background-size: cover;
          background-position: center top;
          background-repeat: no-repeat;
          color: #1c2b24;
          display: flex;
          flex-direction: column;
          gap: 12px;
          box-shadow: 0 18px 46px rgba(15, 36, 26, 0.14);
        }
        .inicio-papel > * { position: relative; z-index: 2; }
        .inicio-top { display: flex; justify-content: flex-end; }
        .inicio-top .controles-top { position: static; flex-wrap: nowrap; gap: 5px; }
        .inicio-top .ctrl-top { height: 28px; min-width: 28px; padding: 0 8px; font-size: .7rem; background: rgba(255, 255, 255, 0.82); color: #1c2b24; border-color: rgba(29, 53, 45, 0.18); box-shadow: 0 2px 6px rgba(0,0,0,.06); }
        .inicio-top .ctrl-top.activo { background: #1f8a65; color: #ffffff; border-color: #1f8a65; }
        .inicio-cabecera { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 2px; margin-top: 0; }
        .inicio-hola { margin: 0; font-size: clamp(1rem, 4.2vw, 1.15rem); font-weight: 700; color: #2b4236; letter-spacing: .01em; }
        .inicio-marca-typo { margin: 0; font-family: 'Outfit', 'Segoe UI', sans-serif; font-weight: 900; letter-spacing: -0.02em; font-size: clamp(1.9rem, 8.2vw, 2.45rem); line-height: 1.05; color: #1a3829 !important; text-shadow: 0 2px 8px rgba(255, 255, 255, 0.85); }
        .inicio-marca-typo::after { content: ""; display: block; width: 64px; height: 3.5px; margin: 6px auto 0; border-radius: 999px; background: linear-gradient(90deg, #1b86c6, #24b47e, #d97706); }
        .inicio-escena { position: relative; display: flex; justify-content: flex-start; align-items: flex-end; height: clamp(176px, 28vh, 230px); margin-top: 2px; margin-bottom: -16px; padding-left: 8%; }
        .inicio-ave-wrap { position: relative; z-index: 2; height: 90%; display: flex; align-items: flex-end; justify-content: center; cursor: pointer; margin-bottom: 6px; }
        .inicio-ave { height: 92%; width: auto; max-width: 48vw; object-fit: contain; filter: drop-shadow(0 12px 14px rgba(28, 36, 30, 0.32)); animation: flotarAve 3.2s ease-in-out infinite; }
        .inicio-globo { position: absolute; z-index: 3; top: 4px; right: 0; max-width: 44%; border: none; background: #e3ebef; color: #1b2c25; font-family: inherit; font-size: .78rem; font-weight: 700; line-height: 1.25; text-align: left; padding: 9px 11px; border-radius: 18px 18px 18px 4px; box-shadow: 0 6px 16px rgba(22, 42, 34, 0.14); cursor: pointer; transition: transform .18s; }
        .inicio-globo small { display: block; margin-top: 3px; font-size: .68rem; font-weight: 600; color: #0f766e; }
        .inicio-globo:hover { transform: scale(1.03); }
        .inicio-glass { position: relative; z-index: 3; background: rgba(255, 255, 255, 0.72); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); border: 1.5px solid rgba(255, 255, 255, 0.9); border-radius: 20px; padding: 14px 16px; box-shadow: 0 12px 28px rgba(28, 52, 42, 0.14); display: flex; flex-direction: column; gap: 9px; color: #1c2b24; }
        .inicio-fecha { text-align: center; font-size: .78rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: #1e2d26; padding-bottom: 4px; }
        .inicio-fila { display: flex; align-items: center; gap: 11px; font-size: .9rem; font-weight: 600; color: #1e2d26; line-height: 1.3; }
        .inicio-ico { width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: .95rem; flex: none; }
        .inicio-ico.ico-sol { background: rgba(251, 191, 36, 0.22); }
        .inicio-ico.ico-ok { background: #16a34a; color: #ffffff; font-weight: 900; font-size: .88rem; }
        .inicio-ico.ico-hora { background: rgba(28, 43, 36, 0.08); }
        .inicio-fila-clima { width: 100%; border: none; background: rgba(255, 255, 255, 0.55); border-radius: 13px; padding: 6px 10px 6px 6px; margin: -2px 0; font-family: inherit; text-align: left; cursor: pointer; transition: background .16s, transform .14s; }
        .inicio-fila-clima:hover:not(:disabled) { background: rgba(255, 255, 255, 0.85); }
        .inicio-fila-clima:disabled { cursor: default; background: transparent; padding: 0; }
        .inicio-clima-txt { flex: 1; min-width: 0; }
        .inicio-clima-toggle { flex: none; font-size: .68rem; font-weight: 800; color: #0f766e; background: rgba(15, 118, 110, 0.12); padding: 4px 8px; border-radius: 999px; white-space: nowrap; }
        .inicio-clima-detalle { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 14px; background: rgba(244, 249, 246, 0.88); border: 1px solid rgba(15, 118, 110, 0.18); animation: fadeInClima .18s ease-out; }
        @keyframes fadeInClima { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        .inicio-clima-chips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; font-size: .74rem; color: #2b4236; }
        .inicio-clima-chips span { background: rgba(255, 255, 255, 0.8); padding: 5px 8px; border-radius: 9px; border: 1px solid rgba(29, 53, 45, 0.08); }
        .inicio-clima-horas { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
        .inicio-hora-item { flex: 0 0 auto; min-width: 64px; padding: 7px 6px; border-radius: 12px; background: rgba(255, 255, 255, 0.9); border: 1px solid rgba(29, 53, 45, 0.1); display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: .72rem; color: #1e2d26; }
        .inicio-hora-item.ahora { background: rgba(16, 185, 129, 0.15); border-color: #10b981; }
        .inicio-hora-item .hora-lbl { font-size: .66rem; font-weight: 800; color: #0f766e; }
        .inicio-hora-item .hora-ico { font-size: 1.05rem; line-height: 1.1; }
        .inicio-hora-item .hora-temp { font-size: .86rem; font-weight: 800; color: #182720; }
        .inicio-hora-item .hora-sub { font-size: .63rem; color: #52665c; white-space: nowrap; }
        .inicio-clima-cerrar { align-self: center; border: none; background: rgba(15, 118, 110, 0.12); color: #0f766e; font-family: inherit; font-size: .7rem; font-weight: 800; padding: 4px 12px; border-radius: 999px; cursor: pointer; }
        .inicio-cta { width: 100%; border: none; border-radius: 16px; padding: 14px 18px; background: linear-gradient(90deg, #1b86c6 0%, #24b47e 100%); color: #ffffff; font-family: inherit; font-size: .95rem; font-weight: 800; letter-spacing: .03em; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; box-shadow: 0 10px 22px rgba(27, 134, 198, 0.28); transition: transform .16s, box-shadow .16s; }
        .inicio-cta:hover { transform: translateY(-2px); box-shadow: 0 14px 28px rgba(27, 134, 198, 0.36); }
        .inicio-cta:active { transform: scale(.98); }
        .inicio-cta-ico { font-size: 1.15rem; }
        .inicio-cta-badge { background: rgba(0, 0, 0, 0.22); padding: 3px 10px; border-radius: 999px; font-size: .74rem; white-space: nowrap; }
        .inicio-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .inicio-card-btn { position: relative; overflow: hidden; background: rgba(255, 255, 255, 0.92); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border: 1px solid rgba(30, 56, 44, 0.09); border-radius: 16px; padding: 12px 13px; color: #1c2b24; font-family: inherit; text-align: left; display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer; box-shadow: 0 6px 16px rgba(28, 52, 42, 0.1); transition: transform .16s, border-color .16s; min-width: 0; }
        .inicio-card-btn:hover { transform: translateY(-2px); border-color: #10b981; }
        .inicio-card-ico { font-size: 1.25rem; line-height: 1; flex: none; }
        .inicio-card-btn strong { display: block; font-size: .76rem; font-weight: 800; letter-spacing: .02em; line-height: 1.2; color: #182720; }
        .inicio-card-btn small { display: block; margin-top: 2px; font-size: .66rem; line-height: 1.22; color: #52665c; }

        /* Modo oscuro en Pantalla de Inicio */
        .inicio-papel:not(.claro) { background-color: #0e1714; color: #f4f4f5; box-shadow: 0 18px 46px rgba(0, 0, 0, 0.55); border: 1px solid rgba(52, 211, 153, 0.16); }
        .inicio-papel:not(.claro) .inicio-top .ctrl-top { background: rgba(20, 28, 25, 0.85); color: #f4f4f5; border-color: rgba(255, 255, 255, 0.18); }
        .inicio-papel:not(.claro) .inicio-top .ctrl-top.activo { background: #10b981; color: #04261a; border-color: #10b981; }
        .inicio-papel:not(.claro) .inicio-hola { color: #6ee7b7; }
        .inicio-papel:not(.claro) .inicio-marca-typo { color: #ffffff !important; text-shadow: 0 3px 14px rgba(0, 0, 0, 0.65); }
        .inicio-papel:not(.claro) .inicio-globo { background: rgba(24, 34, 30, 0.94); color: #f4f4f5; border: 1px solid rgba(52, 211, 153, 0.35); }
        .inicio-papel:not(.claro) .inicio-globo small { color: #6ee7b7; }
        .inicio-papel:not(.claro) .inicio-glass { background: rgba(16, 24, 21, 0.78); border-color: rgba(255, 255, 255, 0.14); color: #f4f4f5; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45); }
        .inicio-papel:not(.claro) .inicio-fecha { color: #34d399; }
        .inicio-papel:not(.claro) .inicio-fila { color: #f4f4f5; }
        .inicio-papel:not(.claro) .inicio-ico.ico-hora { background: rgba(255, 255, 255, 0.1); }
        .inicio-papel:not(.claro) .inicio-fila-clima { background: rgba(255, 255, 255, 0.06); }
        .inicio-papel:not(.claro) .inicio-fila-clima:hover:not(:disabled) { background: rgba(255, 255, 255, 0.12); }
        .inicio-papel:not(.claro) .inicio-clima-toggle { color: #6ee7b7; background: rgba(16, 185, 129, 0.18); }
        .inicio-papel:not(.claro) .inicio-clima-detalle { background: rgba(14, 23, 20, 0.9); border-color: rgba(52, 211, 153, 0.25); }
        .inicio-papel:not(.claro) .inicio-clima-chips { color: #d1fae5; }
        .inicio-papel:not(.claro) .inicio-clima-chips span { background: rgba(255, 255, 255, 0.06); border-color: rgba(255, 255, 255, 0.1); }
        .inicio-papel:not(.claro) .inicio-hora-item { background: rgba(255, 255, 255, 0.06); border-color: rgba(255, 255, 255, 0.1); color: #f4f4f5; }
        .inicio-papel:not(.claro) .inicio-hora-item.ahora { background: rgba(16, 185, 129, 0.22); border-color: #34d399; }
        .inicio-papel:not(.claro) .inicio-hora-item .hora-lbl { color: #6ee7b7; }
        .inicio-papel:not(.claro) .inicio-hora-item .hora-temp { color: #ffffff; }
        .inicio-papel:not(.claro) .inicio-hora-item .hora-sub { color: #a1b5ac; }
        .inicio-papel:not(.claro) .inicio-clima-cerrar { background: rgba(16, 185, 129, 0.18); color: #6ee7b7; }
        .inicio-papel:not(.claro) .inicio-card-btn { background: rgba(18, 27, 24, 0.88); border-color: rgba(255, 255, 255, 0.12); color: #f4f4f5; }
        .inicio-papel:not(.claro) .inicio-card-btn strong { color: #ffffff; }
        .inicio-papel:not(.claro) .inicio-card-btn small { color: #a1b5ac; }

        /* ---------- BARRA INFERIOR FIJA (TEAL OSCURO MODERNO) ---------- */
        .nav-inf { position: fixed; left: 50%; transform: translateX(-50%); bottom: 0; width: 100%; max-width: 520px; z-index: 700; display: grid; grid-template-columns: repeat(5, 1fr); padding: 8px 6px calc(8px + env(safe-area-inset-bottom, 0px)); background: #213c3d; border-top: 1px solid rgba(255,255,255,.12); border-radius: 22px 22px 0 0; box-shadow: 0 -8px 28px rgba(12, 28, 28, 0.35); }
        .nav-inf-btn { position: relative; border: none; background: transparent; color: #9eb7b6; font-family: inherit; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 6px 2px 4px; cursor: pointer; transition: color .15s, transform .15s; }
        .nav-inf-btn.activa { color: #38e2b7; transform: translateY(-1px); }
        .nav-inf-btn.activa::before { content: ""; position: absolute; top: -8px; left: 22%; right: 22%; height: 3px; border-radius: 999px; background: #38e2b7; box-shadow: 0 0 10px rgba(56, 226, 183, 0.7); }
        .nav-inf-ico { font-size: 1.18rem; line-height: 1; }
        .nav-inf-lbl { font-size: .68rem; font-weight: 700; }
        .nav-inf-badge { position: absolute; top: 0; right: 18%; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 999px; background: #38e2b7; color: #0b2624; font-size: .65rem; font-weight: 800; display: flex; align-items: center; justify-content: center; }

        /* Pie centrado arriba de la barra inferior sin superposición */
        .firma { justify-content: center !important; text-align: center; margin: 20px auto 84px !important; }
        .barra-movil { bottom: 72px !important; }
        .tangara-flotante { bottom: 76px !important; }

        /* ---------- GALERÍA COLABORADORES: MAZO 3D + GRILLA EDITORIAL ---------- */
        .deck-wrap { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
        .deck-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .deck-modos { display: inline-flex; gap: 4px; padding: 3px; border-radius: 999px; background: var(--niebla); border: 1px solid rgba(120, 140, 130, 0.25); }
        .deck-modo-btn { border: none; background: transparent; color: var(--suave); font-family: inherit; font-size: .74rem; font-weight: 700; padding: 5px 11px; border-radius: 999px; cursor: pointer; transition: background .2s, color .2s; }
        .deck-modo-btn.activo { background: linear-gradient(135deg, #1b86c6, #24b47e); color: #ffffff; box-shadow: 0 3px 10px rgba(27, 134, 198, 0.28); }
        .deck-cont { font-size: .76rem; font-weight: 800; color: var(--suave); letter-spacing: .04em; }
        .deck-escena { position: relative; height: clamp(238px, 60vw, 290px); border-radius: 22px; overflow: hidden;
          background: radial-gradient(circle at 50% 45%, rgba(36, 180, 126, 0.12), rgba(14, 24, 20, 0.06) 72%);
          border: 1px solid rgba(120, 140, 130, 0.22); touch-action: pan-y; user-select: none; }
        .app:not(.claro) .deck-escena { background: radial-gradient(circle at 50% 45%, rgba(52, 211, 153, 0.14), rgba(9, 13, 12, 0.85) 75%); border-color: #27272a; }
        .deck-card { position: absolute; top: 50%; left: 50%; width: clamp(180px, 56%, 228px); aspect-ratio: 4 / 4.6;
          border-radius: 20px; overflow: hidden; background: #141417; cursor: pointer;
          box-shadow: 0 18px 36px rgba(0, 0, 0, 0.36);
          transition: transform .52s cubic-bezier(.22, 1, .36, 1), opacity .42s ease, box-shadow .35s ease; }
        .deck-card.centro { box-shadow: 0 22px 44px rgba(0, 0, 0, 0.48), 0 0 0 2px rgba(52, 211, 153, 0.72); cursor: zoom-in; }
        .deck-media { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
        .deck-play { position: absolute; top: 10px; left: 10px; padding: 4px 9px; border-radius: 999px; background: rgba(9, 13, 12, 0.72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); color: #ffffff; font-size: .72rem; font-weight: 800; }
        .deck-card-pie { position: absolute; inset: auto 0 0 0; padding: 24px 10px 10px; display: flex; align-items: center; justify-content: space-between;
          background: linear-gradient(180deg, transparent 0%, rgba(9, 13, 12, 0.78) 100%); color: #ffffff; font-size: .76rem; font-weight: 800; }
        .deck-ampliar { border: none; border-radius: 999px; padding: 5px 10px; background: rgba(255, 255, 255, 0.92); color: #10241c; font-family: inherit; font-size: .72rem; font-weight: 800; cursor: pointer; }
        .deck-flecha { position: absolute; top: 50%; transform: translateY(-50%); z-index: 20; width: 34px; height: 34px; border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.25); background: rgba(15, 24, 21, 0.72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
          color: #ffffff; font-size: 1.4rem; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .deck-flecha.prev { left: 8px; }
        .deck-flecha.next { right: 8px; }
        .deck-dots { display: flex; justify-content: center; gap: 6px; }
        .deck-dot { width: 7px; height: 7px; padding: 0; border: none; border-radius: 999px; background: rgba(120, 140, 130, 0.4); cursor: pointer; transition: width .25s ease, background .25s ease; }
        .deck-dot.activo { width: 22px; background: #10b981; }
        .deck-grilla { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 6px; border-radius: 20px; background: var(--niebla); border: 1px solid rgba(120, 140, 130, 0.2); animation: entrarVista .28s ease; }
        .deck-tile { position: relative; aspect-ratio: 1 / 1; padding: 0; border: 2px solid transparent; border-radius: 16px; overflow: hidden; background: #141417; cursor: pointer; transition: transform .2s ease, border-color .2s ease; }
        .deck-tile:hover { transform: translateY(-2px); }
        .deck-tile.activa { border-color: #10b981; box-shadow: 0 8px 18px rgba(16, 185, 129, 0.28); }
        .deck-tile-num { position: absolute; bottom: 6px; left: 8px; padding: 2px 7px; border-radius: 999px; background: rgba(9, 13, 12, 0.65); color: #ffffff; font-size: .68rem; font-weight: 800; }
      `}</style>

      <PlumasTransicion rafaga={rafagaPlumas} onFin={() => setRafagaPlumas(null)} />

      {!bienvenidaVista && (
        <BienvenidaTangara
          t={t}
          nombreTurista={nombreTurista} setNombreTurista={setNombreTurista}
          origen={origen} setOrigen={setOrigen}
          dias={dias} cambiarDias={cambiarDias}
          personas={personas} setPersonas={setPersonas}
          conChicos={conChicos} setConChicos={setConChicos}
          adultos={adultos} setAdultos={setAdultos}
          ninos={ninos} setNinos={setNinos}
          conMayores={conMayores} setConMayores={setConMayores}
          movilidad={movilidad} setMovilidad={setMovilidad}
          hotel={hotel} setHotel={setHotel}
          divisa={divisa} setDivisa={setDivisa}
          onCompletar={elegirBienvenida}
        />
      )}

      <ChatTangara
        abierto={chatAbierto}
        onCerrar={() => setChatAbierto(false)}
        ctx={ctxChat}
        sonar={sonar}
      />

      <FondoAtractivoDinamico src={fondoAtractivoActivo} modoClaro={modoClaro} />
      <div className={`fondo-portada ${!bienvenidaVista ? "difuminado" : ""}`} aria-hidden="true">
        <img
          src="/fotos/portada.jpg"
          alt=""
          className="fondo-portada-img"
          style={{ transform: `translate3d(0, ${(scrollY * 0.28).toFixed(1)}px, 0) scale(${(1.03 + Math.min(0.07, scrollY * 0.00018)).toFixed(3)})` }}
        />
        <div className="fondo-portada-velo" />
      </div>

      <div className={`contenedor ${!bienvenidaVista ? "difuminado" : ""}`}>
        {pestana === "inicio" ? (
          <PantallaInicio
            primerNombre={primerNombre}
            clima={clima}
            climaDetalle={climaDetalle}
            climaEstado={climaEstado}
            onNavegar={(id) => cambiarPestana(id)}
            onAbrirChat={() => setChatAbierto(true)}
            cantidadCarrito={carrito.length}
            modoClaro={modoClaro}
            idioma={idioma}
            controles={
              <div className="controles-top">
                {["es", "pt", "en"].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`ctrl-top ${idioma === lang ? "activo" : ""}`}
                    onClick={() => setIdioma(lang)}
                    title="Cambiar idioma"
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
                <button
                  type="button"
                  className="ctrl-top"
                  aria-label={modoClaro ? "Activar modo oscuro" : "Activar modo claro"}
                  title={modoClaro ? "Modo oscuro" : "Modo claro"}
                  onClick={() => setModoClaro((m) => !m)}
                >
                  {modoClaro ? "🌙" : "☀️"}
                </button>
                <button
                  type="button"
                  className="ctrl-top"
                  aria-pressed={sonido}
                  aria-label={sonido ? "Silenciar sonido" : "Activar sonido"}
                  title={sonido ? "Silenciar sonido" : "Activar sonido"}
                  onClick={() => { const v = !sonido; setSonido(v); if (v) reproducirCampanita(); }}
                >
                  {sonido ? "🔊" : "🔇"}
                </button>
              </div>
            }
          />
        ) : (
        <>
        <header className="portada">
          <div className="controles-top">
            {["es", "pt", "en"].map((lang) => (
              <button
                key={lang}
                type="button"
                className={`ctrl-top ${idioma === lang ? "activo" : ""}`}
                onClick={() => setIdioma(lang)}
                title="Cambiar idioma"
              >
                {lang.toUpperCase()}
              </button>
            ))}
            <button
              type="button"
              className="ctrl-top"
              aria-label={modoClaro ? "Activar modo oscuro" : "Activar modo claro"}
              title={modoClaro ? "Modo oscuro" : "Modo claro"}
              onClick={() => setModoClaro((m) => !m)}
            >
              {modoClaro ? "🌙" : "☀️"}
            </button>
            <button
              type="button"
              className="ctrl-top"
              aria-pressed={sonido}
              aria-label={sonido ? "Silenciar sonido" : "Activar sonido"}
              title={sonido ? "Silenciar sonido" : "Activar sonido"}
              onClick={() => { const v = !sonido; setSonido(v); if (v) reproducirCampanita(); }}
            >
              {sonido ? "🔊" : "🔇"}
            </button>
          </div>
          <h1 className="titulo-typo-interna">IGUAZÚ EXPLORA</h1>
          {choferAsignado && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 8, padding: "5px 12px", borderRadius: 999, background: "rgba(18,55,42,0.10)", border: "1px solid rgba(18,55,42,0.22)", color: "#12372A", fontSize: 12, fontWeight: 700 }}>
              <span>🚕</span>
              <span>Tu chofer aliado: {choferAsignado.nombre} · {choferAsignado.movil}</span>
            </div>
          )}
          <p className="subtitulo">{t.subtitulo}</p>
        </header>

        <nav className="historias" role="tablist" aria-label="Secciones">
          {PESTANAS.map((p) => (
            <button key={p.id} role="tab" aria-selected={pestana === p.id} className={`historia ${pestana === p.id ? "activa" : ""}`} onClick={() => cambiarPestana(p.id)}>
              <span className="aro">
                <span className="aro-interior" aria-hidden="true">{p.icono}</span>
                {p.id === "destinos" && carrito.length > 0 && <span className="aro-cont" aria-label={`${carrito.length} actividades`}>{carrito.length}</span>}
              </span>
              <span className="historia-titulo">{p.etiqueta}</span>
            </button>
          ))}
        </nav>

        <div className="clima-tira" aria-label={t.climaTitulo}>
          <span className="clima-etiq">🌤️ {t.climaTitulo}</span>
          <div className="clima-dias">
            {climaEstado === "listo" && clima ? (
              clima.map((d, i) => (
                <button
                  key={d.fecha}
                  type="button"
                  className={`clima-chip ${diaClimaTip === i ? "activo" : ""}`}
                  title="Ver recomendación del Capitán Tangará para este día"
                  onClick={() => {
                    setDiaClimaTip(diaClimaTip === i ? null : i);
                    setModoTangara("guiado");
                    volarTangara();
                  }}
                >
                  <strong>{etiquetaDiaClima(d.fecha, i, t, idioma)}</strong>
                  <span aria-hidden="true">{iconoClima(d.code)}</span>
                  <span>{d.min}° / {d.max}°</span>
                </button>
              ))
            ) : climaEstado === "error" ? (
              <>
                <span className="clima-etiq">{t.climaError}</span>
                <button type="button" className="clima-reintentar" onClick={cargarClima}>↻</button>
              </>
            ) : (
              <span className="clima-etiq">{t.climaCargando}</span>
            )}
          </div>
        </div>

        </>
        )}

        {/* ---------- PESTAÑA 1: Destinos y Carrito ---------- */}
        {pestana === "destinos" && (
          <div key="destinos" className={`vista-animada dir-${dirVista}`}>
            {bienvenidaVista && dondeSePosa === "inicio" && <CapitanTangara modo={modoTangara} setModo={setModoTangara} volando={volandoTangara} mensaje={consejoTangara} onAbrirChat={() => setChatAbierto(true)} inline />}
            <section className="caja" style={{ marginBottom: 24 }}>
              <div className="caja-cab" style={{ marginBottom: datosMinimizados ? 10 : 14 }}>
                <h2>{t.datosViajero}</h2>
                <button type="button" className="btn-minimizar" onClick={() => setDatosMinimizados((v) => !v)}>
                  {datosMinimizados ? "✏️ Editar datos" : "▲ Minimizar"}
                </button>
              </div>
              {datosMinimizados ? (
                <div className="datos-resumen" onClick={() => setDatosMinimizados(false)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setDatosMinimizados(false); }}>
                  <span>👤 <strong>{nombre || "Viajero"}</strong>{origenTxt ? ` (${origenTxt})` : ""}</span>
                  <span>·</span>
                  <span>🗓️ {dias} {dias === 1 ? "día" : "días"}</span>
                  <span>·</span>
                  <span>👥 {personas} {personas === 1 ? "pers." : "pers."}{conChicos ? ` (${adultos} ad., ${ninos} ${ninos === 1 ? "niño" : "niños"})` : ""}{conMayores ? " · ♿" : ""}</span>
                  <span>·</span>
                  <span>{movilidad === "si" ? "🚗 Auto propio" : "🚐 Con traslado"}</span>
                  {hotel.trim() && <><span>·</span><span>🏨 {hotel.trim()}</span></>}
                </div>
              ) : (
                <>
              <div className="form" style={{ marginBottom: 0 }}>
                <div className={`campo ${faltaNombre ? "falta" : ""}`}>
                  <label htmlFor="nombre">{t.nombre}</label>
                  <input id="nombre" ref={refNombre} type="text" placeholder="Ej: Sofía Gómez" autoComplete="name" value={nombreTurista}
                    onChange={(e) => { setNombreTurista(e.target.value); if (e.target.value.trim()) setFaltaNombre(false); }} />
                  {faltaNombre && <p className="aviso-nombre" role="alert">¡Ya casi! Escribí al menos tu nombre para que sepamos a quién responderle por WhatsApp. 😊</p>}
                </div>
                <div className="campo">
                  <label htmlFor="origen">{t.origen}</label>
                  <input id="origen" type="text" placeholder={t.origenPh} autoComplete="address-level1" value={origen}
                    onChange={(e) => setOrigen(e.target.value)} />
                </div>
                <div className="campo">
                  <label htmlFor="dias">{t.dias}</label>
                  <select id="dias" value={dias} onChange={(e) => cambiarDias(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} {n === 1 ? "día" : "días"}</option>)}
                  </select>
                </div>
                <div className="campo">
                  <label htmlFor="personas">{t.personas}</label>
                  <input id="personas" type="number" min={conChicos ? 2 : 1} max="50" value={personas}
                    onChange={(e) => {
                      const p = Math.min(50, Math.max(conChicos ? 2 : 1, Math.floor(Number(e.target.value)) || 1));
                      setPersonas(p);
                      if (conChicos) {
                        const nk = Math.min(Math.max(1, ninos), p - 1);
                        setNinos(nk);
                        setAdultos(p - nk);
                      } else {
                        setAdultos(p);
                        setNinos(0);
                      }
                    }} />
                  <div className="grupo-checks">
                    <label className={`check-pill ${conChicos ? "activo" : ""}`}>
                      <input type="checkbox" checked={conChicos} onChange={(e) => {
                        const v = e.target.checked;
                        setConChicos(v);
                        setDiaClimaTip(null);
                        if (v) {
                          const p = Math.max(2, personas);
                          const nk = Math.min(Math.max(1, ninos || 1), p - 1);
                          setPersonas(p);
                          setNinos(nk);
                          setAdultos(p - nk);
                          setModoTangara("guiado");
                          volarTangara();
                        } else {
                          setAdultos(personas);
                          setNinos(0);
                        }
                      }} />
                      <span>{t.conChicos}</span>
                    </label>
                    {conChicos && (
                      <div className="desglose-chicos">
                        <div>
                          <label htmlFor="adultos-cant">Adultos</label>
                          <input id="adultos-cant" type="number" min="1" max={Math.max(1, personas - 1)} value={adultos}
                            onChange={(e) => {
                              const a = Math.min(Math.max(1, personas - 1), Math.max(1, Math.floor(Number(e.target.value)) || 1));
                              setAdultos(a);
                              setNinos(Math.max(1, personas - a));
                            }} />
                        </div>
                        <div>
                          <label htmlFor="ninos-cant">Niños</label>
                          <input id="ninos-cant" type="number" min="1" max={Math.max(1, personas - 1)} value={ninos}
                            onChange={(e) => {
                              const k = Math.min(Math.max(1, personas - 1), Math.max(1, Math.floor(Number(e.target.value)) || 1));
                              setNinos(k);
                              setAdultos(Math.max(1, personas - k));
                            }} />
                        </div>
                      </div>
                    )}
                    <label className={`check-pill ${conMayores ? "activo" : ""}`}>
                      <input type="checkbox" checked={conMayores} onChange={(e) => {
                        const v = e.target.checked;
                        setConMayores(v);
                        setDiaClimaTip(null);
                        if (v) { setModoTangara("guiado"); volarTangara(); }
                      }} />
                      <span>{t.conMayores}</span>
                    </label>
                  </div>
                </div>
                <div className="campo">
                  <label htmlFor="movilidad">{t.movilidad}</label>
                  <select id="movilidad" value={movilidad} onChange={(e) => setMovilidad(e.target.value)}>
                    <option value="no">{t.movNo}</option>
                    <option value="si">{t.movSi}</option>
                  </select>
                </div>
                <div className="campo">
                  <label htmlFor="hotel">{t.hotel}</label>
                  <input id="hotel" type="text" placeholder="Nombre del hotel" value={hotel} onChange={(e) => setHotel(e.target.value)} />
                </div>
                <div className="campo">
                  <label htmlFor="divisa">{t.divisa}</label>
                  <select id="divisa" value={divisa} onChange={(e) => setDivisa(e.target.value)}>
                    {Object.entries(MONEDAS).map(([codigo, m]) => <option key={codigo} value={codigo}>{codigo} ({m.simbolo} {m.nombre})</option>)}
                  </select>
                  <small className="ayuda">{t.ayudaDivisa}</small>
                </div>
              </div>
              <button type="button" className="btn-listo-datos" onClick={() => setDatosMinimizados(true)}>
                ✓ Listo, minimizar datos del viajero
              </button>
              </>
              )}
            </section>

            <div className="layout">
              <section className="paises">
                <div className="planes">
                  <p className="planes-titulo">{t.planesTitulo}</p>
                  <div className="planes-botones">
                    {PLANES.map((pl) => (
                      <button key={pl.id} className="plan" onClick={() => cargarPlan(pl)}>
                        <span className="plan-icono" aria-hidden="true">{pl.icono}</span>
                        <span className="plan-nombre">{pl.nombre}</span>
                        <span className="plan-detalle">{pl.detalle}</span>
                      </button>
                    ))}
                  </div>
                  {planCargado && <p className="plan-ok" role="status">✅ Plan «{planCargado}» cargado. Podés seguir agregando o quitando paseos.</p>}
                </div>

                <div className="tips-card">
                  <button type="button" className="tips-btn" aria-expanded={tipsAbierto} onClick={() => setTipsAbierto((v) => !v)}>
                    <span>{t.tipsTitulo}</span>
                    <span>{tipsAbierto ? "▲" : "▼"}</span>
                  </button>
                  {tipsAbierto && (
                    <div className="tips-body">
                      <div className="tips-item">
                        <strong>{t.tipsFronteraT}</strong>
                        <p>{t.tipsFronteraD}</p>
                      </div>
                      <div className="tips-item">
                        <strong>{t.tipsPagosT}</strong>
                        <p>{t.tipsPagosD}</p>
                      </div>
                      <div className="tips-item">
                        <strong>{t.tipsLluviaT}</strong>
                        <p>{t.tipsLluviaD}</p>
                      </div>
                    </div>
                  )}
                </div>

                {Object.entries(PAISES).map(([pais, datos]) => {
                  const lista = ATRACTIVOS.filter((a) => a.pais === pais);
                  const abierto = paisAbierto === pais;
                  return (
                    <Fragment key={pais}>
                      {bienvenidaVista && dondeSePosa === `pais-${pais}` && <CapitanTangara modo={modoTangara} setModo={setModoTangara} volando={volandoTangara} mensaje={consejoTangara} onAbrirChat={() => setChatAbierto(true)} inline />}
                      <div className="pais-bloque" style={{ "--c": datos.color }}>
                        <button className="pais-cab" aria-expanded={abierto} onClick={() => { setPaisAbierto(abierto ? null : pais); setExpandidas({}); setCombosExpandidos({}); if (modoTangara === "guiado") volarTangara(); }}>
                          <MedallonAcuarela tipo={datos.tipoIcono} alt={pais} />
                          <span>
                            <span className="pais-nombre">{pais}</span>
                            <span className="pais-cant">{lista.length} atractivos</span>
                          </span>
                          <span className={`pais-flecha ${abierto ? "abierta" : ""}`} aria-hidden="true">▼</span>
                        </button>

                        {abierto && (
                          <div className="pais-cuerpo">
                            {lista.map((a) => {
                              const agregado = carrito.some((x) => x.id === a.id);
                              const verInfo = infoAbierta === a.id;
                              const abierta = !!expandidas[a.id];
                              const padre = carrito.find((x) => x.id === a.id);
                              const combos = COMBOS.filter((c) => c.padre === a.id);
                              return (
                                <div key={a.id} className={`act ${abierta ? "abierta" : ""} ${agregado ? "conectada" : ""}`}>
                                  <BarraResumen foto={a.foto} nombre={a.nombre} meta={`⏱ ${a.horas} hs · 🎟️ ${textoEntrada(a.entrada, divisa)}`}
                                    tags={a.tags} conectado={agregado} abierto={abierta} onClick={() => setExpandidas({ ...expandidas, [a.id]: !abierta })} />

                                  {abierta && (
                                    <>
                                      <Deslizable className="tarjeta" onConectar={() => agregar(a)} deshabilitado={agregado}>
                                        <Foto className="tarjeta-foto" src={a.foto} alt={`${a.nombre}, ${a.lugar}`} />
                                        <div className="tarjeta-cuerpo">
                                          <p className="lugar">{a.lugar} · ⏱ {a.horas} hs</p>
                                          <p className="desc">{a.desc}</p>
                                          <button className="btn-info" aria-expanded={verInfo} onClick={() => setInfoAbierta(verInfo ? null : a.id)}>
                                            {verInfo ? "Ocultar información" : "Ver información"}
                                          </button>
                                          {a.mapaImg && (
                                            <button type="button" className="btn-mapa" onClick={() => { setZoomMapa(1); setMapaAmpliado({ src: a.mapaImg, nombre: a.nombre }); }}>
                                              🗺️ Ver mapa del recorrido
                                            </button>
                                          )}

                                          {verInfo && (
                                            <div className="info">
                                              <div className="resumen"><h4>Sobre este paseo y qué vas a ver</h4>{a.resumen}</div>
                                              <div><h4>Horario</h4>Abre y cierra: {a.horario}</div>
                                              <div><h4>Duración estimada</h4>{a.horas} hs aproximadamente</div>
                                              <div>
                                                <h4>Entrada (boletería)</h4>
                                                {textoEntrada(a.entrada, divisa)}
                                                {!a.entrada.gratis && a.entrada.moneda !== divisa && <small className="oficial">{textoOficial(a.entrada)}</small>}
                                                <small className="oficial">Se abona en la boletería del lugar o en su web oficial: no está incluida en el traslado.</small>
                                              </div>
                                              <div><h4>Documentación obligatoria</h4><ul>{datos.documentos.map((d) => <li key={d}>{d}</li>)}</ul></div>
                                              <div><h4>Qué llevar</h4><ul>{a.llevar.map((l) => <li key={l}>{l}</li>)}</ul></div>
                                            </div>
                                          )}

                                          <div className="asignar">
                                            <select aria-label={`Día para ${a.nombre}`} value={diaDe(a.id)} disabled={agregado}
                                              onChange={(e) => setDiaSel({ ...diaSel, [a.id]: Number(e.target.value) })}>
                                              {Array.from({ length: dias }, (_, i) => <option key={i + 1} value={i + 1}>Día {i + 1}</option>)}
                                            </select>
                                            <button className="btn-agregar" onClick={() => agregar(a)} disabled={agregado}>
                                              {agregado ? "Conectada ✓" : "+ Conectar"}
                                            </button>
                                          </div>
                                          {aviso?.id === a.id && <p className="alerta" role="alert">{aviso.texto}</p>}
                                        </div>
                                      </Deslizable>

                                      {padre && combos.length > 0 && (
                                        <section className="combos">
                                          <h3>{PANELES[a.id].titulo}</h3>
                                          <p className="combos-sub">
                                            Se suman al Día {padre.dia}. Podés combinar hasta {MAX_COMBOS} actividades y el tope del día sube a {HORAS_CON_COMBOS} hs.
                                          </p>
                                          <div className="combos-lista">
                                            {combos.map((c) => {
                                              const ya = carrito.find((x) => x.id === c.id);
                                              const abiertoC = !!combosExpandidos[c.id];
                                              return (
                                                <div key={c.id} className={`act ${abiertoC ? "abierta" : ""} ${ya ? "conectada" : ""}`}>
                                                  <BarraResumen foto={c.foto} nombre={c.nombre} meta={`⏱ ${c.duracion} · 🎟️ ${textoEntrada(c.entrada, divisa)}`}
                                                    conectado={!!ya} abierto={abiertoC} onClick={() => setCombosExpandidos({ ...combosExpandidos, [c.id]: !abiertoC })} />
                                                  {abiertoC && (
                                                    <Deslizable etiqueta="div" className="combo" onConectar={() => agregarCombo(c, padre)} deshabilitado={!!ya}>
                                                      <Foto className="combo-foto" src={c.foto} alt={c.nombre} />
                                                      <div className="combo-cuerpo">
                                                        <p className="desc">{c.desc}</p>
                                                        <p className="combo-datos">🕒 {c.horario} · ⏱ {c.duracion}</p>
                                                        <p className="combo-datos entrada">🎟️ Entrada: {textoEntrada(c.entrada, divisa)}</p>
                                                        <p className="combo-datos"><strong>Requisitos:</strong> {c.requisitos.join(" · ")}</p>
                                                        <button className="btn-agregar" disabled={!!ya} onClick={() => agregarCombo(c, padre)}>
                                                          {ya ? `Conectada (Día ${ya.dia})` : `+ Conectar al Día ${padre.dia}`}
                                                        </button>
                                                        {avisoCombo?.id === c.id && <p className="alerta" role="alert">{avisoCombo.texto}</p>}
                                                      </div>
                                                    </Deslizable>
                                                  )}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </section>
                                      )}
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </Fragment>
                  );
                })}

                {bienvenidaVista && dondeSePosa === "pais-accesible" && <CapitanTangara modo={modoTangara} setModo={setModoTangara} volando={volandoTangara} mensaje={consejoTangara} onAbrirChat={() => setChatAbierto(true)} inline />}
                <div className="pais-bloque" style={{ "--c": "#0284c7" }}>
                  <button className="pais-cab" aria-expanded={paisAbierto === "accesible"} onClick={() => { setPaisAbierto(paisAbierto === "accesible" ? null : "accesible"); setExpandidas({}); setCombosExpandidos({}); if (modoTangara === "guiado") volarTangara(); }}>
                    <MedallonAcuarela tipo="accesible" alt={t.accesibleTitulo} />
                    <span>
                      <span className="pais-nombre">{t.accesibleTitulo}</span>
                      <span className="pais-cant">{listaAccesible.length} opciones · {t.accesibleSub}</span>
                    </span>
                    <span className={`pais-flecha ${paisAbierto === "accesible" ? "abierta" : ""}`} aria-hidden="true">▼</span>
                  </button>

                  {paisAbierto === "accesible" && (
                    <div className="pais-cuerpo">
                      {listaAccesible.map((a) => {
                        const keyAcc = `acc-${a.id}`;
                        const agregado = carrito.some((x) => x.id === a.id);
                        const abierta = !!expandidas[keyAcc];
                        return (
                          <div key={keyAcc} className={`act ${abierta ? "abierta" : ""} ${agregado ? "conectada" : ""}`}>
                            <BarraResumen
                              foto={a.foto}
                              nombre={`${PAISES[a.pais]?.bandera || ""} ${a.nombre}`}
                              meta={`${a.pais} · ⏱ ${a.horas} hs · 🎟️ ${textoEntrada(a.entrada, divisa)}`}
                              tags={a.tags}
                              conectado={agregado}
                              abierto={abierta}
                              onClick={() => setExpandidas({ ...expandidas, [keyAcc]: !abierta })}
                            />
                            {abierta && (
                              <div className="tarjeta">
                                <Foto className="tarjeta-foto" src={a.foto} alt={a.nombre} />
                                <div className="tarjeta-cuerpo">
                                  <p className="acc-nota"><strong>♿ Accesibilidad:</strong> {a.accesible}</p>
                                  <p className="desc">{a.desc}</p>
                                  <div className="asignar">
                                    <select aria-label={`Día para ${a.nombre}`} value={diaDe(a.id)} disabled={agregado}
                                      onChange={(e) => setDiaSel({ ...diaSel, [a.id]: Number(e.target.value) })}>
                                      {Array.from({ length: dias }, (_, i) => <option key={i + 1} value={i + 1}>Día {i + 1}</option>)}
                                    </select>
                                    <button className="btn-agregar" onClick={() => agregar(a)} disabled={agregado}>
                                      {agregado ? "Conectada ✓" : "+ Conectar"}
                                    </button>
                                  </div>
                                  {aviso?.id === a.id && <p className="alerta" role="alert">{aviso.texto}</p>}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {bienvenidaVista && dondeSePosa === "pais-aventura" && <CapitanTangara modo={modoTangara} setModo={setModoTangara} volando={volandoTangara} mensaje={consejoTangara} onAbrirChat={() => setChatAbierto(true)} inline />}
                <div className="pais-bloque" style={{ "--c": "#d97706" }}>
                  <button className="pais-cab" aria-expanded={paisAbierto === "aventura"} onClick={() => { setPaisAbierto(paisAbierto === "aventura" ? null : "aventura"); setExpandidas({}); setCombosExpandidos({}); if (modoTangara === "guiado") volarTangara(); }}>
                    <MedallonAcuarela tipo="aventura" alt="Turismo Aventura" />
                    <span>
                      <span className="pais-nombre">Turismo Aventura</span>
                      <span className="pais-cant">{AVENTURA.length} experiencias privadas a medida</span>
                    </span>
                    <span className={`pais-flecha ${paisAbierto === "aventura" ? "abierta" : ""}`} aria-hidden="true">▼</span>
                  </button>

                  {paisAbierto === "aventura" && (
                    <div className="pais-cuerpo">
                      {AVENTURA.map((av) => {
                        const abierta = !!expandidas[av.id];
                        const textoConsultaAv =
                          `${nombre ? `¡Hola! Soy ${nombre} y me` : "¡Hola! Me"} gustaría saber más y consultar disponibilidad para la actividad privada *${av.nombre}* (Turismo Aventura).` +
                          `\n\n*Datos del viaje*` +
                          (origenTxt ? `\n- De dónde vengo: ${origenTxt}` : "") +
                          `\n- Días de estadía: ${dias}\n- Personas: ${personas}${grupoExtras ? ` (${grupoExtras})` : ""}` +
                          `\n- Movilidad: ${movilidad === "si" ? "Tengo vehículo propio" : "No tengo, necesito traslado / chofer"}` +
                          (hotel.trim() ? `\n- Alojamiento: ${hotel.trim()}` : "") +
                          (carrito.length > 0 ? `\n\n*Mi itinerario actual en el carrito*\n${detalle}\n(Total actual: ${horasTotales} hs)` : "");
                        const linkAv = armarLinkWhatsAppGuia(textoConsultaAv, choferAsignado);
                        return (
                          <div key={av.id} className={`act ${abierta ? "abierta" : ""}`}>
                            <BarraResumen foto={av.foto} nombre={av.nombre} meta="Tour privado a medida · Consultar disponibilidad"
                              conectado={false} abierto={abierta} onClick={() => setExpandidas({ ...expandidas, [av.id]: !abierta })} />
                            {abierta && (
                              <div className="tarjeta">
                                <Foto className="tarjeta-foto" src={av.foto} alt={av.nombre} />
                                <div className="tarjeta-cuerpo">
                                  <p className="desc">{av.desc}</p>
                                  <div className="info">
                                    <div>
                                      <h4>Modalidad y disponibilidad</h4>
                                      Tour privado sujeto a condiciones climáticas, disponibilidad de equipos (bicicletas / kayaks), guía y traslado en la fecha elegida.
                                    </div>
                                  </div>
                                  <a className="btn-whatsapp" href={linkAv} target="_blank" rel="noopener noreferrer">
                                    Quiero saber más
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              <div>
                {bienvenidaVista && dondeSePosa === "carrito" && <CapitanTangara modo={modoTangara} setModo={setModoTangara} volando={volandoTangara} mensaje={consejoTangara} onAbrirChat={() => setChatAbierto(true)} inline />}
                <aside className="caja carrito" ref={refCarrito}>
                  <div className="carrito-cab">
                    <h2>{t.carritoTitulo}</h2>
                    {carrito.length > 0 && (
                      <button type="button" className="btn-limpiar" onClick={limpiarViaje}>
                        {t.limpiarViaje}
                      </button>
                    )}
                  </div>
                  {avisoGlobal && <p className="alerta global" role="status">{avisoGlobal}</p>}
                  {carrito.length === 0 && <p className="vacio">{t.carritoVacio}</p>}

                  {porDia.map((d) => (
                    <div key={d.dia} className={`dia ${d.items.length ? "activo" : ""}`} style={{ "--c": d.pais ? PAISES[d.pais].color : "#d4e0dc" }}>
                      <div className="dia-cab">
                        <span>Día {d.dia}{d.pais ? ` - ${PAISES[d.pais].bandera} ${d.pais}` : ""}</span>
                        <span className={!d.items.length ? "dia-libre" : d.horas > d.limite ? "excede" : ""}>{!d.items.length ? "Libre" : `${d.horas > d.limite ? "⚠ " : ""}${d.horas} de ${d.limite} hs`}</span>
                      </div>
                      {d.items.length > 0 && (
                        <div className="ruta">
                          {d.items
                            .filter((x) => !x.opcionalDe)
                            .flatMap((a) => [a, ...d.items.filter((o) => o.opcionalDe === a.id)])
                            .map((a, k) => nodo(a, !!a.opcionalDe, k === 0))}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="totales"><span>{t.horasTotales}</span><span>{horasTotales} hs</span></div>

                  {carrito.length > 0 && (
                    <div className="presupuesto">
                      <strong>Presupuesto estimado en boleterías (referencia)</strong>
                      <span className="presupuesto-monto">{formatear(presupuesto, divisa)}</span>
                      <small>Para {personas} {personas === 1 ? "persona" : "personas"}, con tarifa general o de extranjeros.</small>
                      {presupuestoLocal !== presupuesto && (
                        <small>Si todos son argentinos o del Mercosur: <b>{formatear(presupuestoLocal, divisa)}</b></small>
                      )}
                      <small>Es solo informativo: las entradas se pagan directamente en cada parque (boletería o web oficial) y no están incluidas en el traslado. Valores y tasas de cambio orientativos.</small>
                    </div>
                  )}

                  <div className="condiciones">
                    <strong>Condiciones de Reserva</strong>
                    <p>{choferAsignado?.modalidad === "B" ? POLITICA_SENA_OPCION_B : POLITICA_SENA}</p>
                    <p className="importante">{POLITICA_ENTRADAS}</p>
                  </div>

                  {carrito.length ? (
                    <a className="btn-whatsapp" href={linkWhatsApp} target="_blank" rel="noopener noreferrer" onClick={confirmarReserva}>{t.reservarBtn}</a>
                  ) : (
                    <button className="btn-whatsapp" disabled>{t.reservarBtn}</button>
                  )}
                  <p className="nota">
                    {carrito.length === 0 ? "Agregá al menos una actividad para reservar."
                      : !hotel.trim() ? "Tip: completá el nombre de tu hotel para que el mensaje salga completo."
                      : "Se abrirá WhatsApp con tu itinerario ya escrito."}
                  </p>
                </aside>
              </div>
            </div>
          </div>
        )}

        {/* ---------- PESTAÑA 2: Mapas ilustrados ---------- */}
        {pestana === "mapas" && (
          <section key="mapas" className={`vista-animada dir-${dirVista}`}>
            {bienvenidaVista && (
              <CapitanTangara
                modo={modoTangara === "libre" ? "guiado" : modoTangara}
                setModo={setModoTangara}
                volando={volandoTangara}
                mensaje={consejoTangara}
                onAbrirChat={() => setChatAbierto(true)}
                inline
              />
            )}
            <div className="grilla-mapas">
              {MAPAS.map((m) => (
                <article key={m.id} className="mapa-tarjeta">
                  <div className="mapa-img-wrap" onClick={() => { setZoomMapa(1); setMapaAmpliado({ src: m.img, nombre: m.nombre }); }}>
                    <Foto className="mapa-img" src={m.img} alt={`Mapa ilustrado de ${m.nombre}`} />
                    <span className="mapa-zoom-badge">🔍 Tocar para ampliar</span>
                  </div>
                  <div className="mapa-info">
                    <h3>{m.nombre}</h3>
                    <span className={`pais-tag ${m.pais}`} style={{ alignSelf: "flex-start" }}>{m.pais}</span>
                    <div className="mapa-botones">
                      <button type="button" className="btn-mapa" onClick={() => { setZoomMapa(1); setMapaAmpliado({ src: m.img, nombre: m.nombre }); }}>
                        🔍 Ampliar mapa
                      </button>
                      <a className="btn-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.consulta)}`} target="_blank" rel="noopener noreferrer">
                        Google Maps
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ---------- PESTAÑA 3: Colaboradores (Bento Grid Opción 1) ---------- */}
        {pestana === "colab" && (
          <section key="colab" className={`vista-animada dir-${dirVista}`}>
            {bienvenidaVista && (
              <CapitanTangara
                modo={modoTangara === "libre" ? "guiado" : modoTangara}
                setModo={setModoTangara}
                volando={volandoTangara}
                mensaje={consejoTangara}
                botonesRapidos={botonesColabTangara}
                onAbrirChat={() => setChatAbierto(true)}
                inline
              />
            )}

            <div className="bento-buscador">
              <span aria-hidden="true">🔍</span>
              <input
                type="text"
                value={busquedaColab}
                onChange={(e) => setBusquedaColab(e.target.value)}
                placeholder="Buscar hotel, restaurante o actividad..."
                aria-label="Buscar colaboradores"
              />
              {busquedaColab && (
                <button type="button" className="bento-limpiar" onClick={() => setBusquedaColab("")} aria-label="Limpiar búsqueda">✕</button>
              )}
            </div>

            {!qColab && (
              <div className="bento-grid" role="tablist" aria-label="Categorías de colaboradores">
                {CATEGORIAS_COLAB.map((cat) => {
                  const listaCat = COLABORADORES.filter((c) => c.tipo === cat.id);
                  const tienePromo = listaCat.some((c) => c.promo && c.promo.trim());
                  const primero = listaCat[0];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={colabCat === cat.id}
                      className={`bento-card ${cat.grande ? "grande" : ""} ${colabCat === cat.id ? "activa" : ""}`}
                      style={{ backgroundImage: `url('${cat.foto}')` }}
                      onClick={() => seleccionarBento(cat.id)}
                    >
                      <div className="bento-top">
                        <span className="bento-ico" aria-hidden="true">{cat.icono}</span>
                        {tienePromo ? (
                          <span className="bento-badge">Promo activa</span>
                        ) : (
                          <span className="bento-cant">{listaCat.length > 0 ? `${listaCat.length} aliado${listaCat.length > 1 ? "s" : ""}` : "Pronto"}</span>
                        )}
                      </div>
                      <div>
                        <h3 className="bento-titulo">{cat.titulo}</h3>
                        {cat.grande && primero && <span className="bento-sub">{primero.nombre}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {!qColab && destacadosColab.length > 0 && (
              <div className="bento-destacados" aria-label="Aliados destacados">
                {destacadosColab.map((d) => (
                  <div key={`dest-${d.id}`} className="bento-mini-card">
                    <Foto className="bento-mini-foto" src={d.fotos[0]} alt={d.nombre} />
                    <div className="bento-mini-info">
                      <span className="bento-mini-dest">★ Aliado destacado</span>
                      <strong>{d.nombre}</strong>
                      <div className="bento-mini-btns">
                        <a
                          className="bento-mini-wa"
                          target="_blank"
                          rel="noopener noreferrer"
                          href={`https://wa.me/${d.whatsapp}?text=${encodeURIComponent(`Hola!${primerNombre ? ` Soy ${primerNombre},` : ""} los contacto desde Iguazú Explora (${GUIA.nombre}). Código de referencia: ${codigoReferidoColab(d)}. Quiero consultar disponibilidad en ${d.nombre} para ${personas} ${personas === 1 ? "persona" : "personas"} (${dias} ${dias === 1 ? "día" : "días"}).${d.promo ? ` Vi el beneficio: ${d.promo}.` : ""}`)}`}
                        >
                          💬 WhatsApp
                        </a>
                        <a
                          className="bento-mini-map"
                          target="_blank"
                          rel="noopener noreferrer"
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.mapa)}`}
                        >
                          📍 Ubicación
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div ref={refColabLista} key={qColab ? `busq-${qColab}` : colabCat} className="vista-animada">
              <div className="colab-sec-titulo">
                <span>
                  {qColab
                    ? `🔎 Resultados para «${busquedaColab}»`
                    : `${CATEGORIAS_COLAB.find((c) => c.id === colabCat)?.icono} ${CATEGORIAS_COLAB.find((c) => c.id === colabCat)?.titulo}`}
                </span>
              </div>

              {colabsDeCategoria.length === 0 ? (
                <div className="colab-vacio">
                  <h3>
                    {qColab
                      ? "No encontramos coincidencias"
                      : `${CATEGORIAS_COLAB.find((c) => c.id === colabCat)?.icono} ${CATEGORIAS_COLAB.find((c) => c.id === colabCat)?.titulo}`}
                  </h3>
                  <p>
                    {qColab
                      ? "Probá con otra palabra o escribinos por WhatsApp para que te recomendemos opciones de confianza según tu estadía."
                      : "Muy pronto vamos a ir sumando aliados verificados en esta sección. Mientras tanto, escribinos por WhatsApp y te recomendamos opciones de confianza según tu estadía."}
                  </p>
                  <a
                    className="btn-whatsapp"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={armarLinkWhatsAppGuia(`Hola Alan!${primerNombre ? ` Soy ${primerNombre}.` : ""} Estoy viendo la sección de ${CATEGORIAS_COLAB.find((c) => c.id === colabCat)?.titulo || "Colaboradores"} en App Iguazú y quería pedirte recomendaciones para ${personas} ${personas === 1 ? "persona" : "personas"} (${dias} ${dias === 1 ? "día" : "días"}).`, choferAsignado)}
                  >
                    Consultar recomendaciones por WhatsApp
                  </a>
                </div>
              ) : (
                colabsDeCategoria.map((c) => (
                  <article key={c.id} className={`colab-card ${c.destacado ? "destacado" : ""}`}>
                    {c.destacado && (
                      <>
                        <div className="colab-sello-dest" aria-hidden="true">
                          <span>Destacado</span>
                          <span>· Iguazú ·</span>
                          <span>Explora</span>
                        </div>
                        <svg className="colab-helecho-deco" viewBox="0 0 120 120" aria-hidden="true">
                          <path d="M115,115 C75,95 48,64 38,22 C68,38 96,72 115,115 Z" fill="#10b981" />
                          <path d="M115,115 C88,108 64,96 42,74 C72,76 96,92 115,115 Z" fill="#059669" />
                          <path d="M115,115 C106,82 96,54 78,32 C98,52 110,82 115,115 Z" fill="#d97706" opacity="0.65" />
                        </svg>
                      </>
                    )}
                    <div className="colab-cab">
                      {(colabFotoActiva[c.id] || c.fotos?.[0]) && (
                        <div className="colab-cab-fondo" aria-hidden="true">
                          <img
                            key={colabFotoActiva[c.id] || c.fotos[0]}
                            src={colabFotoActiva[c.id] || c.fotos[0]}
                            alt=""
                            className="colab-cab-img"
                          />
                        </div>
                      )}
                      <div className="medallon">
                        <ImagenRespaldo src={c.logo} respaldo={c.logoRespaldo} alt={`Logo de ${c.nombre}`}
                          fallback={<span className="medallon-ini">{c.nombre.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>} />
                      </div>
                      <div>
                        {c.destacado && <span className="badge">★ Aliado destacado</span>}
                        <h2>{c.nombre}</h2>
                        <span className="cat">{c.categoria}</span>
                        {c.promo && <div className="colab-promo">🎁 {c.promo}</div>}
                      </div>
                    </div>

                    <div className="colab-cuerpo">
                      <Carrusel fotos={c.fotos} videos={c.videos || []} nombre={c.nombre} onCambioFoto={(url) => setColabFotoActiva((prev) => (prev[c.id] === url ? prev : { ...prev, [c.id]: url }))} />
                      <div className="colab-info">
                        <p>{c.descripcion}</p>
                        <ul className="colab-datos">
                          <li>📍 {c.ubicacion}</li>
                          <li>📞 {c.telefonoVisible}</li>
                          <li>📷 <a href={`https://instagram.com/${c.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer">{c.instagram}</a></li>
                        </ul>
                        <div className="chips">{c.servicios.map((sv) => <span key={sv} className="chip">{sv}</span>)}</div>
                        <div className="colab-botones">
                          <a className="btn-whatsapp" target="_blank" rel="noopener noreferrer"
                            href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`Hola!${primerNombre ? ` Soy ${primerNombre},` : ""} los contacto desde Iguazú Explora (${GUIA.nombre}). Código de referencia: ${codigoReferidoColab(c)}. Quiero consultar disponibilidad en ${c.nombre} para ${personas} ${personas === 1 ? "persona" : "personas"} y una estadía de ${dias} ${dias === 1 ? "día" : "días"}.${c.promo ? ` Vi el beneficio: ${c.promo}.` : ""}`)}`}>
                            Consultar disponibilidad
                          </a>
                          <button type="button" className="btn-pase" onClick={() => setPaseColab(c)}>
                            🎟️ Mostrar pase
                          </button>
                          <a className="btn-link" target="_blank" rel="noopener noreferrer"
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapa)}`}>
                            Ver ubicación
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
            <p className="nota">¿Tenés un hotel, restaurante, sos guía habilitado o chofer y querés sumarte? Escribinos por WhatsApp desde la pestaña de contacto.</p>
          </section>
        )}

        {/* ---------- PESTAÑA 4: Agenda Cultural ---------- */}
        {pestana === "agenda" && (
          <section key="agenda" className={`vista-animada dir-${dirVista}`}>
            {bienvenidaVista && (
              <CapitanTangara
                modo={modoTangara === "libre" ? "guiado" : modoTangara}
                setModo={setModoTangara}
                volando={volandoTangara}
                mensaje={consejoTangara}
                onAbrirChat={() => setChatAbierto(true)}
                inline
              />
            )}

            <div className="agenda-cab">
              <h2>🎭 Agenda Cultural</h2>
              <p>Eventos, ferias municipales, música en vivo, muestras y maratones compartidos por nuestros colaboradores.</p>
            </div>

            <div className="agenda-filtros" role="tablist" aria-label="Categorías de Agenda Cultural">
              {CATEGORIAS_AGENDA.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={agendaCat === cat.id}
                  className={`agenda-pill ${agendaCat === cat.id ? "activa" : ""}`}
                  onClick={() => setAgendaCat(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {(() => {
              const hoyIguazu = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
              const eventos = AGENDA_CULTURAL.filter((ev) => {
                if (ev.fechaFin && ev.fechaFin < hoyIguazu) return false;
                return agendaCat === "todos" || ev.categoria === agendaCat;
              });
              if (eventos.length === 0) {
                return (
                  <div className="colab-vacio">
                    <h3>🎭 Agenda Cultural de las Tres Fronteras</h3>
                    <p>
                      Muy pronto vas a encontrar acá las ferias municipales, fechas de música en vivo, muestras de arte, maratones y eventos locales que nos envían nuestros colaboradores.
                    </p>
                    <a
                      className="btn-whatsapp"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={armarLinkWhatsAppGuia(`Hola Alan!${primerNombre ? ` Soy ${primerNombre}.` : ""} Quería consultar qué eventos o ferias hay esta semana en Puerto Iguazú (o enviar un evento para la Agenda Cultural).`, choferAsignado)}
                    >
                      Consultar agenda de esta semana por WhatsApp
                    </a>
                  </div>
                );
              }
              return (
                <div className="agenda-grid">
                  {eventos.map((ev) => (
                    <article key={ev.id} className="agenda-card">
                      {ev.foto && <Foto className="agenda-foto" src={ev.foto} alt={ev.titulo} />}
                      <div className="agenda-cuerpo">
                        <span className="agenda-badge">
                          {CATEGORIAS_AGENDA.find((c) => c.id === ev.categoria)?.label || "🎭 Evento"}
                        </span>
                        <h3>{ev.titulo}</h3>
                        <div className="agenda-meta">
                          <span>📅 {ev.fecha}</span>
                          <span>📍 {ev.lugar}</span>
                          {ev.entrada && <span>🎟️ {ev.entrada}</span>}
                          {ev.organiza && <span>🤝 Invita: {ev.organiza}</span>}
                        </div>
                        <p className="agenda-desc">{ev.descripcion}</p>
                        <div className="mapa-botones">
                          {ev.mapa && (
                            <a
                              className="btn-link"
                              target="_blank"
                              rel="noopener noreferrer"
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapa)}`}
                            >
                              📍 Cómo llegar
                            </a>
                          )}
                          <a
                            className="btn-whatsapp"
                            target="_blank"
                            rel="noopener noreferrer"
                            href={armarLinkWhatsAppGuia(`Hola Alan!${primerNombre ? ` Soy ${primerNombre}.` : ""} Quería consultar por el evento "${ev.titulo}" de la Agenda Cultural.`, choferAsignado)}
                          >
                            Consultar
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}
            <p className="nota">¿Sos colaborador, organizás un evento, feria o show y querés difundirlo acá? Envianos la info por WhatsApp desde Contactos.</p>
          </section>
        )}

        {/* ---------- PESTAÑA 5: Contacto del Guía ---------- */}
        {pestana === "guia" && (
          <section key="guia" className={`guia-card vista-animada dir-${dirVista}`}>
            <div className="guia-capa">
              <span className="guia-sello">Tu guía en las Tres Fronteras</span>
              <h2>{GUIA.nombre}</h2>
              <p className="guia-titulo">{GUIA.titulo}</p>
              <ul className="guia-datos">
                <li>📞 <a href={`tel:+${GUIA.whatsapp}`}>{GUIA.telefonoVisible}</a></li>
                <li>✉️ <a href={`mailto:${GUIA.email}`}>{GUIA.email}</a></li>
                <li>🕒 {GUIA.horarios}</li>
              </ul>
              <div className="guia-botones">
                <a className="btn-whatsapp" href={linkWhatsApp} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
                <a className="btn-mail" href={`mailto:${GUIA.email}?subject=${encodeURIComponent("Consulta de excursiones - Tres Fronteras")}&body=${encodeURIComponent(carrito.length ? mensajeReserva : mensajeConsulta)}`}>Enviar correo</a>
              </div>
              <p className="nota">
                {carrito.length ? `El mensaje incluirá tu itinerario de ${carrito.length} excursiones (${horasTotales} hs en total).` : "Tu carrito está vacío: se enviará un mensaje de consulta general."}
              </p>
            </div>
          </section>
        )}

        {/* ---------- Firma de autor ---------- */}
        <footer className="firma">
          <ImagenRespaldo className="firma-logo" src="/fotos/logo-otro-lagarto.png" respaldo="/fotos/logo-otro-lagarto.jpg" alt="Logo de Otro Lagarto" />
          <span>Designed by Otro Lagarto</span>
        </footer>
      </div>

      {bienvenidaVista && carrito.length > 0 && !(pestana === "destinos" && carritoVisible) && (
        <div className="barra-movil" role="region" aria-label="Resumen de tu viaje">
          <span>🧭 {carrito.length} {carrito.length === 1 ? "actividad" : "actividades"} en tu viaje</span>
          <button onClick={irAlCarrito}>Ver mi viaje ↓</button>
        </div>
      )}

      {mapaAmpliado && (
        <div className="lightbox mapa-modal" role="dialog" aria-modal="true" aria-label={`Mapa de ${mapaAmpliado.nombre}`}
          onClick={() => setMapaAmpliado(null)}>
          <div className="mapa-toolbar" onClick={(e) => e.stopPropagation()}>
            <strong>🗺️ {mapaAmpliado.nombre}</strong>
            <div className="mapa-zoom-btns">
              <button type="button" onClick={() => setZoomMapa((z) => Math.max(1, +(z - 0.4).toFixed(1)))} aria-label="Alejar">−</button>
              <span>{Math.round(zoomMapa * 100)}%</span>
              <button type="button" onClick={() => setZoomMapa((z) => Math.min(3, +(z + 0.4).toFixed(1)))} aria-label="Acercar">+</button>
              <button type="button" className="cerrar" onClick={() => setMapaAmpliado(null)} aria-label="Cerrar mapa">✕</button>
            </div>
          </div>
          <div className="mapa-scroll" onClick={(e) => e.stopPropagation()}>
            <img src={mapaAmpliado.src} alt={`Mapa de ${mapaAmpliado.nombre}`}
              style={{ width: `${zoomMapa * 100}%`, maxWidth: zoomMapa === 1 ? "94vw" : "none" }} />
          </div>
        </div>
      )}
      {paseColab && (
        <div className="pase-capa" role="dialog" aria-modal="true" aria-label={`Pase Iguazú Explora para ${paseColab.nombre}`} onClick={() => setPaseColab(null)}>
          <div className="pase-caja" onClick={(e) => e.stopPropagation()}>
            <span className="pase-sello">Iguazú Explora · Pase de Referido</span>
            <h3>{paseColab.nombre}</h3>
            <span className="pase-cat">{paseColab.categoria}</span>
            <div className="pase-beneficio">
              {paseColab.promo ? `🎁 ${paseColab.promo}` : "✨ Visitante referido desde Iguazú Explora"}
            </div>
            <div className="pase-codigo">{codigoReferidoColab(paseColab)}</div>
            <div className="pase-datos">
              <div><strong>Viajero:</strong> {nombreTurista?.trim() || "Visitante"}</div>
              <div><strong>Grupo:</strong> {personas} {personas === 1 ? "persona" : "personas"} · {dias} {dias === 1 ? "día" : "días"}</div>
              <div><strong>Fecha:</strong> {new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" })}</div>
            </div>
            <p className="pase-ayuda">Mostrá esta pantalla en recepción o en caja para registrar tu visita desde Iguazú Explora.</p>
            <button type="button" className="pase-cerrar" onClick={() => setPaseColab(null)}>Cerrar pase</button>
          </div>
        </div>
      )}

      {bienvenidaVista && (
        <BarraInferior
          pestana={pestana}
          onNavegar={(id) => cambiarPestana(id)}
          cantidadCarrito={carrito.length}
          modoClaro={modoClaro}
        />
      )}
      {bienvenidaVista && pestana !== "inicio" && (dondeSePosa === "pestana" || (modoTangara === "libre" && pestana !== "mapas" && pestana !== "colab" && pestana !== "agenda")) && (
        <CapitanTangara modo={modoTangara} setModo={setModoTangara} volando={volandoTangara} mensaje={consejoTangara} onAbrirChat={() => setChatAbierto(true)} inline={false} />
      )}
    </div>
  );
}