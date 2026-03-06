import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';

export default function Edit({ station }) {
    const [saved, setSaved] = useState(false);

    const { data, setData, put, processing } = useForm({
        statut_de_la_station: station.statut_de_la_station || '',
        fusion_installe: station.fusion_installe || '',
        telejaugeage_installe: station.telejaugeage_installe || '',
        fidelite: station.fidelite || '',
        nombre_de_tpe_android: station.nombre_de_tpe_android || 0,
        nombre_de_tpe_veriphone: station.nombre_de_tpe_veriphone || 0,
        SNTL: station.SNTL ? true : false,
        code_sap: station.code_sap || '',
        nom_station: station.nom_station || '',
        type_station: station.type_station || '',
    });

    const handleToggle = (field, onVal, offVal) => {
        setData(field, data[field] === onVal ? offVal : onVal);
    };

    const handleNumber = (field, delta) => {
        setData(field, Math.max(0, parseInt(data[field]) + delta));
    };

    const handleSave = () => {
        put(`/stations/${station.numero}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
            },
        });
    };

    const handleDelete = () => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer la station "${station.nom_station}" ?\n\nCette action est irréversible.`)) {
            router.delete(`/stations/${station.numero}`);
        }
    };

    return (
        <div className="station-list-page">
            <Head title={`Modifier ${station.nom_station} - Winxo`} />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Modifier {station.code_sap}</span>
                    </Link>
                    <div className="navbar-actions">
                        <Link href={`/stations/${station.numero}`} className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Détails de la station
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

            {/* Dashboard Header */}
            <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">{station.code_sap} · {station.type_station}</div>
                        <h1 className="dash-hero-title">{station.nom_station}</h1>
                        <span className={`dash-status-pill ${data.statut_de_la_station === 'Opérationnelle' ? 'pill-op' : 'pill-off'}`}>
                            <span className="status-dot"></span>
                            {data.statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'}
                        </span>
                    </div>
                    <div className="dash-hero-right">
                        <div className="dash-hero-stat">
                            <span className="stat-number">{(parseInt(data.nombre_de_tpe_android) || 0) + (parseInt(data.nombre_de_tpe_veriphone) || 0)}</span>
                            <span className="stat-label">TPE installés</span>
                        </div>
                        <div className="dash-hero-stat">
                            <span className="stat-number stat-android">{data.nombre_de_tpe_android}</span>
                            <span className="stat-label">Android</span>
                        </div>
                        <div className="dash-hero-stat">
                            <span className="stat-number stat-veri">{data.nombre_de_tpe_veriphone}</span>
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

            {/* Dashboard Content */}
            <section className="dash-content">
                <div className="dash-grid">
                    {/* Status Card */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Statut de la station</h3>
                        </div>
                        <select
                            className="dash-select"
                            value={data.statut_de_la_station}
                            onChange={(e) => setData('statut_de_la_station', e.target.value)}
                        >
                            <option value="Opérationnelle">Opérationnelle</option>
                            <option value="">Inactive</option>
                        </select>
                    </div>

                    {/* Fusion Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Fusion installée</h3>
                        </div>
                        <button
                            className={`toggle-btn ${data.fusion_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('fusion_installe', 'Oui', '')}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {data.fusion_installe === 'Oui' ? 'Installée' : 'Non installée'}
                            </span>
                        </button>
                    </div>

                    {/* Telejaugeage Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Téléjaugeage</h3>
                        </div>
                        <button
                            className={`toggle-btn ${data.telejaugeage_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('telejaugeage_installe', 'Oui', '')}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {data.telejaugeage_installe === 'Oui' ? 'Installé' : 'Non installé'}
                            </span>
                        </button>
                    </div>

                    {/* Fidelite Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Programme Fidélité</h3>
                        </div>
                        <button
                            className={`toggle-btn ${data.fidelite === 'OUI' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('fidelite', 'OUI', 'NON')}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {data.fidelite === 'OUI' ? 'Activé' : 'Désactivé'}
                            </span>
                        </button>
                    </div>

                    {/* TPE Installés (computed) */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Nombre de TPE installés</h3>
                        </div>
                        <div className="number-input-group disabled-group" style={{ opacity: 0.6, cursor: 'not-allowed', backgroundColor: '#e9ecef', borderRadius: '8px' }}>
                            <input
                                className="num-input"
                                type="number"
                                value={(parseInt(data.nombre_de_tpe_android) || 0) + (parseInt(data.nombre_de_tpe_veriphone) || 0)}
                                readOnly
                                disabled
                                style={{ backgroundColor: 'transparent', cursor: 'not-allowed' }}
                            />
                        </div>
                    </div>

                    {/* TPE Android */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>TPE Android</h3>
                        </div>
                        <div className="number-input-group">
                            <button className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', -1)}>−</button>
                            <input className="num-input" type="number" value={data.nombre_de_tpe_android} readOnly />
                            <button className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', 1)}>+</button>
                        </div>
                    </div>

                    {/* TPE Veriphone */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>TPE Veriphone</h3>
                        </div>
                        <div className="number-input-group">
                            <button className="num-btn" onClick={() => handleNumber('nombre_de_tpe_veriphone', -1)}>−</button>
                            <input className="num-input" type="number" value={data.nombre_de_tpe_veriphone} readOnly />
                            <button className="num-btn" onClick={() => handleNumber('nombre_de_tpe_veriphone', 1)}>+</button>
                        </div>
                    </div>

                    {/* SNTL */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>SNTL</h3>
                        </div>
                        <button
                            className={`toggle-btn ${data.SNTL ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => setData('SNTL', !data.SNTL)}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {data.SNTL ? 'Oui' : 'Non'}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Action Row */}
                <div className="save-row">
                    <Link href={`/stations/${station.numero}`} className="back-link" style={{ padding: '0.85rem 1.6rem', borderRadius: '50px', fontSize: '0.95rem', fontWeight: 700 }}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        Retour aux détails
                    </Link>
                    <div className="save-row-right">
                        <button className="delete-btn" onClick={handleDelete} style={{ marginRight: '1rem', backgroundColor: '#fee2e2', color: '#ef4444', border: '1px solid #ef4444' }}>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                            Supprimer la station
                        </button>
                        <button
                            className="save-btn"
                            onClick={handleSave}
                            disabled={processing}
                            style={{ opacity: processing ? 0.7 : 1 }}
                        >
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20 6 9 17l-5-5" />
                            </svg>
                            {processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
                        </button>
                        {saved && (
                            <span className="saved-msg" style={{ marginLeft: '1rem' }}>
                                ✓ Modifications enregistrées avec succès dans la base de données
                            </span>
                        )}
                    </div>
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
