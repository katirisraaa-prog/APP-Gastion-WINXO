import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';

export default function Create() {
    const [saved, setSaved] = useState(false);

    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        code_sap: '',
        nom_station: '',
        type_station: '',
        statut_de_la_station: 'Opérationnelle',
        fusion_installe: '',
        num_serie_fusion: '',
        version: '',
        telejaugeage_installe: '',
        fidelite: 'NON',
        nombre_de_tpe_android: 0,
        nombre_de_tpe_veriphone: 0,
        SNTL: false,
        tpe_android_serials: [],
        tpe_veriphone_serials: [],
        onduleur_installe: '',
        onduleur_num_serie: '',
        sims: [],
    });

    const handleToggle = (field, onVal, offVal) => {
        setData(field, data[field] === onVal ? offVal : onVal);
    };

    const handleNumber = (field, delta, serialField) => {
        const newVal = Math.max(0, parseInt(data[field]) + delta);
        const newSerials = [...data[serialField]];
        if (delta > 0) {
            newSerials.push('');
        } else if (delta < 0 && newSerials.length > 0) {
            newSerials.pop();
        }
        setData((prevData) => ({
            ...prevData,
            [field]: newVal,
            [serialField]: newSerials
        }));
    };

    const handleSerialChange = (field, index, value) => {
        const newSerials = [...data[field]];
        newSerials[index] = value;
        setData(field, newSerials);
    };

    const handleAddSim = () => {
        setData('sims', [...data.sims, { operator: 'IAM', num_appel: '', sim_serie: '' }]);
    };

    const handleRemoveSim = (index) => {
        const newSims = [...data.sims];
        newSims.splice(index, 1);
        setData('sims', newSims);
    };

    const handleSimChange = (index, field, value) => {
        const newSims = [...data.sims];
        newSims[index][field] = value;
        setData('sims', newSims);
    };

    const handleSubmit = () => {
        clearErrors();
        let valid = true;
        let newErrors = {};

        data.tpe_android_serials.forEach((serial, index) => {
            if (!serial.trim()) {
                valid = false;
                newErrors[`tpe_android_serials.${index}`] = 'Le numéro de série est requis';
            }
        });

        data.tpe_veriphone_serials.forEach((serial, index) => {
            if (!serial.trim()) {
                valid = false;
                newErrors[`tpe_veriphone_serials.${index}`] = 'Le numéro de série est requis';
            }
        });

        if (data.fusion_installe === 'Oui') {
            if (!data.num_serie_fusion.trim()) {
                valid = false;
                newErrors['num_serie_fusion'] = 'Le numéro de série est requis';
            }
        }

        if (data.onduleur_installe === 'Oui') {
            if (!data.onduleur_num_serie.trim()) {
                valid = false;
                newErrors['onduleur_num_serie'] = 'Le numéro de série est requis';
            }
        }

        data.sims.forEach((sim, index) => {
            if (!sim.num_appel.trim()) {
                valid = false;
                newErrors[`sims.${index}.num_appel`] = 'Numéro d\'appel est requis';
            }
            if (!sim.sim_serie.trim()) {
                valid = false;
                newErrors[`sims.${index}.sim_serie`] = 'Numéro de série est requis';
            }
        });

        if (!valid) {
            Object.keys(newErrors).forEach(key => setError(key, newErrors[key]));
            return;
        }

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
            <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">Création d'une nouvelle station</div>
                        <h1 className="dash-hero-title">Ajouter une Station</h1>
                        <span className="dash-status-pill pill-op">
                            <span className="status-dot"></span>
                            Nouveau
                        </span>
                    </div>
                    <div className="dash-hero-right">
                        {/* TPE Stats removed for new station creation */}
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
                            <option value="RESAUX">RESAUX</option>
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
                            type="button"
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {data.fusion_installe === 'Oui' ? 'Installée' : 'Non installée'}
                            </span>
                        </button>
                        {errors.fusion_installe && <span className="field-error">{errors.fusion_installe}</span>}
                    </div>

                    {data.fusion_installe === 'Oui' && (
                        <>
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Numéro de Série (Fusion)</h3>
                                </div>
                                <input
                                    className="create-input"
                                    type="text"
                                    placeholder="N° Série Fusion"
                                    value={data.num_serie_fusion}
                                    onChange={(e) => setData('num_serie_fusion', e.target.value)}
                                />
                                {errors.num_serie_fusion && <span className="field-error">{errors.num_serie_fusion}</span>}
                            </div>
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Version (Fusion)</h3>
                                </div>
                                <input
                                    className="create-input"
                                    type="text"
                                    placeholder="Version"
                                    value={data.version}
                                    onChange={(e) => setData('version', e.target.value)}
                                />
                                {errors.version && <span className="field-error">{errors.version}</span>}
                            </div>
                        </>
                    )}

                    {/* Onduleur Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Onduleur installé</h3>
                        </div>
                        <button
                            className={`toggle-btn ${data.onduleur_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => handleToggle('onduleur_installe', 'Oui', '')}
                            type="button"
                        >
                            <div className="toggle-track">
                                <div className="toggle-thumb"></div>
                            </div>
                            <span className="toggle-text">
                                {data.onduleur_installe === 'Oui' ? 'Installé' : 'Non installé'}
                            </span>
                        </button>
                    </div>

                    {data.onduleur_installe === 'Oui' && (
                        <div className="dash-card">
                            <div className="dash-card-header">
                                <h3>Numéro de Série (Onduleur)</h3>
                            </div>
                            <input
                                className="create-input"
                                type="text"
                                placeholder="N° Série Onduleur"
                                value={data.onduleur_num_serie}
                                onChange={(e) => setData('onduleur_num_serie', e.target.value)}
                            />
                            {errors.onduleur_num_serie && <span className="field-error">{errors.onduleur_num_serie}</span>}
                        </div>
                    )}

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
                            type="button"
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
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header">
                            <h3>TPE Android</h3>
                        </div>
                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <div className="number-input-group">
                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', -1, 'tpe_android_serials')}>−</button>
                                <input className="num-input" type="number" value={data.nombre_de_tpe_android} readOnly />
                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', 1, 'tpe_android_serials')}>+</button>
                            </div>
                            <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                                {data.tpe_android_serials.map((serial, index) => (
                                    <div key={`android-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <input
                                            className="create-input"
                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: errors[`tpe_android_serials.${index}`] ? '1px solid #ef4444' : '1px solid var(--border)' }}
                                            type="text"
                                            placeholder={`N° Série TPE Android ${index + 1}`}
                                            value={serial}
                                            onChange={(e) => handleSerialChange('tpe_android_serials', index, e.target.value)}
                                        />
                                        {errors[`tpe_android_serials.${index}`] && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors[`tpe_android_serials.${index}`]}</span>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* TPE Veriphone */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header">
                            <h3>TPE Veriphone</h3>
                        </div>
                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <div className="number-input-group">
                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_veriphone', -1, 'tpe_veriphone_serials')}>−</button>
                                <input className="num-input" type="number" value={data.nombre_de_tpe_veriphone} readOnly />
                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_veriphone', 1, 'tpe_veriphone_serials')}>+</button>
                            </div>
                            <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                                {data.tpe_veriphone_serials.map((serial, index) => (
                                    <div key={`veri-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <input
                                            className="create-input"
                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: errors[`tpe_veriphone_serials.${index}`] ? '1px solid #ef4444' : '1px solid var(--border)' }}
                                            type="text"
                                            placeholder={`N° Série TPE Veriphone ${index + 1}`}
                                            value={serial}
                                            onChange={(e) => handleSerialChange('tpe_veriphone_serials', index, e.target.value)}
                                        />
                                        {errors[`tpe_veriphone_serials.${index}`] && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors[`tpe_veriphone_serials.${index}`]}</span>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sims */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>Cartes SIM</h3>
                            <button
                                type="button"
                                onClick={handleAddSim}
                                style={{ background: '#f8f9fc', border: '1px solid #e2e8f0', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '500', color: '#0A1E3D', cursor: 'pointer' }}
                            >
                                + Ajouter une SIM
                            </button>
                        </div>
                        {data.sims.length === 0 ? (
                            <p style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>Aucune carte SIM ajoutée.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {data.sims.map((sim, index) => (
                                    <div key={`sim-${index}`} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: '#f8f9fc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ flex: 1 }}>
                                            <select
                                                className="dash-select"
                                                value={sim.operator}
                                                onChange={(e) => handleSimChange(index, 'operator', e.target.value)}
                                                style={{ marginBottom: '0.5rem' }}
                                            >
                                                <option value="IAM">IAM</option>
                                                <option value="ORANGE">ORANGE</option>
                                                <option value="INWI">INWI</option>
                                            </select>
                                        </div>
                                        <div style={{ flex: 2 }}>
                                            <input
                                                className="create-input"
                                                style={{ border: errors[`sims.${index}.num_appel`] ? '1px solid #ef4444' : '1px solid var(--border)', marginBottom: '0.5rem' }}
                                                type="text"
                                                placeholder="N° d'appel"
                                                value={sim.num_appel}
                                                onChange={(e) => handleSimChange(index, 'num_appel', e.target.value)}
                                            />
                                            {errors[`sims.${index}.num_appel`] && <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', marginTop: '-0.3rem', marginBottom: '0.5rem' }}>{errors[`sims.${index}.num_appel`]}</span>}
                                        </div>
                                        <div style={{ flex: 2 }}>
                                            <input
                                                className="create-input"
                                                style={{ border: errors[`sims.${index}.sim_serie`] ? '1px solid #ef4444' : '1px solid var(--border)', marginBottom: '0.5rem' }}
                                                type="text"
                                                placeholder="N° de série SIM"
                                                value={sim.sim_serie}
                                                onChange={(e) => handleSimChange(index, 'sim_serie', e.target.value)}
                                            />
                                            {errors[`sims.${index}.sim_serie`] && <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', marginTop: '-0.3rem', marginBottom: '0.5rem' }}>{errors[`sims.${index}.sim_serie`]}</span>}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveSim(index)}
                                            style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            title="Supprimer cette SIM"
                                        >
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                                <line x1="6" y1="6" x2="18" y2="18"></line>
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* SNTL */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>SNTL</h3>
                        </div>
                        <button
                            className={`toggle-btn ${data.SNTL ? 'toggle-on' : 'toggle-off'}`}
                            onClick={() => setData('SNTL', !data.SNTL)}
                            type="button"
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
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo</p>
                </div>
            </footer>
        </div>
    );
}
