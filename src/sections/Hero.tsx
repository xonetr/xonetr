import {ArrowUpRight} from "../components/icons";
import {useSiteContent} from "../content/ContentProvider";

export function Hero(){
  const {hero}=useSiteContent();
  return <section id="inicio" className="x-panel x-hero" data-shot="hero" aria-labelledby="hero-title">
    <div className="x-wrap">
      <div className="x-copy">
        <p className="x-kicker">{hero.eyebrow}</p>
        <h1 id="hero-title">{hero.title.lead} <strong>{hero.title.emphasis}</strong> {hero.title.tail}</h1>
        <p className="x-lead">{hero.description}</p>
        <div className="x-actions">
          <a className="x-btn x-btn--solid" href={hero.primaryCta.href}>{hero.primaryCta.label}<ArrowUpRight/></a>
          <a className="x-btn" href={hero.secondaryCta.href}>{hero.secondaryCta.label}</a>
        </div>
      </div>
    </div>
  </section>;
}
