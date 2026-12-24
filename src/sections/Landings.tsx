import {useState} from "react";
import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {whatsappLink} from "../components/whatsapp";
import {useSiteContent} from "../content/ContentProvider";

export function Landings(){
  const {landings,contact}=useSiteContent();
  const [filter,setFilter]=useState("Todos");
  const published=landings.items.filter(landing=>landing.visible??true);
  // Solo se ofrecen filtros que muestran algo.
  const filters=landings.filters.filter(item=>item==="Todos"||published.some(landing=>landing.category===item));
  const visible=published.filter(landing=>filter==="Todos"||landing.category===filter);
  return <section id="landings" className="x-block x-landings" aria-labelledby="landings-title">
    <div className="x-wrap">
      <div className="x-landings__head">
        <Reveal><SectionHeader id="landings-title" eyebrow={landings.eyebrow} title={landings.title} description={landings.intro}/></Reveal>
        <div className="x-filters" aria-label="Filtrar landings">{filters.map(item=><button type="button" key={item} aria-pressed={filter===item} onClick={()=>setFilter(item)}>{item}</button>)}</div>
      </div>
      <div className="x-works">
        {visible.map((landing,index)=>{
          const href=landing.url?.trim();const external=/^https?:\/\//.test(href??"");
          return <Reveal key={`${landing.title}-${index}`} delay={index*90}>
            <article className="x-work">
              <div className={`x-work__screen x-work__screen--${landing.accent}`}>
                <div className="x-work__bar" aria-hidden="true"><i/><i/><i/></div>
                <img src={landing.image||"/assets/xonetr-mark.svg"} alt={landing.image?landing.imageAlt||`Vista de ${landing.title}`:""} width="800" height="500" loading="lazy"/>
              </div>
              <p className="x-work__category">{landing.category}</p>
              <h3>{landing.title}</h3>
              <p>{landing.description}</p>
              {landing.features.length>0&&<ul className="x-chips" aria-label={`Incluye ${landing.title}`}>{landing.features.map(feature=><li key={feature}>{feature}</li>)}</ul>}
              <div className="x-actions">
                <a className="x-btn x-btn--solid" href={whatsappLink(contact.whatsappHref,`Hola XONETR, vi el ejemplo "${landing.title}" y quiero algo así para mi negocio.`)} target="_blank" rel="noreferrer">Quiero una así</a>
                {href&&<a className="x-btn" href={href} target={external?"_blank":undefined} rel={external?"noreferrer":undefined}>{landing.ctaLabel?.trim()||"Ver landing"}<ArrowUpRight/></a>}
              </div>
            </article>
          </Reveal>;
        })}
      </div>
    </div>
  </section>;
}
