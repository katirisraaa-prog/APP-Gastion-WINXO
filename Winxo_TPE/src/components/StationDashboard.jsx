import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { updateStation } from '../features/stationsSlice';

export default function StationDashboard() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const station = useSelector((state) =>
        state.stations.stations.find((s) => s.id === Number(id))
    );

    const [saved, setSaved] = useState(false);
    const [form, setForm] = useState(station ? {
        statutStation: station.statutStation,
        fusionInstallee: station.fusionInstallee,
        telejaugeageInstalle: station.telejaugeageInstalle,
        fidelite: station.fidelite,
        nbTPEInstalles: station.nbTPEInstalles,
        nbTPEAndroid: station.nbTPEAndroid,
        nbTPEVeriphone: station.nbTPEVeriphone,
    } : {});

    if (!station) {
        return (
            <div className="station-list-page">
                <nav className="navbar">
                    <div className="navbar-inner">
                        <div className="navbar-brand">
                            <div className="logo-petals">
                                <span className="petal petal-green"></span>
                                <span className="petal petal-yellow"></span>
                                <span className="petal petal-blue"></span>
                            </div>
                            <span className="brand-text">Winxo</span>
                        </div>
                    </div>
                </nav>
                <div className="not-found">
                    <h2>Station introuvable</h2>
                    <p>La station demandée n'existe pas dans la base de données.</p>
                    <button className="empty-btn" onClick={() => navigate('/')}>
                        ← Retour aux stations
                    </button>
                </div>
            </div>
        );
    }

    const handleToggle = (field, onVal, offVal) => {
        setForm(prev => ({ ...prev, [field]: prev[field] === onVal ? offVal : onVal }));
    };
// must re-check !!! 
    const handleNumber = (field, delta) => {
        setForm(prev => ({ ...prev, [field]: Math.max(0, prev[field] + delta) }));
    };

    const handleSave = () => {
        dispatch(updateStation({ id: station.id, changes: form }));
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    return (
        <div className="station-list-page">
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
                        <span className="brand-sub">Station {station.codeSAP}</span>
                    </div>
                    <button className="back-link" onClick={() => navigate('/')}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        Toutes les stations
                    </button>
                </div>
            </nav>

            {/* Dashboard Header */}
            <section className="dash-hero">
                <div className="dash-hero-inner">
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">{station.codeSAP} · {station.typeStation}</div>
                        <h1 className="dash-hero-title">{station.nomStation}</h1>
                        <span className={`dash-status-pill ${form.statutStation === 'Opérationnelle' ? 'pill-op' : 'pill-off'}`}>
                            <span className="status-dot"></span>
                            {form.statutStation === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'}
                        </span>
                    </div>
                    <div className="dash-hero-right">
                        <div className="dash-hero-stat">
                            <span className="stat-number">{form.nbTPEInstalles}</span>
                            <span className="stat-label">TPE installés</span>
                        </div>
                        <div className="dash-hero-stat">
                            <span className="stat-number stat-android">{form.nbTPEAndroid}</span>
                            <span className="stat-label">Android</span>
                        </div>
                        <div className="dash-hero-stat">
                            <span className="stat-number stat-veri">{form.nbTPEVeriphone}</span>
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
                            value={form.statutStation}
                            onChange={(e) => setForm(prev => ({ ...prev, statutStation: e.target.value }))}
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
                            className={`toggle-btn ${form.fusionInstallee === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('fusionInstallee', 'Oui', '')}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {form.fusionInstallee === 'Oui' ? 'Installée' : 'Non installée'}
                            </span>
                        </button>
                    </div>

                    {/* Telejaugeage Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Téléjaugeage</h3>
                        </div>
                        <button
                            className={`toggle-btn ${form.telejaugeageInstalle === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('telejaugeageInstalle', 'Oui', '')}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {form.telejaugeageInstalle === 'Oui' ? 'Installé' : 'Non installé'}
                            </span>
                        </button>
                    </div>

                    {/* Fidelite Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Programme Fidélité</h3>
                        </div>
                        <button
                            className={`toggle-btn ${form.fidelite === 'OUI' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('fidelite', 'OUI', 'NON')}
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {form.fidelite === 'OUI' ? 'Activé' : 'Désactivé'}
                            </span>
                        </button>
                    </div>

                    {/* TPE Installés */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Nombre de TPE installés</h3>
                        </div>
                        <div className="number-input-group">
                            <button className="num-btn" onClick={() => handleNumber('nbTPEInstalles', -1)}>−</button>
                            <input className="num-input" type="number" value={form.nbTPEInstalles} readOnly />
                            <button className="num-btn" onClick={() => handleNumber('nbTPEInstalles', 1)}>+</button>
                        </div>
                    </div>

                    {/* TPE Android */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>TPE Android</h3>
                        </div>
                        <div className="number-input-group">
                            <button className="num-btn" onClick={() => handleNumber('nbTPEAndroid', -1)}>−</button>
                            <input className="num-input" type="number" value={form.nbTPEAndroid} readOnly />
                            <button className="num-btn" onClick={() => handleNumber('nbTPEAndroid', 1)}>+</button>
                        </div>
                    </div>

                    {/* TPE Veriphone */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>TPE Veriphone</h3>
                        </div>
                        <div className="number-input-group">
                            <button className="num-btn" onClick={() => handleNumber('nbTPEVeriphone', -1)}>−</button>
                            <input className="num-input" type="number" value={form.nbTPEVeriphone} readOnly />
                            <button className="num-btn" onClick={() => handleNumber('nbTPEVeriphone', 1)}>+</button>
                        </div>
                    </div>
                </div>

                {/* Save Row */}
                <div className="save-row">
                    <button className="save-btn" onClick={handleSave}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 6 9 17l-5-5" />
                        </svg>
                        Enregistrer les modifications
                    </button>
                    {saved && (
                        <span className="saved-msg">
                            ✓ Modifications enregistrées avec succèsss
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
