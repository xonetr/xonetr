import {useEffect,useMemo,useState} from "react";
import {AdminIcon} from "../components/AdminIcon";
import {ConfirmDialog} from "../components/ConfirmDialog";
import {Toast} from "../components/Toast";

type Submission={
  id:string;
  form_type:string;
  name:string;
  email:string;
  message:string;
  created_at:string;
  read:boolean;
};

type Filter="all"|"unread";

const dateFormatter=new Intl.DateTimeFormat("es-PY",{dateStyle:"medium",timeStyle:"short"});

async function api(path:string,options:RequestInit={}){
  const response=await fetch(path,{credentials:"include",...options,headers:options.headers});
  const body=await response.json().catch(()=>null);
  if(!response.ok)throw new Error(body?.detail??"No se pudo completar la operación.");
  return body;
}

export function FormsPage(){
  const [items,setItems]=useState<Submission[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [toast,setToast]=useState("");
  const [filter,setFilter]=useState<Filter>("all");
  const [selected,setSelected]=useState<Submission|null>(null);
  const [busy,setBusy]=useState(false);

  const load=async()=>{
    setLoading(true);
    setError("");
    try{
      const result=await api("/api/forms");
      setItems(Array.isArray(result)?result as Submission[]:[]);
    }catch(cause){
      setError(cause instanceof Error?cause.message:"No se pudieron cargar los formularios.");
    }finally{
      setLoading(false);
    }
  };

  useEffect(()=>{void load();},[]);

  const unread=useMemo(()=>items.filter(item=>!item.read).length,[items]);
  const visible=useMemo(()=>filter==="unread"?items.filter(item=>!item.read):items,[items,filter]);

  const toggleRead=async(item:Submission)=>{
    setBusy(true);
    setError("");
    try{
      await api(`/api/forms/${encodeURIComponent(item.id)}`,{
        method:"PATCH",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({read:!item.read}),
      });
      setItems(current=>current.map(entry=>entry.id===item.id?{...entry,read:!entry.read}:entry));
    }catch(cause){
      setError(cause instanceof Error?cause.message:"No se pudo actualizar el mensaje.");
    }finally{
      setBusy(false);
    }
  };

  const remove=async()=>{
    if(!selected)return;
    setBusy(true);
    setError("");
    try{
      await api(`/api/forms/${encodeURIComponent(selected.id)}`,{method:"DELETE"});
      setItems(current=>current.filter(entry=>entry.id!==selected.id));
      setSelected(null);
      setToast("Mensaje eliminado.");
    }catch(cause){
      setError(cause instanceof Error?cause.message:"No se pudo eliminar el mensaje.");
    }finally{
      setBusy(false);
    }
  };

  return <div className="admin-tool-page">
    <header className="admin-tool-heading">
      <div>
        <p className="admin-kicker">// FORMULARIOS</p>
        <h2>Mensajes recibidos</h2>
        <p>Consultas enviadas desde el formulario de contacto del sitio. Los mensajes se guardan en el backend y quedan disponibles para todo el equipo.</p>
      </div>
      <span className={`admin-status-pill ${unread?"has-changes":""}`}>{unread?`${unread} sin leer`:"Todo leído"}</span>
    </header>

    <div className="admin-forms-filter" role="tablist" aria-label="Filtrar mensajes">
      <button type="button" role="tab" aria-selected={filter==="all"} onClick={()=>setFilter("all")}>Todos ({items.length})</button>
      <button type="button" role="tab" aria-selected={filter==="unread"} onClick={()=>setFilter("unread")}>No leídos ({unread})</button>
    </div>

    {error&&<div className="admin-inline-error" role="alert"><span>{error}</span><button type="button" onClick={()=>void load()}>Reintentar</button></div>}

    {loading?<div className="admin-panel-card"><p>Cargando mensajes…</p></div>:visible.length===0?<div className="admin-state admin-state--empty"><span aria-hidden="true"><AdminIcon name="mail" className="admin-symbol"/></span><h2>{filter==="unread"?"No hay mensajes sin leer":"Todavía no hay mensajes"}</h2><p>{filter==="unread"?"Todos los formularios recibidos ya fueron leídos.":"Cuando alguien envíe el formulario de contacto, el mensaje aparecerá acá."}</p></div>:<div className="admin-forms-list">{visible.map(item=><article className={`admin-form-item ${item.read?"":"is-unread"}`} key={item.id}><header><div><strong>{item.name}</strong><a href={`mailto:${item.email}`}>{item.email}</a></div><time dateTime={item.created_at}>{dateFormatter.format(new Date(item.created_at))}</time></header><p>{item.message}</p><footer><span>{item.form_type==="contact"?"Contacto":item.form_type}</span><div><button className="admin-link-button" type="button" disabled={busy} onClick={()=>void toggleRead(item)}>{item.read?"Marcar como no leído":"Marcar como leído"}</button><button className="admin-link-button is-danger" type="button" disabled={busy} onClick={()=>setSelected(item)}>Eliminar</button></div></footer></article>)}</div>}

    <ConfirmDialog open={!!selected} title="Eliminar mensaje" description={selected?`Se eliminará el mensaje de ${selected.name} (${selected.email}). Esta acción no se puede deshacer.`:""} confirmLabel="Eliminar" danger onClose={()=>setSelected(null)} onConfirm={remove}/>
    <Toast message={toast}/>
  </div>;
}
