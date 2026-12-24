import {useEffect,useState} from "react";
import {useSiteContent} from "../content/ContentProvider";
import {whatsappLink} from "./whatsapp";

/* Acceso fijo a WhatsApp: se oculta sobre el Hero y donde ya hay contacto a la vista. */
export function WhatsAppButton(){
  const {contact}=useSiteContent();
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const targets=["inicio","contacto","site-footer"].map(id=>document.getElementById(id)).filter(element=>element!==null);
    const onScreen=new Set<Element>();
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.isIntersecting?onScreen.add(entry.target):onScreen.delete(entry.target));
      setVisible(onScreen.size===0);
    });
    targets.forEach(target=>observer.observe(target));
    return()=>observer.disconnect();
  },[]);
  return <a className={`x-float ${visible?"is-visible":""}`} href={whatsappLink(contact.whatsappHref,"Hola XONETR, vi su web y quiero consultar por un proyecto.")} target="_blank" rel="noreferrer">WhatsApp</a>;
}
