import type {SiteContent} from "../content/schema";

export type AdminNavItem={label:string;to:string;icon:string;section?:keyof SiteContent};
export type AdminNavGroup={id:string;label:string;items:AdminNavItem[]};

export const summaryNavigation:AdminNavItem={label:"Resumen",to:"/portal",icon:"chart-line"};

export const adminNavigationGroups:AdminNavGroup[]=[
  {id:"presentation",label:"Presentación",items:[
  {label:"Inicio",to:"/portal/editar/inicio",icon:"home",section:"hero"},
  {label:"¿Qué hacemos?",to:"/portal/editar/nosotros",icon:"code",section:"whatWeDo"},
  {label:"¿Qué ofrecemos?",to:"/portal/editar/servicios",icon:"layers",section:"services"},
  {label:"¿Cómo trabajamos?",to:"/portal/editar/proceso",icon:"git-branch",section:"process"},
  ]},
  {id:"trust",label:"Confianza",items:[
  {label:"Landings de ejemplo",to:"/portal/editar/landings",icon:"layout-template",section:"landings"},
  {label:"Equipo",to:"/portal/editar/equipo",icon:"users",section:"team"},
  {label:"¿Qué queremos?",to:"/portal/editar/proposito",icon:"target",section:"purpose"},
  {label:"FAQ",to:"/portal/editar/faq",icon:"circle-help",section:"faq"},
  ]},
  {id:"conversion",label:"Conversión",items:[
  {label:"Precios",to:"/portal/editar/precios",icon:"tag",section:"pricing"},
  {label:"Contacto",to:"/portal/editar/contacto",icon:"mail",section:"contact"},
  ]},
  {id:"operations",label:"Equipo y operaciones",items:[
  {label:"Formularios",to:"/portal/formularios",icon:"mail"},
  {label:"Empleados",to:"/portal/empleados",icon:"users"},
  {label:"Autorizaciones",to:"/portal/autorizaciones",icon:"shield-key"},
  ]},
  {id:"site",label:"Sitio",items:[
  {label:"Pie de página",to:"/portal/editar/footer",icon:"panel-bottom",section:"footer"},
  {label:"Ajustes del sitio",to:"/portal/ajustes",icon:"settings",section:"settings"},
  ]},
  {id:"tools",label:"Herramientas",items:[
  {label:"Medios",to:"/portal/medios",icon:"image"},
  {label:"Historial",to:"/portal/historial",icon:"history"},
  ]},
];

export const allAdminNavigation=adminNavigationGroups.flatMap(group=>group.items);
export const editableSections=allAdminNavigation.filter(item=>item.to.startsWith("/portal/editar/"));
export const utilityNavigation=allAdminNavigation.filter(item=>!item.to.startsWith("/portal/editar/"));

export function resolveAdminTitle(pathname:string){
  if(pathname==="/portal")return"Resumen";
  return allAdminNavigation.find(item=>pathname.startsWith(item.to))?.label??"Portal de empleados";
}
