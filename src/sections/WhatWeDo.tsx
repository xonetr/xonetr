import {useSiteContent} from "../content/ContentProvider";

export function WhatWeDo(){
  const {whatWeDo}=useSiteContent();
  return <section id="nosotros" className="x-panel x-about" data-shot="about" aria-labelledby="what-title">
    <div className="x-wrap">
      <div className="x-copy x-copy--right">
        <p className="x-kicker">{whatWeDo.eyebrow}</p>
        <h2 id="what-title">{whatWeDo.title}</h2>
        <p className="x-lead">{whatWeDo.description}</p>
        <div className="x-notes">
          {whatWeDo.codeSamples.map(sample=><article key={sample.filename} className="x-note">
            <p>{sample.support.label}</p>
            <span>{sample.support.description}</span>
            <pre aria-label={sample.filename}><code>{sample.code}</code></pre>
          </article>)}
        </div>
      </div>
    </div>
  </section>;
}
