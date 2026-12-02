export type LandingAccent="violet"|"indigo"|"blue"|"lavender";

export type LandingExample={
  title:string;
  category:string;
  description:string;
  features:string[];
  accent:LandingAccent;
  ctaLabel?:string;
  image?:string;
  url?:string;
  visible?:boolean;
};

export type LandingsDefaults={
  eyebrow:string;
  title:string;
  intro:string;
  filters:string[];
  items:LandingExample[];
};

export const defaultLandings:LandingsDefaults={
  eyebrow:"LANDINGS",
  title:"Landings de ejemplo",
  intro:"Una selección de estructuras que podemos adaptar a tu negocio: la misma base, distinto rubro y objetivos.",
  filters:["Todos","Restaurantes","Inmobiliaria","Salud","SaaS"],
  items:[
    {title:"Landing para restaurante",category:"Restaurantes",description:"Menú, reservas y ubicación en una página directa, pensada para convertir visitas en reservas.",features:["Menú","Reservas","Ubicación"],accent:"violet",ctaLabel:"Ver ejemplo",url:""},
    {title:"Landing inmobiliaria",category:"Inmobiliaria",description:"Presentación de propiedades con búsqueda, fichas y contacto rápido para captar consultas.",features:["Buscador","Fichas","Contacto"],accent:"indigo",ctaLabel:"Ver ejemplo",url:""},
    {title:"Landing para studio fitness",category:"Salud",description:"Clases, horarios y planes con una llamada a la acción clara para nuevas inscripciones.",features:["Horarios","Planes","Inscripción"],accent:"blue",ctaLabel:"Ver ejemplo",url:""},
    {title:"Landing para SaaS",category:"SaaS",description:"Propuesta de valor, funcionalidades y prueba gratuita en una estructura enfocada en conversión.",features:["Hero","Funciones","Demo"],accent:"lavender",ctaLabel:"Ver ejemplo",url:""},
  ],
};
