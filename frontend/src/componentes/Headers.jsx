import React from "react";
import {Link, useNavigate,useLocation} from "react-router-dom";

export default function Headers(){
    const navigate=useNavigate();
    const location= useLocation();
    const usuarioGuardado=sessionStorage.getItem('usuario');
    const usuario=usuarioGuardado? JSON.parse(usuarioGuardado):null;
    const handleLogout=()=>{
        sessionStorage.removeItem('usuario');
        navigate('/login');
    };
    return(
        <nav className="navbar navbar-expand-lg navbar bg-whitle shadow-sm stick-sm stick-top"> 
            <div className="container">
                <Link className="narvbar-brand d-flex align-items-center gap-3" to="/">
                <img src="logo.png" alt="CECyTEM logo" height="45"/>
                <div>
                    <div className="fw-bold text-primary lh-1 fs-6">CECyTEM plantel jocotitlán</div>
                    <small className="text-success fw-semibold">Cultivo Verticales Santiago Casandejé</small>
                </div>
                </Link>
                <div className="d-flex align-items-center gap-2">
                    {usuario?(
                        <>
                        <span className="me-2 text secondary fw-smibold small">
                        👤hola, {usuario.username}
                    </span>
                    <Link to="/panel" className={`btn btn-sm fw-semibold ${location.pathname === '/panel' ? 'btn-success' : 'btn-outline-success'}`}> 🪴 Cultivos</Link>
                    <Link to="/riego" className={`btn btn-sm fw-semibold ${location.pathname === '/riego' ? 'btn-primary' : 'btn-outline-primary'}`}>💧Riego</Link>
                    <Link to="/gastos" className={`btn btn-sm fw-semibold ${location.pathname === '/gastos' ? 'btn-primary' : 'btn-outline-success'}`}>💸gastos</Link>
                    <Link to="/cosecha" className={`btn btn-sm fw-semibold ${location.pathname === '/cosecha' ? 'btn-success' : 'btn-outline-success'}`}>🌽Cosechas</Link>
                    <Link to="/reporte" className={`btn btn-sm fw-semibold ${location.pathname === '/reporte' ? 'btn-success' : 'btn-outline-success'}`}>Reporte</Link>
                    

                    <button onClick={handleLogout}className="btn btn-outline-danger fw-semibold btn-sm">
                        Cerrar Sesión 
                    </button>
                    </>
                    ): (
                        <>
                         <Link to="/login" className="btn btn-outline-primary fw-semibold">Iniciar Seción</Link>
                         <Link to="/registro"className="btn btn-success fw-semibold">Registrate</Link>
                        </>
                    )}
           
            </div>
            </div>
        </nav>
    )
}