import {BrowserRouter,Navigate,Outlet,Route,Routes,useLocation} from "react-router-dom";
import {AdminAuthProvider,useAdminAuth} from "./AuthContext";
import {AdminContentProvider} from "./AdminContentContext";
import {AdminLayout} from "./AdminLayout";
import {AuthorizationsPage} from "./pages/AuthorizationsPage";
import {FormsPage} from "./pages/FormsPage";
import {HistoryPage} from "./pages/HistoryPage";
import {LoginPage} from "./pages/LoginPage";
import {MediaPage} from "./pages/MediaPage";
import {PreviewPage} from "./pages/PreviewPage";
import {ProjectActivityPage} from "./pages/ProjectActivityPage";
import {SectionEditorPage} from "./pages/SectionEditorPage";
import {SettingsPage} from "./pages/SettingsPage";
import {UsersPage} from "./pages/UsersPage";
import "./admin.css";
import "./admin-mobile.css";

function ProtectedRoute(){
  const {session,loading}=useAdminAuth();
  const location=useLocation();
  if(loading)return <div className="admin-boot">Comprobando sesión…</div>;
  if(!session)return <Navigate to="/portal/login" replace state={{from:location.pathname}}/>;
  return <AdminContentProvider><Outlet/></AdminContentProvider>;
}

// Mantiene funcionando los enlaces y favoritos antiguos de /admin.
function LegacyAdminRedirect(){
  const location=useLocation();
  const rest=location.pathname.replace(/^\/admin/,"");
  return <Navigate to={`/portal${rest}${location.search}`} replace/>;
}

export default function AdminApp(){
  return <BrowserRouter><AdminAuthProvider><Routes>
    <Route path="/admin/*" element={<LegacyAdminRedirect/>}/>
    <Route path="/portal/preview" element={<PreviewPage/>}/>
    <Route path="/portal/login" element={<LoginPage/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route path="/portal" element={<AdminLayout/>}>
        <Route index element={<ProjectActivityPage/>}/>
        <Route path="editar/:section" element={<SectionEditorPage/>}/>
        <Route path="operaciones" element={<Navigate to="/portal" replace/>}/>
        <Route path="tablero" element={<Navigate to="/portal" replace/>}/>
        <Route path="empleados" element={<UsersPage/>}/>
        <Route path="formularios" element={<FormsPage/>}/>
        <Route path="medios" element={<MediaPage/>}/>
        <Route path="historial" element={<HistoryPage/>}/>
        <Route path="autorizaciones" element={<AuthorizationsPage/>}/>
        <Route path="ajustes" element={<SettingsPage/>}/>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/portal" replace/>}/>
  </Routes></AdminAuthProvider></BrowserRouter>;
}
