import {useEffect,useState,type FormEvent} from "react";
import {AdminIcon} from "../components/AdminIcon";
import {Toast} from "../components/Toast";

type ManagedUser={
  id:string;
  name:string;
  email:string;
  role:string;
  active:boolean;
  is_root:boolean;
  created_at:string;
};

const defaultForm={name:"",email:"",password:""};
const dateFormatter=new Intl.DateTimeFormat("es-PY",{dateStyle:"medium"});

async function api(path:string,options:RequestInit={}){
  const response=await fetch(path,{credentials:"include",...options,headers:options.headers});
  const body=await response.json().catch(()=>null);
  if(!response.ok)throw new Error(body?.detail??"No se pudo completar la operación.");
  return body as any;
}

export function UsersPage(){
  const [items,setItems]=useState<ManagedUser[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [toast,setToast]=useState("");
  const [form,setForm]=useState(defaultForm);
  const [busy,setBusy]=useState(false);

  const load=async()=>{
    setLoading(true);
    setError("");
    try{
      const result=await api("/api/users");
      setItems(Array.isArray(result)?result:[]);
    }catch(cause){
      setError(cause instanceof Error?cause.message:"No se pudieron cargar los empleados.");
    }finally{
      setLoading(false);
    }
  };

  useEffect(()=>{void load();},[]);

  const onSubmit=async(event:FormEvent)=>{
    event.preventDefault();
    setBusy(true);
    setError("");
    try{
      await api("/api/users",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...form,role:"admin"}),
      });
      setForm(defaultForm);
      setToast("Cuenta de empleado creada.");
      await load();
    }catch(cause){
      setError(cause instanceof Error?cause.message:"No se pudo crear la cuenta.");
    }finally{
      setBusy(false);
    }
  };

  return <div className="admin-tool-page">
    <header className="admin-tool-heading">
      <div>
        <p className="admin-kicker">// EQUIPO</p>
        <h2>Empleados de XONETR</h2>
        <p>Las cuentas de este portal permiten administrar el contenido, los formularios y el resto del sistema. Por ahora todos los empleados tienen el mismo acceso.</p>
      </div>
      <span className="admin-status-pill">{items.length} {items.length===1?"cuenta":"cuentas"}</span>
    </header>

    <section className="admin-panel-card">
      <div className="admin-panel-card__heading">
        <div>
          <p className="admin-kicker">// CREAR</p>
          <h2>Nueva cuenta de empleado</h2>
        </div>
      </div>

      <form onSubmit={onSubmit}>
        <div className="admin-field">
          <div className="admin-field__heading"><label htmlFor="user-name">Nombre</label></div>
          <input id="user-name" value={form.name} autoComplete="name" onChange={event=>setForm(current=>({...current,name:event.target.value}))} required/>
        </div>

        <div className="admin-field">
          <div className="admin-field__heading"><label htmlFor="user-email">Correo</label></div>
          <input id="user-email" type="email" value={form.email} autoComplete="email" onChange={event=>setForm(current=>({...current,email:event.target.value}))} required/>
        </div>

        <div className="admin-field">
          <div className="admin-field__heading"><label htmlFor="user-password">Contraseña inicial</label></div>
          <input id="user-password" type="password" minLength={6} value={form.password} autoComplete="new-password" onChange={event=>setForm(current=>({...current,password:event.target.value}))} required/>
          <p className="admin-field__help">Mínimo 6 caracteres. Compartila con la persona por un canal privado.</p>
        </div>

        <button className="admin-button admin-button--primary" type="submit" disabled={busy}>{busy?"Creando…":"Crear cuenta"}</button>
      </form>

      {error&&<div className="admin-inline-error" role="alert"><span>{error}</span><button type="button" onClick={()=>void load()}>Reintentar</button></div>}
    </section>

    <section className="admin-panel-card">
      <div className="admin-panel-card__heading">
        <div>
          <p className="admin-kicker">// CUENTAS ACTIVAS</p>
          <h2>Equipo con acceso</h2>
        </div>
      </div>

      {loading?<p>Cargando empleados…</p>:items.length===0?<div className="admin-empty"><span aria-hidden="true"><AdminIcon name="users" className="admin-symbol"/></span><p>No hay cuentas activas.</p></div>:(
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Alta</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {items.map(user=>(
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                    {user.is_root&&<small style={{display:"block",marginTop:"4px",color:"var(--accent)"}}>Cuenta principal</small>}
                  </td>
                  <td>{user.email}</td>
                  <td>{dateFormatter.format(new Date(user.created_at))}</td>
                  <td>{user.active?"Activo":"Inactivo"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>

    <Toast message={toast}/>
  </div>;
}
