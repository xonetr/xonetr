import {ArrowLeft} from "../components/icons";

type LegalContent={readonly title:string;readonly date:string;readonly paragraphs:readonly string[]};

export function LegalPage({content}:{content:LegalContent}){
  return <article className="x-legal"><div className="site-container x-wrap x-legal__inner"><p className="x-kicker">INFORMACIÓN LEGAL</p><h1>{content.title}</h1><p className="x-legal__date">{content.date}</p><div className="x-legal__content">{content.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div><a className="x-btn" href="/"><ArrowLeft/>Volver al inicio</a></div></article>;
}
