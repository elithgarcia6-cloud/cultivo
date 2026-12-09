import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import conexion from "../api/api";

export default function GastosCultivo() {
    const navigate = useNavigate();
    const [cultivos, setCultivos] = useState([]);
    const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
    const [gastos, setGastos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [filtroCultivo, setFiltroCultivo]= useState('');

    useEffect(() => {
        const usuarioGuardado = sessionStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login')
            return;
        }
        obtenerDatos();
    }, [navigate]);

    const obtenerDatos = async () => {
        try {
            setCargando(true);
            const [resGastos, resCultivos] = await Promise.all([
                conexion.get('gastos/'),
                conexion.get('cultivos/')
            ]);
            setGastos(resGastos.data);
            setCultivos(resCultivos.data);
        } catch (error) {
            console.error('Error al cargar la informacion de gastos:', error);
            setMensaje({ tipo: 'danger', texto: 'No se pudo cargar la informacion de gastos.' });
        } finally {
            setCargando(false);
        }
    };
    const [formData, setFormData] = useState({
        cultivo: "",
        fecha_gasto: "",
        categoria: "",
        monto: "",
        observaciones: ""
    });
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje({tipo:'', texto:''});
        const cultivoSeleccionado = cultivos.find(c => String(c.id_cultivos) === String(formData.cultivo));
        if(cultivoSeleccionado && cultivoSeleccionado.fecha_siembra){
            const fechaGasto = formData.fecha_gasto.split('T')[0];
            if(fechaGasto < cultivoSeleccionado.fecha_siembra){
                setMensaje({
                    tipo:'danger',
                    texto: `Error de logica: No se puede registrar un gasto con fecha anterior a la siembra del cultivo (${cultivoSeleccionado.fecha_siembra}).`
                });
                window.scroll({top: 0, behavior: 'smooth'});
                return;
            }
        }
        try{
            const datosParaEnviar = {
                cultivo : formData.cultivo,
                fecha_gasto: formData.fecha_gasto,
                categoria : formData.categoria,
                monto : formData.monto,
                observaciones : formData.observaciones || 'Sin observaciones'

            };
            await conexion.post('gastos/', datosParaEnviar);
            setMensaje({ tipo:'success', texto:'¡Gasto registrado exitosamente!'});
            window.scrollTo({top: 0, behavior: 'smooth'});
            setFormData({
                cultivo: '',
                fecha_gasto: '',
                categoria: '',
                monto: '',
                observaciones: '',
            });
            obtenerDatos(); 
        }catch (error){
            console.error('Detalles del error: ', error.response?.data);
            const errorData = error.response?.data;
            let detalle = 'Revisa los campos del Formulario';
            if(errorData){
                detalle = Object.entries(errorData)
                    .map(([campo, msgs]) => `${campo} : ${Array.isArray(msgs) ? msgs.join(', '): msgs}`)
                    .join(' | ');
            }
            setMensaje({tipo:'danger', texto: 'Error al registrar el gasto. Contacte a soporte tecnico'});
            window.scrollTo({top: 0, behavior: 'smooth'});
        }

    };
    const eliminarGasto = async (id) =>{
        if(window.confirm('¿Deseas eliminar este registro?')){
            try {
                await conexion.delete(`gastos/${id}/`);
                setMensaje({tipo:'info', texto:'Registro de gasto eliminado exitosamente'});
                obtenerDatos();
            }catch (error){
                console.error('Erro al eliminar:',error);
                setMensaje({tipo: 'danger', texto:'no se pudo elimar el registro'});
                window.scrollTo({top: 0, behavior: 'smooth'});
            }
        }
    };
    const cultivoDisponibles = cultivos.filter(
        c => c.estado === 'En Crecimiento' || c.estado === 'Listo para Cosecha'
    );
    const gastosFiltrados = filtroCultivo ? gastos.filter((g) =>{
        const idDelGasto = g.cultivo;
        return String(idDelGasto) === String(filtroCultivo);
    }) : gastos;

    const cultivoActual = cultivos.find(c => String(c.id_cultivos) === String(formData.cultivo));
    const fechaMinima = cultivoActual ? cultivoActual.fecha_siembra : "";
    const totalGastosMonto = gastosFiltrados.reduce((acc,g) => acc+ parseFloat(g.monto || 0), 0);
    const totalRegistros = gastosFiltrados.length;
    const promedioGasto = totalRegistros >0 ? (totalGastosMonto/ totalRegistros).toFixed(2) : 0;
    return (
        <div className="container my-5">
            <div className="d-flex justify-content-between aling-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-success mb-1">💰Control de Gastos</h2>
                    <p className="text-muted mb-0"> Gestión de insumos, nutrientes, mantenimiento y costos operativos.</p>
                </div>
            </div>
            {mensaje.texto && (
                <div className={`alert alert-${mensaje.tipo} alert-dismissible fade show`} role="alert">
                    {mensaje.texto}
                    <button type="button" className="btn-close" onClick={() => setMensaje({ tipo: '', texto: '' })}></button>
                </div>
            )}
            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card shadow-sm border-0 rounded-3 sticky-top" style={{ top: '90px' }}>
                        <div className="card-body p-4">
                            <h4 className="fw-bold text-dark mb-3">➕ Registrar Cosecha</h4>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Cultivo / Torre</label>
                                    <select className="form-select" name="cultivo" value={formData.cultivo} onChange={handleChange} required>
                                        <option value="" disabled hidden>-- Selecciona un cultivo --</option>
                                        {cultivoDisponibles.map((c) => (
                                            <option key={c.id_cultivos} value={c.id_cultivos}>
                                                {c.nombre_tipo} - {c.ubicacion_torre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Fecha de Gasto</label>
                                    <input type="date" className="form-control" name="fecha_gasto" value={formData.fecha_gasto} onChange={handleChange} min={fechaMinima ? `${fechaMinima}` : undefined} required />
                                    {fechaMinima && (
                                        <small className="text-muted">No se permite riegos anterior a la siembra ({fechaMinima}).</small>
                                    )}
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Categoria de Gastos (Kg)</label>
                                    <select className="form-select" name="categoria" value={formData.categoria} onChange={handleChange} required>
                                        <option value="">-- Selecciona una categoria --</option>
                                        <option value="Nutrientes y Soluciones">Nutrientes y Soluciones</option>
                                        <option value="Semillas / Plántulas">Semillas / Plantulas</option>
                                        <option value="Mantenimiento y Reparaciones">Mantenimiento y Reparaciones</option>
                                        <option value="Energía y Agua">Energía y Agua</option>
                                        <option value="Otros">Otros</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Monto ($)</label>
                                    <input type="number" step="0.01" className="form-control" name="monto" value={formData.monto} onChange={handleChange} placeholder="Ej.150.50" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fe-semibold">Observaciones</label>
                                    <textarea className="form-control" name="observaciones" rows="3" value={formData.observaciones} onChange={handleChange} placeholder="Comentarios sobre el ciclo..."></textarea>
                                </div>
                                <div className="d-grid">
                                    <button type="submin" className="btn btn-success fw-bold">
                                        Guardar Gasto
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <div className="col-lg-8">
                    <div className="row g-3 md-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-primary bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-primary fw-semibold small text-uppercase">Inversión Total</span>
                                <h3 className="fw-bold text-primary my-1">${totalGastosMonto.toFixed(2)}</h3>
                                <small className="text-muted">Gastos acumulados</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-success bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-success fw-semibold small text-uppercase">Registros</span>
                                <h3 className="fw-bold text-success my-1">{totalRegistros}</h3>
                                <small className="text-muted">Transacciones</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-info bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-info fw-semibold small text-uppercase">Gasto Promedio</span>
                                <h3 className="fw-bold text-info my-1">${promedioGasto}</h3>
                                <small className="text-muted">Por transacción</small>
                            </div>
                        </div>
                    </div>
                    <div className="card shadow-sm border-0 rounded-3 p-4">
                        <h4 className="fw-bold text-dark mb-4">📋 Historial de Gastos</h4>
                        <div className="d-flex align-items-center gap-2">
                            <label className="form-label fw-semibold text-muted mb-0 small text-nowrap">🔍Filtrar:</label>
                            <select className="form-select form-select-sm" value={filtroCultivo} onChange={(e) => setFiltroCultivo(e.target.value)}>
                                {cultivos.map((c) => (
                                    <option key={c.id_cultivos} value={c.id_cultivos}>
                                        {c.nombre_tipo} ({c.ubicacion_torre})
                                    </option>
                                ))}
                            </select>
                        </div>
                        {cargando ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-success" role="status">
                                    <span className="visually-hidden">Cargando...</span>
                                </div>
                            </div>
                        ) : gastosFiltrados.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                <span className="fs-1">💸</span>
                                <p className="mt-2 mb-0">
                                    {filtroCultivo ? 'No hay gastos registrados para el cultivo seleccionado.'
                                    : 'No hay registros de gastos en el sistemas.'}
                                </p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Fecha</th>
                                            <th>Cultivo / Torre</th>
                                            <th>Categoria</th>
                                            <th>Monto</th>
                                            <th>Observaciones</th>
                                            <th className="text-end">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {gastosFiltrados.map((g) => {
                                            const idBuscado = g.cultivo;
                                            const cultivoEncontrado = cultivos.find(cultivo => String(cultivo.id_cultivos) === String(idBuscado));
                                            const idRegistro = g.id_gasto;
                                            return (
                                                <tr key={idRegistro}>
                                                    <td className="small">{g.fecha_gasto}</td>
                                                    <td>
                                                        <span className="fw-semibold text-success">
                                                            {cultivoEncontrado
                                                                ? `${cultivoEncontrado.nombre_tipo} (${cultivoEncontrado.ubicacion_torre})`
                                                                : `Torre #${idBuscado || 'Desconocido'}`}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-secondary">{g.categoria}</span>
                                                    </td>
                                                    <td className="fw-bold text-danger">${Number(g.monto).toFixed(2)}</td>
                                                    <td className="small text-muted">{g.observaciones || '-'}</td>
                                                    <td className=" text-end">
                                                        <button className="btn btn-outline-danger btn-sm" onClick={() => eliminarGasto(idRegistro)} title="Eliminar registro">🗑️</button>
                                                    </td>
                                                </tr>
                                            );

                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}