import {useState,type FormEvent} from "react";
import {ArrowUpRight} from "../components/icons";
import {useSiteContent} from "../content/ContentProvider";

type ContactPayload={name:string;email:string;message:string;company?:string};

function formEndpoint(){
  const configured=import.meta.env.VITE_FORM_ENDPOINT as string|undefined;
  if(configured)return configured;
  return (import.meta.env.VITE_CONTENT_BACKEND||"local").toLowerCase()==="api"?"/api/forms/contact":"";
}

export async function submitContactForm(payload:ContactPayload){
  if(payload.company)return;
  const endpoint=formEndpoint();
  // Sin backend configurado, la demo valida el formulario pero no envía nada.
  if(!endpoint){await new Promise(resolve=>window.setTimeout(resolve,800));return}
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
  if(!response.ok)throw new Error("No se pudo enviar el formulario.");
}

export function Contact(){
  const {contact}=useSiteContent();
  const [status,setStatus]=useState<"idle"|"loading"|"success"|"error">("idle");
  const [errors,setErrors]=useState<Record<string,string>>({});

  async function handleSubmit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setStatus("idle");
    const form=event.currentTarget;
    const data=new FormData(form);
    const payload={
      name:String(data.get("name")||"").trim(),
      email:String(data.get("email")||"").trim(),
      message:String(data.get("message")||"").trim(),
      company:String(data.get("company")||""),
    };
    const next:Record<string,string>={};
    if(!payload.name)next.name="Escribe tu nombre.";
    if(!payload.email)next.email="Escribe tu correo.";
    else if(!/^\S+@\S+\.\S+$/.test(payload.email))next.email="Escribe un correo válido.";
    if(!payload.message)next.message="Cuéntanos brevemente sobre tu proyecto.";
    setErrors(next);
    if(Object.keys(next).length)return;
    setStatus("loading");
    try{
      await submitContactForm(payload);
      setErrors({});
      setStatus("success");
      form.reset();
    }catch{
      setStatus("error");
    }
  }

  return <section id="contacto" className="contact" aria-labelledby="contact-title"><div className="contact__grid" aria-hidden="true"/><div className="site-container contact__layout"><header><p className="eyebrow">// {contact.eyebrow}</p><h2 id="contact-title">{contact.title}</h2><p>{contact.description}</p><div className="contact__links"><a href={`mailto:${contact.email}`}>{contact.email}</a><a href={contact.whatsappHref} target="_blank" rel="noreferrer">{contact.whatsappLabel}</a><a className="contact__whatsapp" href={contact.whatsappHref} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a></div></header><form noValidate onSubmit={handleSubmit} aria-label="Formulario de contacto"><div className="honeypot" aria-hidden="true"><label htmlFor="company">Empresa</label><input id="company" name="company" tabIndex={-1} autoComplete="off"/></div><div className="form-field"><label htmlFor="name">Nombre</label><input id="name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name?"name-error":undefined}/>{errors.name&&<span id="name-error" aria-live="polite">{errors.name}</span>}</div><div className="form-field"><label htmlFor="email">Correo</label><input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email?"email-error":undefined}/>{errors.email&&<span id="email-error" aria-live="polite">{errors.email}</span>}</div><div className="form-field"><label htmlFor="message">Mensaje</label><textarea id="message" name="message" rows={5} aria-invalid={!!errors.message} aria-describedby={errors.message?"message-error":undefined}/>{errors.message&&<span id="message-error" aria-live="polite">{errors.message}</span>}</div><button className="submit-button" type="submit" disabled={status==="loading"}>{status==="loading"?<><span>Enviando…</span><i className="submit-button__spinner" aria-hidden="true"/></>:<>{contact.submitLabel??"ENVIAR"}<ArrowUpRight/></>}</button><p className="form-privacy">Al enviar aceptas nuestra <a href="/privacidad">política de privacidad</a>.</p><div className={`form-status form-status--${status}`} aria-live="polite">{status==="success"&&(contact.successMessage??"Gracias. Recibimos tu mensaje.")}{status==="error"&&"No pudimos enviarlo. Revisa los datos e intenta nuevamente."}</div></form></div></section>;
}
