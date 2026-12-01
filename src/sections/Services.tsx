import {ArrowUpRight} from "../components/icons";
import {ServiceSchematic} from "../components/ServiceSchematic";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function Services(){
  const {services}=useSiteContent();
  return <section id="servicios" className="section services" aria-labelledby="services-title">
    <div className="site-container">
      <Reveal><SectionHeader id="services-title" eyebrow={services.eyebrow} title={services.title} description={services.intro}/></Reveal>
      <ol className="service-list">
        {services.items.map((item,i)=>{
          const cta=item.cta??{label:"Cotizar este servicio",href:"#contacto"};
          return <li key={`${item.number}-${item.title}`}>
            <Reveal delay={i*70}>
              <div className="service-row">
                <span className="service-row__index">{item.number}</span>
                <div className="service-row__main">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ul className="service-row__features" aria-label={`Incluye ${item.title}`}>{item.features.map(feature=><li key={feature}>{feature}</li>)}</ul>
                </div>
                <ServiceSchematic index={i} number={item.number}/>
                <a className="service-row__link" href={cta.href} aria-label={`${cta.label}: ${item.title}`}>{cta.label}<ArrowUpRight/></a>
              </div>
            </Reveal>
          </li>;
        })}
      </ol>
    </div>
  </section>;
}
