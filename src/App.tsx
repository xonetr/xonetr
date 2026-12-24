import {lazy,Suspense,useEffect} from "react";
import {Footer} from "./components/Footer";
import {Header} from "./components/Header";
import {SiteMetadata} from "./components/SiteMetadata";
import {WhatsAppButton} from "./components/WhatsAppButton";
import {useSiteContent} from "./content/ContentProvider";
import {Contact} from "./sections/Contact";
import {Hero} from "./sections/Hero";
import {Landings} from "./sections/Landings";
import {LegalPage} from "./sections/LegalPage";
import {Pricing} from "./sections/Pricing";
import {Process} from "./sections/Process";
import {PurposeFaq} from "./sections/PurposeFaq";
import {Services} from "./sections/Services";
import {Team} from "./sections/Team";
import {WhatWeDo} from "./sections/WhatWeDo";

// three.js se descarga aparte para no retrasar el texto de la portada.
const Scene3D=lazy(()=>import("./components/Scene3D"));

export default function App(){
  useEffect(()=>{
    const sessionKey="xonetr.analytics.session";
    let sessionId=sessionStorage.getItem(sessionKey);
    if(!sessionId){sessionId=crypto.randomUUID();sessionStorage.setItem(sessionKey,sessionId)}
    if(sessionStorage.getItem("xonetr.analytics.recorded"))return;
    sessionStorage.setItem("xonetr.analytics.recorded","1");
    fetch("/api/analytics/visit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event_type:"page_view",path:window.location.pathname,session_id:sessionId,referrer:document.referrer||null}),keepalive:true}).catch(()=>{});
  },[]);
  useEffect(()=>{
    const light=(event:PointerEvent)=>{
      const card=(event.target as Element).closest?.<HTMLElement>(".x-steps .reveal,.x-note,.x-work,.x-member,.x-contact__card,.x-plan");
      if(!card)return;
      const box=card.getBoundingClientRect();
      card.style.setProperty("--mx",`${event.clientX-box.left}px`);
      card.style.setProperty("--my",`${event.clientY-box.top}px`);
    };
    window.addEventListener("pointermove",light,{passive:true});
    return()=>window.removeEventListener("pointermove",light);
  },[]);
  const content=useSiteContent();
  const path=window.location.pathname.replace(/\/$/,"")||"/";
  const legal=path==="/privacidad"?content.legal.privacy:path==="/terminos"?content.legal.terms:null;
  if(legal)return <div className="x-site"><SiteMetadata/><Header/><main id="contenido"><LegalPage content={legal}/></main><Footer/></div>;
  return <div className="x-site">
    <SiteMetadata/><Header/>
    <main id="contenido">
      <div className="x-story">
        <Suspense fallback={null}><Scene3D/></Suspense>
        <Hero/><WhatWeDo/><Services/>
      </div>
      <div className="x-deck"><Process/><Landings/><Pricing/><Team/></div>
      <PurposeFaq/><Contact/>
    </main>
    <Footer/><WhatsAppButton/>
  </div>;
}
