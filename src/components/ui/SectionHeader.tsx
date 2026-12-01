export function SectionHeader({eyebrow,title,description,id}:{eyebrow:string;title:string;description?:string;id?:string}){
  return <header className="section-header">
    <p className="label">{eyebrow}</p>
    <div className="section-header__row">
      <h2 id={id}>{title}</h2>
      {description&&<p className="section-header__description">{description}</p>}
    </div>
  </header>;
}
