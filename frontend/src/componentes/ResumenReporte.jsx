import Reac,{useState,useEffect,useCallback} from "react";
import {useNavigate}from "react-router-dom";
import {ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Legend, CartesianGrid, YAxis, } from "recharts";
import conexion from "../api/api";

export default function ResumenReportes(){
    const navigate= useNavigate();
    const [CultivosCatalogo, setCultivoCatalogo]=useState([]);
    const [resumen,setResumen]= useState([]);
    const [totales,setTotales]= useState({
        litros_agua:0,
        gastos:0,
        produccion_kg: 0,
    });
    const [cargando,setCargando]=useState(true);
    const [errorMsg,setErrorMsg]=useState("");
    const [filtros,setFiltros]=useState({
        cultivo:"",
        estado:"",
        fecha_inicio:"",
        fecha_fin:"",
    });

    useEffect(()=> {
        const usuario=sessionStorage.getItem("Usuario");
        if(!usuario){
            navigate("/login");
            return;
        }
        conexion 
        .get("cultivos/")
        .then((res) => setCultivoCatalogo(res.data))
        .catch((err) => console.error("Error cargando catalogo de cultivos: ", err));
    }, [navigate]);

    const construirQueryParams=useCallback(() =>{
        const params=new URLSearchParams();
        if (filtros.cultivo)params.append("cultivo", filtros.cultivo);
        if (filtros.estado) params.append("estado", filtros.estado);
        if (filtros.fecha_inicio) params.append("fecha_inicial", filtros.fecha_inicio);
        if (filtros.fecha_fin) params.append("fecha_fin", filtros.fecha_fin);
        return params.toString();
    }, [filtros]);

    const cargarResumen=useCallback(async () => {
        try{
            setCargando(true);
            setErrorMsg("");
            const query = construirQueryParams();
            const url=query ? `resumen-cultivos/?${query}` : "resumen-cultivos/";
            const {data}=await conexion.get(url);
            setResumen(data.resumen || []);
            setTotales(data.totales || {litros_agua:0,gastos:0,produccion_kg:0});
            }catch (error){
                console.error("Error al obtener recumen: ",error);
                setErrorMsg("No se pudo cargar el resumen consolidado.");
            } finally{
                setCargando(false);
            }
    }, [construirQueryParams]);

    useEffect(() => {
        cargarResumen();
    }, [cargarResumen]);

    const handleFiltroChange=(e) => {
        setFiltros((prev) => ({...prev, [e.target.name]: e.target.value}));
    };
    const limpiarFiltros= () =>{
        setFiltros({cultivo:"", estado:"", fecha_inicio:"",fecha_fin:""});
    };

    const descargarPDF= ()=>{
        const baseUrl =(conexion.defaults.baseURL||"").replace(/\/+$/,"");
        const query = construirQueryParams();
        const pdfUrl = `${baseUrl}/reporte-resumen-pdf/${query ? `?${query}`: ""}`;
        window.open(pdfUrl, "_blank", "noopener,noreferrer");
    };

    const datosGrafica=resumen.map((item)=> ({
        torre: `${item.nombre_tipo} (${item.ubicacion_torre})`,
        Rego_L:item.litros_agua,
        Gastos_MXN:item.gastos,
        Cosecha_kg: item.produccion_kg,
    }));
    return(
        <div className="container my-5">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h2 className="fw-bold text-succes mb-1">📊Resumen Integral y Reporte</h2>
                    <p className="text-muted mb-0">
                        Riego acumulado, gastos operativos y produccion cosecha por torre
                    </p>
                </div>
                <button className="btn btn-succes fw-bold" onChange={descargarPDF}>
                🔳Descargar Reporte PDF
                </button>
            </div>
            {errorMsg && (
                <div className="alert alert-danger" role="alert">
                    {errorMsg}
                </div>
            )}
            <div className="card shadow_sm border-0 rounded-3 p-3 mb-4">
                <div className="row g-3 align-items-end">
                    <div className="col-md-3">
                        <label className="form-label fw-semivold small">Cultivo/Torre</label>
                        <select className="from-select from-select-sm" name="cultivo"value={filtros.cultivo} onChange={handleFiltroChange}>
                            <option value="">Todos</option>
                            {CultivosCatalogo.map((c)=> (
                                <option key={c.id_cultivos} value={c.id_cultivos}>
                                    {c.nombre_tipo} ({c.ubicacion_torre})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semivold small">Estado</label>
                        <select className="from-select from-select-sm" name="estado"value={filtros.estado} onChange={handleFiltroChange}>
                            <option value="">Todos</option>
                            <option value="Activo">Activo</option>
                            <option value="En crecimiento">En Crecimiento</option>
                            <option value="Listo para cosechar">Listo para cosechar</option>
                            <option value="Cosechado">Cosechado</option>
                            <option value="Cancelado">Cancelado</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semivold small">Desde</label>
                        <input type="date" className="form-control form-control-sm" name="fecha_inicio" value={filtros.fecha_inicio} onChange={handleFiltroChange}/>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semivold small">Hasta</label>
                        <input type="date" className="form-control form-control-sm" name="fecha_fin" value={filtros.fecha_fin} onChange={handleFiltroChange}/>
                    </div>
                    <div className="col-md-3 d-flex gap-2">
                        <button type="button" className="btn btn-outline-secondary btn-sm w-100" onClick={limpiarFiltros}>
                            limpiar Filtros
                        </button>
                    </div>
                </div>
            </div>
            <div className="row g-3 mb-4">
                <dib className="col-md-4">
                    <div className="card border-0 shadow-sm bg-primary bg-opacity-10 rounded-3 p-3 text-center">
                        <span className="text-prymary fw-semibold small text-uppercase">Reiego Total</span>
                        <h3 className="fw-bold text-prymary my-1">
                            {Number (totales.litros_agua). toFixed(2)}L
                        </h3>
                    </div>
                </dib>
                <dib className="col-md-4">
                    <div className="card border-0 shadow-sm bg-danger bg-opacity-10 rounded-3 p-3 text-center">
                        <span className="text-danger fw-semibold small text-uppercase">Gastos Total</span>
                        <h3 className="fw-bold text-danger my-1">
                            ${Number (totales.gastos). toFixed(2)}
                        </h3>
                    </div>
                </dib>
                <dib className="col-md-4">
                    <div className="card border-0 shadow-sm bg-success bg-opacity-10 rounded-3 p-3 text-center">
                        <span className="text-success fw-semibold small text-uppercase">Producto Total</span>
                        <h3 className="fw-bold text-success my-1">
                            {Number (totales.produccion_kg). toFixed(2)}kg
                        </h3>
                    </div>
                </dib>
            </div>
            <div className="card shadow-sm border-0 ronded-3 p-4 mb-4">
                <h5 className="fw-bold mb-3">📈Comparativa por Torre/Cultivos</h5>
                {cargando ? (
                    <div className="text-center py-4">
                        <div className="spinner-border text-success" role="status" />
                    </div>
                ): datosGrafica.length===0?(
                    <p className="text-muted text-center my-4">Sin datos para los filtros seleccionados.</p>
                ): (
                    <div style={{width: "100%", height:320}}>
                        <ResponsiveContainer>
                            <BarChart data={datosGrafica}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis datakey="torre" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar datakey="Riego_L" name="Riego (L) " fill="#0d6efd"/>
                                <Bar datakey="Gastos_MXN" name="Gastos($) " fill="#dc3545"/>
                                <Bar datakey="Cosecha_Kg" name="Cosechas(Kg) " fill="#198754"/>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
            <div className="card shadow-sm border-0 ronded-3 p-4">
                <h5 className="fw-bold , b-3">🗒️Detalles por Cultivo</h5>
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-ligt">
                            <tr>
                                <th>Cultivo / Torre</th>
                                <th>Estado</th>
                                <th className="text-end">Riego (L)</th>
                                <th className="text-end">Gastos ($)</th>
                                <th className="text-end">Produccion (kg)</th>
                                <th className="text-end">Costo / kg</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resumen.map((row) => (
                                <tr key={row.id_cultivos}>
                                    <td className="fw-semibold">
                                        {row.nombre_tipo} ({row.ubicacion_torre})
                                    </td>
                                    <td>
                                        <span className="badge dg-secondary">{row.estado}</span>
                                    </td>
                                    <td className="text-end">{Number(row.litros_agua).toFixed(2)} L</td>
                                    <td className="text-end text-danger fw-semibold">${Number(row.gastos).toFixed(2)}</td>
                                    <td className="text-end text-success fw-semibold">{Number(row.preoduccion_kg).toFixed(2)} Kg</td>
                                    <td className="text-end">
                                        {row.costo_por_kg !== null ? `$${Number(row.costo_por_kg).toFixed(2)}`
                                        : "---"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}