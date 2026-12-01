import {useState,type FormEvent} from "react";
import {Navigate,useLocation,useNavigate} from "react-router-dom";
import {useAdminAuth} from "../AuthContext";
import {AdminIcon} from "../components/AdminIcon";

export function LoginPage(){
  const {session,login}=useAdminAuth();
  const navigate=useNavigate();
  const location=useLocation();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  if(session)return <Navigate to="/admin" replace/>;
  const submit=async(event:FormEvent)=>{
    event.preventDefault();
    setError("");
    setLoading(true);
    try{
      await login(email,password);
      navigate((location.state as {from?:string}|null)?.from||"/admin",{replace:true});
    }catch(cause){
      setError(cause instanceof Error?cause.message:"No se pudo iniciar sesión.");
    }finally{
      setLoading(false);
    }
  };
  return <main className="admin-login">
    <div className="admin-login__grid" aria-hidden="true"/>
    <div className="admin-login__content">
      <a className="admin-login__brand" href="/" aria-label="Volver al sitio de XONETR"><img src="/assets/xonetr-logo.png" width="58" height="58" alt=""/><span>XONETR INC</span></a>
      <form className="admin-login__card" onSubmit={submit}>
        <div className="admin-login__meta" aria-hidden="true"><span>Panel de contenido</span><span>XONETR INC</span></div>
        <p className="admin-kicker">ADMINISTRACIÓN</p>
        <h1>Acceso al panel</h1>
        <p className="admin-login__intro">Gestiona el contenido y prepara cambios antes de publicarlos.</p>
        <div className="admin-field"><div className="admin-field__heading"><label htmlFor="admin-email">Correo</label></div><input id="admin-email" type="email" value={email} autoComplete="username" required onChange={event=>setEmail(event.target.value)}/></div>
        <div className="admin-field"><div className="admin-field__heading"><label htmlFor="admin-password">Contraseña</label></div><input id="admin-password" type="password" value={password} autoComplete="current-password" required onChange={event=>setPassword(event.target.value)}/></div>
        {error&&<p className="admin-login__error" role="alert">{error}</p>}
        <button className="admin-button admin-button--primary admin-login__submit" type="submit" disabled={loading}>{loading?<><i className="admin-spinner" aria-hidden="true"/>Ingresando…</>:"Ingresar"}</button>
        <a className="admin-login__back" href="/"><AdminIcon name="arrow-left" className="admin-symbol"/>Volver al sitio</a>
      </form>
      <p className="admin-login__warning">Esta autenticación es una simulación de interfaz y no protege el contenido.</p>
    </div>
  </main>;
}
