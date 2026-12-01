import {SpecimenCode} from "../components/SpecimenCode";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function WhatWeDo(){
  const {whatWeDo}=useSiteContent();
  return <section id="nosotros" className="section what" aria-labelledby="what-title">
    <div className="site-container">
      <Reveal><SectionHeader id="what-title" eyebrow={whatWeDo.eyebrow} title={whatWeDo.title} description={whatWeDo.description}/></Reveal>
      <div className="specimen-grid">
        {whatWeDo.codeSamples.map((sample,i)=><Reveal key={sample.filename} delay={i*90}>
          <figure className="specimen">
            <figcaption className="specimen__caption">
              <span className="specimen__index">0{i+1}</span>
              <span className="specimen__file">{sample.filename}</span>
              <span className="specimen__lang">{sample.language}</span>
              <span className="specimen__status">{sample.status}</span>
            </figcaption>
            <SpecimenCode code={sample.code} filename={sample.filename} language={sample.language}/>
            <div className="specimen__note"><strong>{sample.support.label}</strong><span>{sample.support.description}</span></div>
          </figure>
        </Reveal>)}
      </div>
    </div>
  </section>;
}
