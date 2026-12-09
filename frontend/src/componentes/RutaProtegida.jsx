import React from "react";
import { Navigate, NavLink } from "react-router-dom";

export default function RutaProtegida({children}){
    const usuarioGuardado=sessionStorage.getItem('usuario')|| localStorage.getItem('usuario');
    if (!usuarioGuardado){
        return <Navigate to="/login" replace />;
    }
    return children;
}