import {useEffect,useRef,useState,type ReactNode} from "react";

const TOKEN_PATTERN=/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\/\/[^\n]*|\/\*.*?\*\/)|(<!--.*?-->)|(<\/?[A-Za-z][\w:.-]*|\/?>)|\b(type|export|function|return|const|let|var|import|from|class|interface|extends|implements|new|async|await|if|else|for|of|in|default|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?(?:px|rem|em|s|ms|%|fr|vh|vw)?)\b/g;

async function writeClipboard(text:string){
  if(navigator.clipboard?.writeText){
    try{await navigator.clipboard.writeText(text);return true}catch{/* Se intenta el respaldo. */}
  }
  const area=document.createElement("textarea");
  area.value=text;
  area.setAttribute("readonly","");
  area.style.position="fixed";
  area.style.top="-9999px";
  area.style.opacity="0";
  document.body.appendChild(area);
  area.select();
  let copied=false;
  try{copied=document.execCommand("copy")}catch{copied=false}
  area.remove();
  return copied;
}

function highlightLine(line:string):ReactNode[]{
  const nodes:ReactNode[]=[];
  let last=0;
  for(const match of line.matchAll(TOKEN_PATTERN)){
    const index=match.index??0;
    if(index>last)nodes.push(line.slice(last,index));
    const [value,string,comment,htmlComment,tag,keyword,number]=match;
    const kind=string?"string":comment||htmlComment?"comment":tag?"tag":keyword?"keyword":number?"number":"plain";
    nodes.push(<span key={`${index}-${kind}`} className={`tok tok--${kind}`}>{value}</span>);
    last=index+value.length;
  }
  if(last<line.length)nodes.push(line.slice(last));
  return nodes;
}

export function SpecimenCode({code,filename,language}:{code:string;filename:string;language:string}){
  const [copyState,setCopyState]=useState<"idle"|"copied"|"failed">("idle");
  const timer=useRef<number|undefined>(undefined);
  useEffect(()=>()=>{if(timer.current)window.clearTimeout(timer.current)},[]);
  const lines=code.replace(/\n$/,"").split("\n");
  const copy=async()=>{
    const ok=await writeClipboard(code);
    setCopyState(ok?"copied":"failed");
    if(timer.current)window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>setCopyState("idle"),1800);
  };
  return <div className="specimen__code-wrap">
    <pre className="specimen__code" aria-label={`Ejemplo de código ${language}`}>
      <code>{lines.map((line,index)=>{const tokens=highlightLine(line);return <span className="code-line" key={index}>
        <span className="code-line__no" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
        <span className="code-line__txt">{tokens.length?tokens:" "}</span>
      </span>})}</code>
    </pre>
    <button type="button" className={`specimen__copy${copyState==="failed"?" is-failed":""}`} onClick={copy} aria-label={`Copiar ${filename}`}>{copyState==="copied"?"Copiado":copyState==="failed"?"Bloqueado":"Copiar"}</button>
    <span className="sr-only" aria-live="polite">{copyState==="copied"?`Código de ${filename} copiado.`:copyState==="failed"?"El navegador bloqueó el portapapeles.":""}</span>
  </div>;
}
