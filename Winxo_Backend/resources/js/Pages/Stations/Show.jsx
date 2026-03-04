import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Show({ station }) {
    const [saved, setSaved] = useState(false);

    // Use Inertia's useForm hook to manage form state and submission
    const { data, setData, put, processing } = useForm({
        statut_de_la_station: station.statut_de_la_station || '',
        fusion_installe: station.fusion_installe || '',
        telejaugeage_installe: station.telejaugeage_installe || '',
        fidelite: station.fidelite || '',
        nombre_de_tpe_installes: station.nombre_de_tpe_installes || 0,
        nombre_de_tpe_android: station.nombre_de_tpe_android || 0,
        nombre_de_tpe_veriphone: station.nombre_de_tpe_veriphone || 0,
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

    return (
        <div className="station-list-page">
            <Head title={`Station ${station.nom_station} - Winxo`} />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <div className="navbar-brand">
                        <div className="logo-petals">
                            <span className="petal petal-green"></span>
                            <span className="petal petal-yellow"></span>
                            <span className="petal petal-blue"></span>
                        </div>
                        <span className="brand-text">Winxo</span>
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Station {station.code_sap}</span>
                    </div>
                    <Link href="/stations" className="back-link">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        Toutes les stations
                    </Link>
                </div>
            </nav>

            {/* Dashboard Header */}
            <section className="dash-hero">
                <div className="dash-hero-inner">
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
                            <span className="stat-number">{data.nombre_de_tpe_installes}</span>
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

                    {/* TPE Installés */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Nombre de TPE installés</h3>
                        </div>
                        <div className="number-input-group">
                            <button className="num-btn" onClick={() => handleNumber('nombre_de_tpe_installes', -1)}>−</button>
                            <input className="num-input" type="number" value={data.nombre_de_tpe_installes} readOnly />
                            <button className="num-btn" onClick={() => handleNumber('nombre_de_tpe_installes', 1)}>+</button>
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
                </div>

                {/* Save Row */}
                <div className="save-row">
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
            </section>

            {/* Footer */}
            <footer className="site-footer">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <div className="logo-petals logo-petals-sm">
                            <span className="petal petal-green"></span>
                            <span className="petal petal-yellow"></span>
                            <span className="petal petal-blue"></span>
                        </div>
                        <span>Winxo</span>
                    </div>
                    <p>© 2026 Winxo Group — Tableau de bord TPE</p>
                </div>
            </footer>
        </div>
    );
}
