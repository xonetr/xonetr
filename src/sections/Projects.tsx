import {useState} from "react";
import {ArrowUpRight} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";

export function Projects(){
  const {projects}=useSiteContent();const [filter,setFilter]=useState("Todos");
  const visible=projects.items.filter(project=>(project.visible??true)&&(filter==="Todos"||project.category===filter));
  return <section id="proyectos" className="section projects" aria-labelledby="projects-title">
    <div className="site-container">
      <Reveal><div className="projects__heading"><SectionHeader id="projects-title" eyebrow={projects.eyebrow} title={projects.title}/><div className="project-filters" aria-label="Filtrar proyectos">{projects.filters.map(item=><button type="button" key={item} aria-pressed={filter===item} onClick={()=>setFilter(item)}>{item}</button>)}</div></div></Reveal>
      <ul className="project-list">
        {visible.map((project,index)=><li key={project.title}>
          <Reveal delay={index*60}>
            <article className="project-item">
              <span className="project-item__index">0{index+1}</span>
              <div className="project-item__body"><p className="project-item__category">{project.category}</p><h3>{project.title}</h3><p className="project-item__description">{project.description}</p></div>
              {project.image?<img className="project-item__image" src={project.image} alt="" width="296" height="184" loading="lazy"/>:null}
              <ArrowUpRight className="project-item__arrow"/>
            </article>
          </Reveal>
        </li>)}
      </ul>
    </div>
  </section>;
}
