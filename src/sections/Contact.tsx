import {useState,type FormEvent} from "react";
import {ArrowUpRight} from "../components/icons";
import {useSiteContent} from "../content/ContentProvider";
import {whatsappLink} from "../components/whatsapp";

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

  const field=(name:"name"|"email"|"message",label:string)=>{
    const attributes={id:name,name,"aria-invalid":!!errors[name],"aria-describedby":errors[name]?`${name}-error`:undefined};
    return <div className="x-field"><label htmlFor={name}>{label}</label>{name==="message"?<textarea rows={4} {...attributes}/>:<input type={name==="email"?"email":"text"} autoComplete={name} {...attributes}/>}{errors[name]&&<span id={`${name}-error`} aria-live="polite">{errors[name]}</span>}</div>;
  };

  return <section id="contacto" className="x-block x-contact" aria-labelledby="contact-title">
    <div className="x-wrap">
      <img className="x-contact__mark" src="/assets/xonetr-mark.svg" alt="" width="196" height="156" loading="lazy"/>
      <header>
        <p className="x-kicker">{contact.eyebrow}</p>
        <h2 id="contact-title">{contact.title}</h2>
        <p className="x-lead">{contact.description}</p>
      </header>
      <div className="x-contact__card">
        <form noValidate onSubmit={handleSubmit} aria-label="Formulario de contacto">
          <div className="x-honeypot" aria-hidden="true"><label htmlFor="company">Empresa</label><input id="company" name="company" tabIndex={-1} autoComplete="off"/></div>
          {field("name","Nombre")}
          {field("email","Correo")}
          {field("message","Mensaje")}
          <button className="x-btn x-btn--solid" type="submit" disabled={status==="loading"}>{status==="loading"?"Enviando…":<>{contact.submitLabel??"Enviar"}<ArrowUpRight/></>}</button>
          <p className="x-contact__privacy">Al enviar aceptas nuestra <a href="/privacidad">política de privacidad</a>.</p>
          <p className="x-contact__status" aria-live="polite">{status==="success"&&(contact.successMessage??"Gracias. Recibimos tu mensaje.")}{status==="error"&&"No pudimos enviarlo. Revisa los datos e intenta nuevamente."}</p>
        </form>
        <div className="x-contact__direct">
          <a className="x-btn x-btn--whatsapp" href={whatsappLink(contact.whatsappHref,"Hola XONETR, vi su web y quiero consultar por un proyecto.")} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>
          <a href={contact.whatsappHref} target="_blank" rel="noreferrer">{contact.whatsappLabel}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
      </div>
    </div>
  </section>;
}
