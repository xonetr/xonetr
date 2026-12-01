import {useState} from "react";
import {ArrowUpRight} from "../components/icons";
import {ProjectPlate} from "../components/ProjectPlate";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function Projects(){
  const {projects}=useSiteContent();
  const [filter,setFilter]=useState("Todos");
  const published=projects.items.filter(project=>project.visible??true);
  const visible=published.filter(project=>filter==="Todos"||project.category===filter);
  const countFor=(name:string)=>published.filter(project=>name==="Todos"||project.category===name).length;
  return <section id="proyectos" className="section projects" aria-labelledby="projects-title">
    <div className="site-container">
      <Reveal><div className="projects__heading"><SectionHeader id="projects-title" eyebrow={projects.eyebrow} title={projects.title}/><div className="project-filters" aria-label="Filtrar proyectos">{projects.filters.map(item=><button type="button" key={item} aria-pressed={filter===item} aria-label={`${item}: ${countFor(item)} ${countFor(item)===1?"proyecto":"proyectos"}`} onClick={()=>setFilter(item)}><span>{item}</span><span className="project-filters__count" aria-hidden="true">{String(countFor(item)).padStart(2,"0")}</span></button>)}</div></div></Reveal>
      <ul className="project-list">
        {visible.map((project,index)=>{
          const content=<>
            <span className="project-item__index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
            <div className="project-item__body"><p className="project-item__category">{project.category}</p><h3>{project.title}</h3><p className="project-item__description">{project.description}</p></div>
            <ProjectPlate index={index} category={project.category} title={project.title} image={project.image} imageAlt={project.imageAlt}/>
            {project.url?<ArrowUpRight className="project-item__arrow"/>:<span className="project-item__mark" aria-hidden="true"/>}
          </>;
          return <li key={project.title}>
            <Reveal delay={index*60}>
              {project.url
                ? <a className="project-item" href={project.url} target="_blank" rel="noreferrer" aria-label={`${project.title} — ${project.category}`}>{content}</a>
                : <article className="project-item">{content}</article>}
            </Reveal>
          </li>;
        })}
        {visible.length===0&&<li className="project-empty">No hay proyectos publicados en esta categoría.</li>}
      </ul>
    </div>
  </section>;
}
