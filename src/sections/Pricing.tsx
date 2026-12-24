import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function Pricing(){
  const {pricing}=useSiteContent();
  if(!pricing?.enabled)return null;
  return <section id="precios" className="x-block x-pricing" aria-labelledby="pricing-title">
    <div className="x-wrap">
      <Reveal><SectionHeader id="pricing-title" eyebrow={pricing.eyebrow} title={pricing.title} description={pricing.intro}/></Reveal>
      <div className="x-plans">
        {pricing.plans.map((plan,index)=><article key={`${plan.name}-${index}`} className={`x-plan ${plan.featured?"is-featured":""}`}>
          <h3>{plan.name}</h3>
          <p className="x-plan__price">{plan.priceFrom}</p>
          <ul>{plan.features.map(feature=><li key={feature}>{feature}</li>)}</ul>
          <a className="x-btn x-btn--solid" href={plan.buttonHref}>{plan.buttonLabel}<ArrowUpRight/></a>
        </article>)}
      </div>
    </div>
  </section>;
}
