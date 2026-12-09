import axios from "axios";
const conexion = axios.create({baseURL: "http://localhost:8000/api/",});
export default conexion