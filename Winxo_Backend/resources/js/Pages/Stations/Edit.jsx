import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';

export default function Edit({ station, all_socles = [] }) {
    const [saved, setSaved] = useState(false);

    // Delete TPE modal state
    const [showDeleteTpeModal, setShowDeleteTpeModal] = useState(false);
    const [deleteTpeType, setDeleteTpeType] = useState(null); // 'Android' or 'Veriphone'
    const [selectedDeleteTpeId, setSelectedDeleteTpeId] = useState('');

    const existingStationSocle = station.socles && station.socles.length > 0 ? station.socles[0] : null;

    const { data, setData, put, processing, errors, setError, clearErrors } = useForm({
        code_sap: station.code_sap || '',
        nom_station: station.nom_station || '',
        type_station: station.type_station || '',
        statut_de_la_station: station.statut_de_la_station || '',
        fusion_installe: station.fusion_installe || '',
        num_serie_fusion: station.fusions && station.fusions.length > 0 ? station.fusions[0].num_serie_fusion : '',
        version: station.fusions && station.fusions.length > 0 ? station.fusions[0].version : '',
        telejaugeage_installe: station.telejaugeage_installe || '',
        fidelite: station.fidelite || 'NON',
        nombre_de_tpe_android: station.nombre_de_tpe_android || 0,
        nombre_de_tpe_veriphone: station.nombre_de_tpe_veriphone || 0,
        SNTL: station.SNTL || false,
        // Initialize these as empty arrays for NEW TPEs to be added during edit
        tpe_android_serials: [],
        tpe_veriphone_serials: [],
        onduleur_installe: station.onduleurs && station.onduleurs.length > 0 ? 'Oui' : '',
        onduleur_num_serie: station.onduleurs && station.onduleurs.length > 0 ? station.onduleurs[0].num_serie : '',
        sims: station.sims ? station.sims.map(s => ({ operator: s.operator, num_appel: s.num_appel, sim_serie: s.sim_serie })) : [],
        socle_serie: existingStationSocle ? existingStationSocle.socle_serie : '',
        tpes_to_delete: [],
    });

    const handleToggle = (field, onVal, offVal) => {
        setData(field, data[field] === onVal ? offVal : onVal);
    };

    const handleSerialChange = (field, index, value) => {
        const newSerials = [...data[field]];
        newSerials[index] = value;
        setData(field, newSerials);
    };

    const handleAddTpe = (field) => {
        setData(field, [...data[field], '']);
    };

    const handleRemoveTpe = (field, index) => {
        const newSerials = [...data[field]];
        newSerials.splice(index, 1);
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

    // Open the delete TPE modal for a specific type
    const openDeleteTpeModal = (type) => {
        setDeleteTpeType(type);
        setSelectedDeleteTpeId('');
        setShowDeleteTpeModal(true);
    };

    // Confirm TPE deletion from the modal
    const confirmDeleteTpe = () => {
        if (!selectedDeleteTpeId) return;
        const tpe = allTpes.find(t => t.ID === parseInt(selectedDeleteTpeId));
        if (!tpe) return;
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le TPE "${tpe.num_serie}" ?\n\nCette action sera effective après sauvegarde.`)) {
            setData('tpes_to_delete', [...data.tpes_to_delete, tpe.ID]);
            setShowDeleteTpeModal(false);
            setSelectedDeleteTpeId('');
        }
    };

    const handleSubmit = () => {
        clearErrors();
        put(`/stations/${station.numero}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
            },
        });
    };

    const allTpes = station.tpes || [];
    const androidTpes = allTpes.filter(t => t.type_TPE === 'Android');
    const veriphoneTpes = allTpes.filter(t => t.type_TPE === 'Veriphone');

    return (
        <div className="station-list-page">
            <Head title={`Modifier ${station.nom_station}`} />

            {/* Delete TPE Modal */}
            {showDeleteTpeModal && (
                <div className="modal-overlay" onClick={() => setShowDeleteTpeModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon-wrap">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ef4444" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </div>
                        <h3 className="modal-title">Supprimer un TPE {deleteTpeType}</h3>
                        <p className="modal-subtitle">Choisissez le TPE à retirer de cette station</p>
                        <select
                            className="modal-select"
                            value={selectedDeleteTpeId}
                            onChange={(e) => setSelectedDeleteTpeId(e.target.value)}
                        >
                            <option value="">— Sélectionner un TPE —</option>
                            {allTpes
                                .filter(t => t.type_TPE === deleteTpeType && !data.tpes_to_delete.includes(t.ID))
                                .map(tpe => (
                                    <option key={tpe.ID} value={tpe.ID}>{tpe.num_serie}</option>
                                ))
                            }
                        </select>
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-btn-cancel"
                                onClick={() => setShowDeleteTpeModal(false)}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="modal-btn-danger"
                                onClick={confirmDeleteTpe}
                                disabled={!selectedDeleteTpeId}
                            >
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
                            Retour à la station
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
                        <div className="dash-hero-code">{station.code_sap} · {station.type_station}</div>
                        <h1 className="dash-hero-title">Modifier la Station</h1>
                        <span className="dash-status-pill pill-op">
                            <span className="status-dot"></span>
                            Modification
                        </span>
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
                        <div className="dash-card-header"><h3>Code SAP</h3></div>
                        <input className="create-input" type="text" value={data.code_sap} onChange={(e) => setData('code_sap', e.target.value)} placeholder="Ex: M201" />
                        {errors.code_sap && <span className="field-error">{errors.code_sap}</span>}
                    </div>

                    {/* Nom de la station */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Nom de la station</h3></div>
                        <input className="create-input" type="text" value={data.nom_station} onChange={(e) => setData('nom_station', e.target.value)} placeholder="Ex: ENELP AVENIR" />
                        {errors.nom_station && <span className="field-error">{errors.nom_station}</span>}
                    </div>

                    {/* Type de station */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Type de station</h3></div>
                        <select className="dash-select" value={data.type_station} onChange={(e) => setData('type_station', e.target.value)}>
                            <option value="ENELP">ENELP</option>
                            <option value="RESAUX">RESAUX</option>
                        </select>
                    </div>

                    {/* Statut */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Statut de la station</h3></div>
                        <select className="dash-select" value={data.statut_de_la_station} onChange={(e) => setData('statut_de_la_station', e.target.value)}>
                            <option value="Opérationnelle">Opérationnelle</option>
                            <option value="">Inactive</option>
                        </select>
                    </div>

                    {/* Fusion Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Fusion installée</h3></div>
                        <button className={`toggle-btn ${data.fusion_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggle('fusion_installe', 'Oui', '')} type="button">
                            <div className="toggle-track"><div className="toggle-thumb"></div></div>
                            <span className="toggle-text">{data.fusion_installe === 'Oui' ? 'Installée' : 'Non installée'}</span>
                        </button>
                    </div>

                    {data.fusion_installe === 'Oui' && (
                        <>
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Numéro de Série (Fusion)</h3></div>
                                <input className="create-input" type="text" value={data.num_serie_fusion} onChange={(e) => setData('num_serie_fusion', e.target.value)} placeholder="N° Série Fusion" />
                                {errors.num_serie_fusion && <span className="field-error">{errors.num_serie_fusion}</span>}
                            </div>
                            <div className="dash-card">
                                <div className="dash-card-header"><h3>Version (Fusion)</h3></div>
                                <input className="create-input" type="text" value={data.version} onChange={(e) => setData('version', e.target.value)} placeholder="Version" />
                            </div>
                        </>
                    )}

                    {/* Onduleur Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Onduleur installé</h3></div>
                        <button className={`toggle-btn ${data.onduleur_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggle('onduleur_installe', 'Oui', '')} type="button">
                            <div className="toggle-track"><div className="toggle-thumb"></div></div>
                            <span className="toggle-text">{data.onduleur_installe === 'Oui' ? 'Installé' : 'Non installé'}</span>
                        </button>
                    </div>

                    {data.onduleur_installe === 'Oui' && (
                        <div className="dash-card">
                            <div className="dash-card-header"><h3>Numéro de Série (Onduleur)</h3></div>
                            <input className="create-input" type="text" value={data.onduleur_num_serie} onChange={(e) => setData('onduleur_num_serie', e.target.value)} placeholder="N° Série Onduleur" />
                        </div>
                    )}

                    {/* Telejaugeage Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Téléjaugeage</h3></div>
                        <button className={`toggle-btn ${data.telejaugeage_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggle('telejaugeage_installe', 'Oui', '')} type="button">
                            <div className="toggle-track"><div className="toggle-thumb"></div></div>
                            <span className="toggle-text">{data.telejaugeage_installe === 'Oui' ? 'Installé' : 'Non installé'}</span>
                        </button>
                    </div>

                    {/* Fidelite Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>Programme Fidélité</h3></div>
                        <button className={`toggle-btn ${data.fidelite === 'OUI' ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggle('fidelite', 'OUI', 'NON')} type="button">
                            <div className="toggle-track"><div className="toggle-thumb"></div></div>
                            <span className="toggle-text">{data.fidelite === 'OUI' ? 'Activé' : 'Désactivé'}</span>
                        </button>
                    </div>

                    {/* SNTL Toggle */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>SNTL</h3></div>
                        <button className={`toggle-btn ${data.SNTL ? 'toggle-on' : 'toggle-off'}`} onClick={() => setData('SNTL', !data.SNTL)} type="button">
                            <div className="toggle-track"><div className="toggle-thumb"></div></div>
                            <span className="toggle-text">{data.SNTL ? 'Oui' : 'Non'}</span>
                        </button>
                    </div>

                    {/* ── TPE Android ── */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>TPE Android ({androidTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length})</h3>
                            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                {androidTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length > 0 && (
                                    <button type="button" className="tpe-btn-delete" onClick={() => openDeleteTpeModal('Android')}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                        Supprimer un TPE
                                    </button>
                                )}
                                <button type="button" className="tpe-btn-add" onClick={() => handleAddTpe('tpe_android_serials')}>
                                    + Ajouter un TPE
                                </button>
                            </div>
                        </div>

                        {androidTpes.length > 0 && (
                            <div className="tpe-cards-grid">
                                {androidTpes.map((tpe) => {
                                    const isMarked = data.tpes_to_delete.includes(tpe.ID);
                                    return (
                                        <div key={tpe.ID} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                            <span className="tpe-card-badge tpe-badge-android">Android</span>
                                            <span className="tpe-card-serial">{tpe.num_serie}</span>
                                            {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {data.tpe_android_serials.length > 0 && (
                            <div className="tpe-new-section">
                                <h4 className="tpe-new-title">Nouveaux TPE Android à ajouter</h4>
                                <div className="tpe-new-grid">
                                    {data.tpe_android_serials.map((serial, index) => (
                                        <div key={`new-android-${index}`} className="tpe-new-row">
                                            <input
                                                className="create-input"
                                                style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '6px' }}
                                                type="text"
                                                placeholder="N° Série Nouveau TPE"
                                                value={serial}
                                                onChange={(e) => handleSerialChange('tpe_android_serials', index, e.target.value)}
                                            />
                                            <button type="button" className="tpe-remove-btn" onClick={() => handleRemoveTpe('tpe_android_serials', index)}>
                                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── TPE Veriphone ── */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>TPE Veriphone ({veriphoneTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length})</h3>
                            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                {veriphoneTpes.filter(t => !data.tpes_to_delete.includes(t.ID)).length > 0 && (
                                    <button type="button" className="tpe-btn-delete" onClick={() => openDeleteTpeModal('Veriphone')}>
                                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                        Supprimer un TPE
                                    </button>
                                )}
                                <button type="button" className="tpe-btn-add" onClick={() => handleAddTpe('tpe_veriphone_serials')}>
                                    + Ajouter un TPE
                                </button>
                            </div>
                        </div>

                        {veriphoneTpes.length > 0 && (
                            <div className="tpe-cards-grid">
                                {veriphoneTpes.map((tpe) => {
                                    const isMarked = data.tpes_to_delete.includes(tpe.ID);
                                    return (
                                        <div key={tpe.ID} className={`tpe-card ${isMarked ? 'tpe-card-deleted' : ''}`}>
                                            <span className="tpe-card-badge tpe-badge-veriphone">Veriphone</span>
                                            <span className="tpe-card-serial">{tpe.num_serie}</span>
                                            {isMarked && <span className="tpe-card-tag-deleted">Marqué pour suppression</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {data.tpe_veriphone_serials.length > 0 && (
                            <div className="tpe-new-section">
                                <h4 className="tpe-new-title">Nouveaux TPE Veriphone à ajouter</h4>
                                <div className="tpe-new-grid">
                                    {data.tpe_veriphone_serials.map((serial, index) => (
                                        <div key={`new-veri-${index}`} className="tpe-new-row">
                                            <input
                                                className="create-input"
                                                style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '6px' }}
                                                type="text"
                                                placeholder="N° Série Nouveau TPE"
                                                value={serial}
                                                onChange={(e) => handleSerialChange('tpe_veriphone_serials', index, e.target.value)}
                                            />
                                            <button type="button" className="tpe-remove-btn" onClick={() => handleRemoveTpe('tpe_veriphone_serials', index)}>
                                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* STATION SOCLE (Task 1 — label renamed) */}
                    <div className="dash-card">
                        <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>STATION SOCLE — Numéro de Série</h3>
                        </div>
                        <input
                            className="create-input"
                            style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '6px' }}
                            type="text"
                            value={data.socle_serie}
                            onChange={(e) => setData('socle_serie', e.target.value)}
                            placeholder="Entrez le N° de Série du Socle pour l'ajouter/modifier"
                        />
                        <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#64748b' }}>
                            Laissez ce champ vide ou remplacez-le pour modifier le socle de la station.
                        </p>
                    </div>

                    {/* Sims */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>Cartes SIM</h3>
                            <button type="button" onClick={handleAddSim}
                                style={{ background: '#f8f9fc', border: '1px solid #e2e8f0', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '500', color: '#0A1E3D', cursor: 'pointer' }}>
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
                                            <select className="dash-select" value={sim.operator} onChange={(e) => handleSimChange(index, 'operator', e.target.value)} style={{ marginBottom: '0.5rem' }}>
                                                <option value="IAM">IAM</option>
                                                <option value="ORANGE">ORANGE</option>
                                                <option value="INWI">INWI</option>
                                            </select>
                                        </div>
                                        <div style={{ flex: 2 }}>
                                            <input className="create-input" type="text" placeholder="N° d'appel" value={sim.num_appel} onChange={(e) => handleSimChange(index, 'num_appel', e.target.value)} style={{ marginBottom: '0.5rem' }} />
                                        </div>
                                        <div style={{ flex: 2 }}>
                                            <input className="create-input" type="text" placeholder="N° de série SIM" value={sim.sim_serie} onChange={(e) => handleSimChange(index, 'sim_serie', e.target.value)} style={{ marginBottom: '0.5rem' }} />
                                        </div>
                                        <button type="button" onClick={() => handleRemoveSim(index)}
                                            style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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

                </div>

                {/* Deletion summary warning */}
                {data.tpes_to_delete.length > 0 && (
                    <div style={{ margin: '1rem 0', padding: '1rem 1.5rem', background: '#fff5f5', border: '2px solid #fca5a5', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ef4444" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        <div>
                            <strong style={{ color: '#ef4444' }}>{data.tpes_to_delete.length} TPE(s) seront supprimés</strong>
                            <p style={{ margin: '0.2rem 0 0', color: '#b91c1c', fontSize: '0.85rem' }}>
                                Ces TPEs seront retirés de la station lors de la sauvegarde.
                            </p>
                        </div>
                    </div>
                )}

                {/* Submit Row */}
                <div className="save-row">
                    <button className="save-btn" onClick={handleSubmit} disabled={processing} style={{ opacity: processing ? 0.7 : 1 }}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                            <polyline points="17 21 17 13 7 13 7 21" />
                            <polyline points="7 3 7 8 15 8" />
                        </svg>
                        {processing ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                    </button>
                    {saved && <span className="saved-msg" style={{ marginLeft: '1rem' }}>✓ Modifications sauvegardées</span>}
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