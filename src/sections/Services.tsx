import {ArrowUpRight} from "../components/icons";
import {useSiteContent} from "../content/ContentProvider";

/* Cada servicio pone en primer plano una pieza del logo. */
const PIECES=["top","bottom","star"];

export function Services(){
  const {services}=useSiteContent();
  return <section id="servicios" aria-labelledby="services-title">
    {services.items.map((item,index)=>{
      const cta=item.cta??{label:"Cotizar este servicio",href:"#contacto"};
      return <div key={`${item.number}-${item.title}`} className="x-panel x-service" data-shot={PIECES[index%PIECES.length]}>
        <div className="x-wrap">
          <div className="x-copy">
            {index===0&&<div className="x-service__intro"><p className="x-kicker">{services.eyebrow}</p><h2 id="services-title">{services.title}</h2><p>{services.intro}</p></div>}
            <p className="x-service__number" aria-hidden="true">{item.number}</p>
            <h3>{item.title}</h3>
            <p className="x-lead">{item.description}</p>
            <ul className="x-chips" aria-label={`Incluye ${item.title}`}>{item.features.map(feature=><li key={feature}>{feature}</li>)}</ul>
            <a className="x-btn x-btn--solid" href={cta.href}>{cta.label}<ArrowUpRight/></a>
          </div>
        </div>
      </div>;
    })}
  </section>;
}
