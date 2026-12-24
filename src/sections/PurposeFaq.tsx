import {useState} from "react";
import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function PurposeFaq(){
  const {purpose,faq}=useSiteContent();
  const [open,setOpen]=useState(0);
  return <>
    <section id="proposito" className="x-block x-purpose" aria-labelledby="purpose-title">
      <div className="x-wrap">
        <Reveal><SectionHeader id="purpose-title" eyebrow={purpose.eyebrow} title={purpose.title} description={purpose.description}/></Reveal>
        <ol className="x-principles">{purpose.principles.map((item,index)=><li key={item.number}><Reveal delay={index*90}><h3>{item.label}</h3><p>{item.description}</p></Reveal></li>)}</ol>
      </div>
    </section>
    <section id="faq" className="x-block x-faq" aria-labelledby="faq-title">
      <div className="x-wrap x-faq__layout">
        <div>
          <SectionHeader id="faq-title" eyebrow={faq.eyebrow} title={faq.title}/>
          <p className="x-faq__prompt">{faq.prompt}</p>
          <a className="x-btn" href={faq.cta.href}>{faq.cta.label}<ArrowUpRight/></a>
        </div>
        <div>{faq.items.map((item,index)=>{
          const expanded=open===index;
          return <div className={`x-question ${expanded?"is-open":""}`} key={item.question}>
            <h3><button type="button" aria-expanded={expanded} aria-controls={`faq-answer-${index}`} onClick={()=>setOpen(expanded?-1:index)}><span>{item.question}</span><i aria-hidden="true"/></button></h3>
            <div id={`faq-answer-${index}`} className="x-question__answer"><div><p>{item.answer}</p></div></div>
          </div>;
        })}</div>
      </div>
    </section>
  </>;
}
