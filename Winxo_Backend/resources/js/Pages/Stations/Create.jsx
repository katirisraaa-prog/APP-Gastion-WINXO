import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';

export default function Create() {
    const [saved, setSaved] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        code_sap: '',
        nom_station: '',
        type_station: '',
        statut_de_la_station: 'Opérationnelle',
        fusion_installe: '',
        telejaugeage_installe: '',
        fidelite: 'NON',
        nombre_de_tpe_installes: 0,
        nombre_de_tpe_android: 0,
        nombre_de_tpe_veriphone: 0,
    });

    const handleToggle = (field, onVal, offVal) => {
        setData(field, data[field] === onVal ? offVal : onVal);
    };

    const handleNumber = (field, delta) => {
        setData(field, Math.max(0, parseInt(data[field]) + delta));
    };

    const handleSubmit = () => {
        post('/stations', {
            preserveScroll: true,
            onSuccess: () => {
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
            },
        });
    };

    return (
        <div className="station-list-page">
            <Head title="Nouvelle Station - Winxo" />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Nouvelle Station</span>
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

            {/* Hero Section */}
            <section className="dash-hero">
                <div className="dash-hero-inner">
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">Création d'une nouvelle station</div>
                        <h1 className="dash-hero-title">Ajouter une Station</h1>
                        <span className="dash-status-pill pill-op">
                            <span className="status-dot"></span>
                            Nouveau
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

            {/* Form Content */}
            <section className="dash-content">
                <div className="dash-grid">
                    {/* Code SAP */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Code SAP</h3>
                        </div>
                        <input
                            className="create-input"
                            type="text"
                            placeholder="Ex: M201"
                            value={data.code_sap}
                            onChange={(e) => setData('code_sap', e.target.value)}
                        />
                        {errors.code_sap && <span className="field-error">{errors.code_sap}</span>}
                    </div>

                    {/* Nom de la station */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Nom de la station</h3>
                        </div>
                        <input
                            className="create-input"
                            type="text"
                            placeholder="Ex: ENELP AVENIR"
                            value={data.nom_station}
                            onChange={(e) => setData('nom_station', e.target.value)}
                        />
                        {errors.nom_station && <span className="field-error">{errors.nom_station}</span>}
                    </div>

                    {/* Type de station */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Type de station</h3>
                        </div>
                        <select
                            className="dash-select"
                            value={data.type_station}
                            onChange={(e) => setData('type_station', e.target.value)}
                        >
                            <option value="ENELP">ENELP</option>
                            <option value="Resaux">Resaux</option>
                        </select>
                        {errors.type_station && <span className="field-error">{errors.type_station}</span>}
                    </div>

                    {/* Statut de la station */}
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

                {/* Submit Row */}
                <div className="save-row">
                    <button
                        className="save-btn"
                        onClick={handleSubmit}
                        disabled={processing}
                        style={{ opacity: processing ? 0.7 : 1 }}
                    >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        {processing ? 'Création en cours...' : 'Créer la station'}
                    </button>
                    {saved && (
                        <span className="saved-msg" style={{ marginLeft: '1rem' }}>
                            ✓ Station créée avec succès
                        </span>
                    )}
                    {Object.keys(errors).length > 0 && (
                        <span className="field-error" style={{ marginLeft: '1rem' }}>
                            Veuillez corriger les erreurs ci-dessus
                        </span>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord TPE</p>
                </div>
            </footer>
        </div>
    );
}
