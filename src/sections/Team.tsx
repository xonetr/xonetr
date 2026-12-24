import {useState} from "react";
import {ArrowUpRight,GitHubIcon,LinkedInIcon} from "../components/icons";
import {Reveal} from "../components/ui/Reveal";
import {SectionHeader} from "../components/ui/SectionHeader";
import {useSiteContent} from "../content/ContentProvider";
import type {SiteContent} from "../content/schema";

type Member=SiteContent["team"]["members"][number];

function SocialIcon({label}:{label:string}){
  const normalized=label.toLowerCase();
  if(normalized.includes("linkedin"))return <LinkedInIcon/>;
  if(normalized.includes("github"))return <GitHubIcon/>;
  return <ArrowUpRight/>;
}

function MemberCard({member}:{member:Member}){
  const links=(member.links??[]).filter(link=>link.href.trim());
  const [brokenPhoto,setBrokenPhoto]=useState<string>();
  const photo=member.photo!==brokenPhoto?member.photo:undefined;
  return <article className="x-member">
    <div className="x-member__photo">{photo?<img src={photo} alt={member.photoAlt||`Foto de ${member.name}`} width="520" height="520" loading="lazy" onError={()=>setBrokenPhoto(photo)}/>:<span aria-hidden="true">{member.initials}</span>}</div>
    <h3>{member.name}</h3>
    <p className="x-member__role">{member.role}</p>
    <p className="x-member__bio">{member.bio}</p>
    {links.length>0&&<div className="x-member__links">{links.map(link=><a key={link.label} href={link.href} target="_blank" rel="noreferrer" aria-label={`${link.label} de ${member.name}`}><SocialIcon label={link.label}/></a>)}</div>}
  </article>;
}

export function Team(){
  const {team}=useSiteContent();
  return <section id="equipo" className="x-block x-team" aria-labelledby="team-title">
    <div className="x-wrap">
      <Reveal><SectionHeader id="team-title" eyebrow={team.eyebrow} title={team.title}/></Reveal>
      <div className="x-members">{team.members.map((member,index)=><Reveal key={member.name} delay={index*80}><MemberCard member={member}/></Reveal>)}</div>
    </div>
  </section>;
}
