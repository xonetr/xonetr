import {useState,type FormEvent} from "react";
import {ArrowUpRight} from "../components/icons";
import {useSiteContent} from "../content/ContentProvider";

type ContactPayload={name:string;email:string;message:string;company?:string};
export async function submitContactForm(payload:ContactPayload){
  if(payload.company)return;
  const endpoint=import.meta.env.VITE_FORM_ENDPOINT as string|undefined;
  // TODO: Definir VITE_FORM_ENDPOINT para conectar Formspree o el backend definitivo.
  if(endpoint){const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});if(!response.ok)throw new Error("No se pudo enviar el formulario.");return}
  await new Promise(resolve=>window.setTimeout(resolve,800));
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
    const payload={name:String(data.get("name")||"").trim(),email:String(data.get("email")||"").trim(),message:String(data.get("message")||"").trim(),company:String(data.get("company")||"")};
    const next:Record<string,string>={};
    if(!payload.name)next.name="Escribe tu nombre.";
    if(!payload.email)next.email="Escribe tu correo.";
    else if(!/^\S+@\S+\.\S+$/.test(payload.email))next.email="Escribe un correo válido.";
    if(!payload.message)next.message="Cuéntanos brevemente sobre tu proyecto.";
    setErrors(next);
    if(Object.keys(next).length)return;
    setStatus("loading");
    try{await submitContactForm(payload);setErrors({});setStatus("success");form.reset()}catch{setStatus("error")}
  }
  const stateLabel=status==="loading"?"ENVIANDO":status==="success"?"RECIBIDO":status==="error"?"ERROR":"LISTO";
  return <section id="contacto" className="contact" aria-labelledby="contact-title">
    <div className="site-container contact__layout">
      <header>
        <p className="label">{contact.eyebrow}</p>
        <h2 id="contact-title">{contact.title}</h2>
        <p className="contact__description">{contact.description}</p>
        <dl className="contact__data">
          <div><dt>Correo</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
          <div><dt>WhatsApp</dt><dd><span className="contact__phone">{contact.whatsappLabel}</span><a className="contact__whatsapp" href={contact.whatsappHref} target="_blank" rel="noreferrer">Abrir chat<ArrowUpRight/></a></dd></div>
        </dl>
      </header>
      <form className="contact-form" noValidate onSubmit={handleSubmit} aria-label="Formulario de contacto">
        <div className="contact-form__bar" aria-hidden="true">
          <span>Formulario de contacto</span>
          <span className={`contact-form__state is-${status}`}>{stateLabel}</span>
        </div>
        <div className="contact-form__body">
          <div className="honeypot" aria-hidden="true"><label htmlFor="company">Empresa</label><input id="company" name="company" tabIndex={-1} autoComplete="off"/></div>
          <div className="form-field"><label htmlFor="name">Nombre</label><input id="name" name="name" autoComplete="name" placeholder="Tu nombre" aria-invalid={!!errors.name} aria-describedby={errors.name?"name-error":undefined}/>{errors.name&&<span id="name-error" aria-live="polite">{errors.name}</span>}</div>
          <div className="form-field"><label htmlFor="email">Correo</label><input id="email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" aria-invalid={!!errors.email} aria-describedby={errors.email?"email-error":undefined}/>{errors.email&&<span id="email-error" aria-live="polite">{errors.email}</span>}</div>
          <div className="form-field"><label htmlFor="message">Mensaje</label><textarea id="message" name="message" rows={5} placeholder="Cuéntanos qué necesitas construir." aria-invalid={!!errors.message} aria-describedby={errors.message?"message-error":undefined}/>{errors.message&&<span id="message-error" aria-live="polite">{errors.message}</span>}</div>
          <button className="submit-button" type="submit" disabled={status==="loading"}>{status==="loading"?<><span>Enviando…</span><i className="submit-button__spinner" aria-hidden="true"/></>:<>{contact.submitLabel??"ENVIAR"}<ArrowUpRight/></>}</button>
          <p className="form-privacy">Al enviar aceptas nuestra <a href="/privacidad">política de privacidad</a>.</p>
          <div className={`form-status form-status--${status}`} aria-live="polite">{status==="success"&&(contact.successMessage??(import.meta.env.VITE_FORM_ENDPOINT?"Gracias. Recibimos tu mensaje.":"Modo demostración: el formulario fue validado correctamente."))}{status==="error"&&"No pudimos enviarlo. Revisa los datos e intenta nuevamente."}</div>
        </div>
        <div className="contact-form__foot" aria-hidden="true"><span>3 campos requeridos</span><span>XONETR INC</span></div>
      </form>
    </div>
  </section>;
}
