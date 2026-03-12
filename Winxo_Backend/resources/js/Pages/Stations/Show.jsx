import React from 'react';
import { Head, Link, router } from '@inertiajs/react';

export default function Show({ station }) {
    const tpeTotal = (parseInt(station.nombre_de_tpe_android) || 0) + (parseInt(station.nombre_de_tpe_veriphone) || 0);

    const handleDelete = () => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer la station "${station.nom_station}" ?\n\nCette action est irréversible.`)) {
            router.delete(`/stations/${station.numero}`);
        }
    };

    return (
        <div className="station-list-page">
            <Head title={`Station ${station.nom_station} - Winxo`} />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Station {station.code_sap}</span>
                    </Link>
                    <div className="navbar-actions">
                        <Link href="/stations" className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Toutes les stations
                        </Link>
                        <button className="logout-btn" onClick={() => router.post('/logout')}>
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            Déconnexion
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Header */}
            <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">{station.code_sap} · {station.type_station}</div>
                        <h1 className="dash-hero-title">{station.nom_station}</h1>
                        <span className={`dash-status-pill ${station.statut_de_la_station === 'Opérationnelle' ? 'pill-op' : 'pill-off'}`}>
                            <span className="status-dot"></span>
                            {station.statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'}
                        </span>
                    </div>
                    <div className="dash-hero-right">
                        <div className="dash-hero-stat">
                            <span className="stat-number">{tpeTotal}</span>
                            <span className="stat-label">TPE installés</span>
                        </div>
                        <div className="dash-hero-stat">
                            <span className="stat-number stat-android">{station.nombre_de_tpe_android || 0}</span>
                            <span className="stat-label">Android</span>
                        </div>
                        <div className="dash-hero-stat">
                            <span className="stat-number stat-veri">{station.nombre_de_tpe_veriphone || 0}</span>
                            <span className="stat-label">Veriphone</span>
                        </div>
                    </div>
                </div>
                <div className="hero-wave">
                    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
                        <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />
                    </svg>
                </div>
            </section>

            {/* Details Content */}
            <section className="dash-content">
                <div className="detail-grid">
                    <div className="detail-card">
                        <span className="detail-card-label">Code SAP</span>
                        <span className="detail-card-value detail-card-value-blue">{station.code_sap}</span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Nom de la station</span>
                        <span className="detail-card-value">{station.nom_station}</span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Type de station</span>
                        <span className="detail-card-value">{station.type_station || '—'}</span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Statut</span>
                        <span className={`detail-card-value ${station.statut_de_la_station === 'Opérationnelle' ? 'detail-card-value-green' : ''}`}>
                            {station.statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'}
                        </span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Fusion installée</span>
                        <span className={`detail-card-value ${station.fusion_installe === 'Oui' ? 'detail-card-value-green' : ''}`}>
                            {station.fusion_installe === 'Oui' ? 'Oui ✓' : 'Non ✗'}
                        </span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Téléjaugeage installé</span>
                        <span className={`detail-card-value ${station.telejaugeage_installe === 'Oui' ? 'detail-card-value-green' : ''}`}>
                            {station.telejaugeage_installe === 'Oui' ? 'Oui ✓' : 'Non ✗'}
                        </span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Programme Fidélité</span>
                        <span className={`detail-card-value ${station.fidelite === 'OUI' ? 'detail-card-value-green' : ''}`}>
                            {station.fidelite === 'OUI' ? 'Activé ✓' : 'Désactivé ✗'}
                        </span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">TPE installés (Total)</span>
                        <span className="detail-card-value">{tpeTotal}</span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">TPE Android</span>
                        <span className="detail-card-value detail-card-value-green">{station.nombre_de_tpe_android || 0}</span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">TPE Veriphone</span>
                        <span className="detail-card-value detail-card-value-yellow">{station.nombre_de_tpe_veriphone || 0}</span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">SNTL</span>
                        <span className={`detail-card-value ${station.SNTL ? 'detail-card-value-green' : ''}`}>
                            {station.SNTL ? 'Oui ✓' : 'Non ✗'}
                        </span>
                    </div>
                    <div className="detail-card">
                        <span className="detail-card-label">Onduleur</span>
                        <span className={`detail-card-value ${station.onduleurs && station.onduleurs.length > 0 ? 'detail-card-value-green' : ''}`}>
                            {station.onduleurs && station.onduleurs.length > 0 ? 'Oui ✓' : 'Non ✗'}
                        </span>
                    </div>
                </div>

                {station.onduleurs && station.onduleurs.length > 0 ? (
                    <div className="collection-section">
                        <h3 className="section-title">Onduleurs</h3>
                        <div className="detail-grid">
                            {station.onduleurs.map((onduleur, index) => (
                                <div key={onduleur.id_onduleur} className="detail-card">
                                    <span className="detail-card-label">Onduleur N° Série {station.onduleurs.length > 1 ? `(${index + 1})` : ''}</span>
                                    <span className="detail-card-value detail-card-value-blue">{onduleur.num_serie}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                {station.sims && station.sims.length > 0 ? (
                    <div className="collection-section">
                        <h3 className="section-title">Cartes SIM</h3>
                        <div className="detail-grid">
                            {station.sims.map((sim, index) => (
                                <React.Fragment key={sim.num_appel}>
                                    <div className="detail-card">
                                        <span className="detail-card-label">SIM N° Appel {station.sims.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value">{sim.num_appel}</span>
                                    </div>
                                    <div className="detail-card">
                                        <span className="detail-card-label">SIM Opérateur {station.sims.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value detail-card-value-blue">{sim.operator}</span>
                                    </div>
                                    <div className="detail-card">
                                        <span className="detail-card-label">SIM N° Série {station.sims.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value detail-card-value-green">{sim.sim_serie}</span>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ) : null}

                {station.tpes && station.tpes.length > 0 ? (
                    <div className="collection-section">
                        <h3 className="section-title">TPE</h3>
                        <div className="detail-grid">
                            {station.tpes.map((tpe, index) => (
                                <React.Fragment key={tpe.ID}>
                                    <div className="detail-card">
                                        <span className="detail-card-label">TPE Type {station.tpes.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value detail-card-value-blue">{tpe.type_TPE}</span>
                                    </div>
                                    <div className="detail-card">
                                        <span className="detail-card-label">TPE N° Série {station.tpes.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value detail-card-value-green">{tpe.num_serie}</span>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ) : null}

                {station.fusions && station.fusions.length > 0 ? (
                    <div className="collection-section">
                        <h3 className="section-title">Fusions</h3>
                        <div className="detail-grid">
                            {station.fusions.map((fusion, index) => (
                                <React.Fragment key={fusion.ID_fusion}>
                                    <div className="detail-card">
                                        <span className="detail-card-label">Fusion Version {station.fusions.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value detail-card-value-blue">{fusion.version}</span>
                                    </div>
                                    <div className="detail-card">
                                        <span className="detail-card-label">Fusion N° Série {station.fusions.length > 1 ? `(${index + 1})` : ''}</span>
                                        <span className="detail-card-value detail-card-value-green">{fusion.num_serie_fusion}</span>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ) : null}

                {/* Action Row */}
                <div className="save-row">
                    {/* <button className="delete-btn" onClick={handleDelete}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                        Supprimer la station
                    </button> */}
                    <Link href={`/stations/${station.numero}/edit`} className="modify-btn">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Modifier
                    </Link>
                    <a href={`/stations/${station.numero}/export-word`} className="save-btn" style={{ textDecoration: 'none' }}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                            <polyline points="10 9 9 9 8 9" />
                        </svg>
                        Export (.docx)
                    </a>
                </div>
            </section>

            {/* Footer */}
            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo</p>
                </div>
            </footer>
        </div>
    );
}
