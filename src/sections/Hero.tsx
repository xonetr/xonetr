import {useEffect,useRef,useState} from "react";
import {ArrowDown,ArrowUpRight} from "../components/icons";
import {Button} from "../components/ui/Button";
import {useSiteContent} from "../content/ContentProvider";

function useClock(){
  const [time,setTime]=useState("--:--:--");
  useEffect(()=>{
    const tick=()=>{
      const now=new Date();
      setTime([now.getHours(),now.getMinutes(),now.getSeconds()].map(value=>String(value).padStart(2,"0")).join(":"));
    };
    tick();
    const id=window.setInterval(tick,1000);
    return()=>window.clearInterval(id);
  },[]);
  return time;
}

export function Hero(){
  const {hero}=useSiteContent();
  const sectionRef=useRef<HTMLElement>(null);
  const videoRef=useRef<HTMLVideoElement>(null);
  const clock=useClock();

  useEffect(()=>{
    const section=sectionRef.current;
    const video=videoRef.current;
    if(!section||!video)return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    if(reduced.matches){video.pause();return}
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting)void video.play().catch(()=>undefined);
      else video.pause();
    },{threshold:.08});
    observer.observe(section);
    return()=>{observer.disconnect();video.pause()};
  },[]);

  return <section ref={sectionRef} id="inicio" className="hero" aria-labelledby="hero-title">
    <div className="hero__grid" aria-hidden="true"/>
    <div className="site-container hero__inner">
      <div className="hero__copy">
        <div className="hero__status">
          <span className="hero__dot" aria-hidden="true"/>
          <strong>{hero.eyebrow}</strong>
          <span className="hero__status-rule" aria-hidden="true"/>
          <span>Sistema operativo</span>
        </div>
        <h1 id="hero-title" className="hero__title">
          <span className="hero__line">{hero.title.lead}</span>{" "}
          <span className="hero__line hero__line--accent"><em>{hero.title.emphasis}</em> {hero.title.tail}</span>
        </h1>
        <p className="hero__description">{hero.description}</p>
        <div className="hero__actions">
          <Button href={hero.primaryCta.href}>{hero.primaryCta.label}<ArrowUpRight/></Button>
          <Button variant="secondary" href={hero.secondaryCta.href}>{hero.secondaryCta.label}</Button>
        </div>
        <dl className="hero__stats">
          <div><dt>Enfoque</dt><dd>Software a medida</dd></div>
          <div><dt>Modalidad</dt><dd>Remota</dd></div>
          <div><dt>Estado</dt><dd>Abiertos a proyectos</dd></div>
        </dl>
      </div>
      <figure className="feed">
        <div className="feed__bar">
          <span className="feed__rec"><i aria-hidden="true"/>REC</span>
          <span>NODO_01 / TERMINAL</span>
          <span>60 FPS</span>
        </div>
        <div className="feed__screen">
          <video ref={videoRef} autoPlay muted loop playsInline preload="metadata" poster={hero.background?.poster||"/assets/hero-poster.jpg"} aria-hidden="true">
            <source src={hero.background?.video||"/assets/faulty-terminal.mp4"} type="video/mp4"/>
          </video>
          <span className="feed__scan" aria-hidden="true"/>
          <span className="feed__sweep" aria-hidden="true"/>
          <span className="feed__tag">EN VIVO</span>
          <span className="feed__time">{clock}</span>
        </div>
        <figcaption className="feed__foot">
          <span>{hero.background?.alt||"Terminal en vivo"}</span>
          <span>XONETR / LAB</span>
        </figcaption>
      </figure>
    </div>
    <a className="scroll-cue" href="#nosotros"><span>Desplazar</span><ArrowDown/></a>
  </section>;
}
