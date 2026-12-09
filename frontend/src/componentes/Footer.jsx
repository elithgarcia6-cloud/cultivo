import React from "react";

export default function Footer() {
    return (
        <footer className="bg-dark text-light pt-5 pb-3 mt-auto">
            <div className="container">
                <div className="row g-4 pb-4 border-bottom border-secondary">
                    <div className="col-md-4">
                        <h5 className="text-white">CECyTEM Jocotitlán</h5>
                        <p className="small text-secondary mb-0">
                            Técnico en Programación <br />
                            Desarrollado para la comunidad de Santiago Casandejé.
                        </p>
                    </div>
                    <div className="col-md-4">
                        <h5 className="text-white">Redes Sociales</h5>
                        <div className="d-flex gap-2 mt-2">
                            <a href="https://facebook.com" target="_blank" className="btn btn-outline-light btn-sm rounded-circle" rel="noreferrer">FB</a>
                            <a href="https://instagram.com" target="_blank" className="btn btn-outline-light btn-sm rounded-circle" rel="noreferrer">IG</a>
                            <a href="https://tiktok.com" target="_blank" className="btn btn-outline-light btn-sm rounded-circle" rel="noreferrer">TK</a>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <h5 className="text-white">Ubicación</h5>
                        <p className="small text-secondary mb-0">
                            Jocotitlán, Estado de México<br />
                        </p>
                        <div className="ratio ratio-16x9 rounded overflow-hidden shadow-sm">
                            <iframe
                                title="Ubicación CECyTEM Plantel Jocotitlán"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7509.092318865198!2d-99.95579892663685!3d19.774427688079207!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d2f683902286e1%3A0x78d6812b83bdc8fa!2sCecytem%20Plantel%20Jocotitlan!5e0!3m2!1ses!2smx!4v1790186434417!5m2!1ses!2smx"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            ></iframe>
                        </div>
                    </div>
                </div>
                <div className="text-center pt-3 small text-secondary">
                    © {new Date().getFullYear()} CECyTEM Plantel Jocotitlán. Todos los derechos reservados.
                </div>
            </div>
        </footer>
    );
}