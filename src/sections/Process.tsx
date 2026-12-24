import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function Process(){
  const {process}=useSiteContent();
  const cta=process.cta??{label:"Empezar un proyecto",href:"#contacto"};
  return <section id="proceso" className="x-block x-process" aria-labelledby="process-title">
    <div className="x-wrap">
      <Reveal><SectionHeader id="process-title" eyebrow={process.eyebrow} title={process.title} description={process.description}/></Reveal>
      <ol className="x-steps">
        {process.steps.map((step,index)=><li key={step.number}>
          <Reveal delay={index*90}>
            <span className="x-steps__number">{step.number}</span>
            <h3>{step.title}</h3>
            <p className="x-steps__duration">{step.duration}</p>
            <p>{step.description}</p>
          </Reveal>
        </li>)}
      </ol>
      <a className="x-btn x-btn--solid" href={cta.href}>{cta.label}<ArrowUpRight/></a>
    </div>
  </section>;
}
