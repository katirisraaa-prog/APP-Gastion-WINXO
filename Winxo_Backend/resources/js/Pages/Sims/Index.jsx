import { Head, Link, router } from '@inertiajs/react';

export default function Index({ sims }) {
    const handleDelete = (sim) => {
        if (confirm('Voulez-vous vraiment supprimer cette SIM ?')) {
            router.delete(`/sims/${sim.num_appel}`);
        }
    };

    return (
        <div className="station-list-page">
            <Head title="SIMs - Winxo" />

            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Gestion des SIMs</span>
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

            <header className="hero-section" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="hero-content">
                        <h1 className="hero-title">
                            Liste des cartes SIM
                        </h1>
                        <Link href="/sims/create" className="add-station-btn" style={{ marginTop: '1rem' }}>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                            Ajouter une SIM
                        </Link>
                    </div>
                </div>
                <div className="hero-wave">
                    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
                        <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />
                    </svg>
                </div>
            </header>

            <section className="grid-section">
                <div className="stations-table-wrap" style={{ position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', bottom: '10px', right: '20px', width: '120px', height: '120px', backgroundImage: 'url(/images/winxo-logo.png)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', opacity: 0.08, pointerEvents: 'none', zIndex: 2 }} />
                    <table className="stations-table">
                        <thead>
                            <tr>
                                <th>Station</th>
                                <th>N° Appel</th>
                                <th>N° Serie SIM</th>
                                <th>Opérateur</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sims.data.length > 0 ? (
                                sims.data.map((sim) => (
                                    <tr key={sim.num_appel}>
                                        <td className="table-station-name">
                                            {sim.station ? `${sim.station.code_sap} - ${sim.station.nom_station}` : 'Inconnue'}
                                        </td>
                                        <td style={{ whiteSpace: 'nowrap' }}>+212 {sim.num_appel}</td>
                                        <td>{sim.sim_serie}</td>
                                        <td>
                                            <span className={`table-badge ${sim.operator === 'IAM' ? 'table-badge-blue' : sim.operator === 'ORANGE' ? 'table-badge-yellow' : 'table-badge-green'}`}>
                                                {sim.operator}
                                            </span>
                                        </td>
                                        <td>
                                            <Link href={`/sims/${sim.num_appel}/edit`} className="modify-btn">Modifier</Link>
                                            <button onClick={() => handleDelete(sim)} className="delete-btn" style={{marginLeft : '1rem'}}>Supprimer</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-gray-500">Aucune carte SIM trouvée.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Gestion des SIMs</p>
                </div>
            </footer>
        </div>
    );
}
