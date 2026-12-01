import {useState} from "react";
import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {useSiteContent} from "../content/ContentProvider";

export function PurposeFaq(){
  const {purpose,faq}=useSiteContent();
  const [open,setOpen]=useState(0);
  return <>
    <section id="proposito" className="section purpose" aria-labelledby="purpose-title">
      <div className="site-container purpose__grid">
        <Reveal className="purpose__intro">
          <p className="label">{purpose.eyebrow}</p>
          <h2 id="purpose-title">{purpose.title}</h2>
          <p className="purpose__description">{purpose.description}</p>
        </Reveal>
        <Reveal className="purpose__principles" delay={90}>
          <ol>{purpose.principles.map(item=><li className="principle" key={item.number}><span className="principle__number">{item.number}</span><div><span className="principle__label">{item.label}</span><p>{item.description}</p></div></li>)}</ol>
        </Reveal>
      </div>
    </section>
    <section id="faq" className="section faq" aria-labelledby="faq-title">
      <div className="site-container faq__grid">
        <Reveal className="faq__intro">
          <p className="label">{faq.eyebrow}</p>
          <h2 id="faq-title">{faq.title}</h2>
          <div className="faq__contact"><p>{faq.prompt}</p><a className="text-link" href={faq.cta.href}>{faq.cta.label}<ArrowUpRight/></a></div>
        </Reveal>
        <div className="accordion">
          {faq.items.map((item,index)=>{const expanded=open===index;return <div className="accordion__item" key={item.question}><h3><button type="button" aria-expanded={expanded} aria-controls={`faq-answer-${index}`} onClick={()=>setOpen(expanded?-1:index)}><span>{item.question}</span><i aria-hidden="true"/></button></h3><div id={`faq-answer-${index}`} className={`accordion__answer ${expanded?"is-open":""}`}><div><p>{item.answer}</p></div></div></div>})}
        </div>
      </div>
    </section>
  </>;
}
