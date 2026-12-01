import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {useSiteContent} from "../content/ContentProvider";

export function Process(){
  const {process}=useSiteContent();
  const cta=process.cta??{label:"Empezar un proyecto",href:"#contacto"};
  return <section id="proceso" className="section process" aria-labelledby="process-title">
    <div className="site-container process__grid">
      <Reveal className="process__intro">
        <p className="label">{process.eyebrow}</p>
        <h2 id="process-title">{process.title}</h2>
        <p className="process__description">{process.description}</p>
        <a className="text-link process__cta" href={cta.href}>{cta.label}<ArrowUpRight/></a>
      </Reveal>
      <ol className="process__steps">
        {process.steps.map((step,i)=><li key={step.number}>
          <Reveal delay={i*70}>
            <article className="process-step">
              <span className="process-step__number">{step.number}</span>
              <div>
                <div className="process-step__head"><h3>{step.title}</h3><span className="process-step__duration">{step.duration}</span></div>
                <p>{step.description}</p>
              </div>
            </article>
          </Reveal>
        </li>)}
      </ol>
    </div>
  </section>;
}
