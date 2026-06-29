import { useState, useMemo } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import UserDropdown from '@/Components/UserDropdown';
import Sidebar from '@/Components/Sidebar';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';

export default function Create({ all_socles = [], stats }) {
    const { totalStations, totalActive , totalInactive } = stats;
    const [saved, setSaved] = useState(false);
    const [showDownloadModal, setShowDownloadModal] = useState(false);
    const [selectedTpeSerial, setSelectedTpeSerial] = useState(null);
    const [createdStationId, setCreatedStationId] = useState(null);

    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        code_sap: '',
        nom_station: '',
        adresse_ip: '',
        type_station: 'ENELP',
        statut_de_la_station: 'Opérationnelle',
        fusion_installe: '',
        num_serie_fusion: '',
        version: '',
        telejaugeage_installe: '',
        fidelite: 'NON',
        nombre_de_tpe_android: 0,
        nombre_de_tpe_veriphone: 0,
        SNTL: false,
        sntl_code: '',
        tpe_android_serials: [],
        tpe_veriphone_serials: [],
        onduleur_installe: '',
        onduleur_num_serie: '',
        sims: [],
        socle_serials: [],
        peplink_num_serie: '',
        peplink_installe: '',
        peplink_point_acces: '',
        fibre_num_serie: '',
        fibre_installe: '',
        fibre_operator: '',
        camera_serie: '',
        camera_installe: '',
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
        // Sync socle_serials array: total = android + veriphone count
        const totalTpes = (field === 'nombre_de_tpe_android' ? newVal : parseInt(data.nombre_de_tpe_android))
                        + (field === 'nombre_de_tpe_veriphone' ? newVal : parseInt(data.nombre_de_tpe_veriphone));
        const newSocles = [...data.socle_serials];
        while (newSocles.length < totalTpes) newSocles.push('');
        while (newSocles.length > totalTpes) newSocles.pop();
        setData((prevData) => ({
            ...prevData,
            [field]: newVal,
            [serialField]: newSerials,
            socle_serials: newSocles,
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
        if (data.peplink_installe === 'Oui') {
            if (!data.peplink_num_serie.trim()) {
                valid = false;
                newErrors['peplink_num_serie'] = 'Le numéro de série est requis';
            }
        }
        if (data.fibre_installe === 'Oui') {
            if (!data.fibre_num_serie.trim()) {
                valid = false;
                newErrors['fibre_num_serie'] = 'Le numéro de série est requis';
            }
        }
        if (data.camera_installe === 'Oui') {
            if (!data.camera_serie.trim()) {
                valid = false;
                newErrors['camera_serie'] = 'Le numéro de série est requis';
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
            onSuccess: (page) => {
                setSaved(true);
                // Capture new station id from flash
                const newId = page.props?.flash?.new_station_id;
                if (newId) setCreatedStationId(newId);
                setTimeout(() => setSaved(false), 2500);
            },
        });
    };

    const handleDownloadClick = (serial) => {
        setSelectedTpeSerial(serial);
        setShowDownloadModal(true);
    };

    const confirmDownload = (socleId, stationId) => {
        const sid = stationId || createdStationId;
        if (!sid) return;
        window.open(`/stations/${sid}/accuse-reception?tpe_serie=${encodeURIComponent(selectedTpeSerial)}&socle_id=${socleId}`, '_blank');
        setShowDownloadModal(false);
    };
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    //colonne a exporter 
    // Dans Index.jsx
    const exportColumns = useMemo(() => [
        { id: 'code_sap', label: 'Code SAP' },
        { id: 'nom_station', label: 'Nom Station' },
        { id: 'fidelite', label: 'Fidélité' }, // Nouveau
        { id: 'telejaugeage_installe', label: 'Téléjaugeage' }, // Nouveau
        { id: 'fibre_optique', label: 'Fibre Optique' }, // Nouveau
        { id: 'peplink', label: 'Peplink' },
        { id: 'fusion_installe', label: 'Fusion' },
        { id: 'sims', label: 'Cartes SIM' },
    ], []);

    // fonction d'export 
    const handleConfirmExport = (selectedCols) => {
    const queryParams = new URLSearchParams({
        // Si aucune station n'est cochée, on exporte tout le filtre actuel
        // Sinon, on envoie seulement les IDs sélectionnés
        ids: selectedStationIds.join(','), 
        search,
        status: filterStatus,
        columns: selectedCols
    });
    window.location.href = `/stations/export?${queryParams.toString()}`;
    setIsExportModalOpen(false);
    };

    return (
        <div className="station-list-page">
            <Head title="Nouvelle Station - Winxo" />

            {/* Download Modal (Task 3) */}
            {showDownloadModal && (
                <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <div style={{background:'white',padding:'2rem',borderRadius:'12px',width:'420px',boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
                        <h3 style={{margin:'0 0 0.5rem',color:'#0A1E3D',fontSize:'1.1rem'}}>📄 Télécharger l'Accusé de Réception</h3>
                        <p style={{color:'#64748b',fontSize:'0.9rem',margin:'0 0 1rem'}}>TPE : <strong>{selectedTpeSerial}</strong></p>
                        {!createdStationId ? (
                            <p style={{color:'#ef4444',fontSize:'0.85rem',margin:'0 0 1rem'}}>⚠️ Veuillez d'abord créer la station pour télécharger le document.</p>
                        ) : (
                            <>
                                <label style={{display:'block',marginBottom:'0.5rem',fontWeight:'600',fontSize:'0.9rem',color:'#374151'}}>Choisir un Socle :</label>
                                <select
                                    className="dash-select"
                                    style={{width:'100%',marginBottom:'1rem'}}
                                    onChange={(e) => e.target.value && confirmDownload(e.target.value)}
                                    defaultValue=""
                                >
                                    <option value="">— Sélectionner un socle —</option>
                                    {all_socles.map(socle => (
                                        <option key={socle.id} value={socle.id}>{socle.socle_serie}</option>
                                    ))}
                                </select>
                            </>
                        )}
                        <button
                            onClick={() => setShowDownloadModal(false)}
                            style={{background:'#f1f5f9',border:'none',padding:'0.5rem 1.2rem',borderRadius:'6px',cursor:'pointer',color:'#374151',fontWeight:'500'}}
                        >
                            Annuler
                        </button>
                    </div>
                </div>
            )}

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                    </Link>
                        <span className="brand-divider">|</span>
                        <span 
                            className="brand-sub"
                            onClick={() => {
                                console.log("Toggle cliquée ! etat actuel: " , isSidebarCollapsed);
                                setIsSidebarCollapsed(!isSidebarCollapsed);
                            }}
                            style = {{cursor : 'pointer' , userSelect: 'none'}}
                        >
                            Nouvelle Station
                        </span>
                                                
                    <div className="navbar-stats">
                        <div className="nav-stat">
                            <span className="nav-stat-value">{totalStations}</span>
                            <span className="nav-stat-label">Stations</span>
                        </div>
                        <div className="nav-stat">
                            <span className="nav-stat-value nav-stat-green">{totalActive}</span>
                            <span className="nav-stat-label">Actives</span>
                        </div>
                        <div className="nav-stat">
                            <span className="nav-stat-value nav-stat-yellow">{totalInactive}</span>
                            <span className="nav-stat-label">Inactives</span>
                        </div>
                    </div>
                    
                    <div className="navbar-actions">
                        <Link href="/stations/detail" className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Toutes les stations
                        </Link>
                    </div>
                    <div className='navbar-actions'>
                        <UserDropdown/>
                    </div>
                </div>
            </nav>
            <div className='app-layout'>
                <Sidebar 
                    isSidebarCollapsed={isSidebarCollapsed}
                    setIsExportModalOpen={setIsExportModalOpen}
                />
                <main
                    className="main-content" 
                    style={{ marginLeft: isSidebarCollapsed ? '0px' : '260px' , 
                        transition: 'margin-left 0.3s ease'
                    }}
                >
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
                                    <option value="RESEAU">RESEAU</option>
                                </select>
                                {errors.type_station && <span className="field-error">{errors.type_station}</span>}
                            </div>
                            {/* Adresse IP du réseau */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Adresse IP du réseau</h3>
                                </div>
                                <input
                                    className="create-input"
                                    type="text"
                                    placeholder="Ex: 192.168.1.1"
                                    value={data.adresse_ip}
                                    onChange={(e) => setData('adresse_ip', e.target.value)}
                                />
                                {errors.adresse_ip && <span className="field-error">{errors.adresse_ip}</span>}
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
                                    <option value="Inactive">Inactive</option>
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
                            {/* Peplink Toggle */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Peplink installé</h3>
                                </div>
                                <button
                                    className={`toggle-btn ${data.peplink_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                                    onClick={() => handleToggle('peplink_installe', 'Oui', '')}
                                    type="button"
                                >
                                    <div className="toggle-track"><div className="toggle-thumb"></div></div>
                                    <span className="toggle-text">{data.peplink_installe === 'Oui' ? 'Installé' : 'Non installé'}</span>
                                </button>
                            </div>

                            {data.peplink_installe === 'Oui' && (
                                <div className="dash-card">
                                    <div className="dash-card-header"><h3>Numéro de Série (Peplink)</h3></div>
                                    <input
                                        className="create-input"
                                        type="text"
                                        placeholder="N° Série Peplink"
                                        value={data.peplink_num_serie}
                                        onChange={(e) => setData('peplink_num_serie', e.target.value)}
                                    />
                                    {errors.peplink_num_serie && <span className="field-error">{errors.peplink_num_serie}</span>}
                                    <div className="dash-card-header" style={{ marginTop: '1rem' }}><h3>Point d'Accès (Peplink)</h3></div>
                                    <input
                                        className="create-input"
                                        type="text"
                                        placeholder="Point d'Accès"
                                        value={data.peplink_point_acces}
                                        onChange={(e) => setData('peplink_point_acces', e.target.value)}
                                    />
                                    {errors.peplink_point_acces && <span className="field-error">{errors.peplink_point_acces}</span>}
                                </div>
                            )}

                            {/* Fibre Optique Toggle */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Fibre Optique installée</h3>
                                </div>
                                <button
                                    className={`toggle-btn ${data.fibre_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                                    onClick={() => handleToggle('fibre_installe', 'Oui', '')}
                                    type="button"
                                >
                                    <div className="toggle-track"><div className="toggle-thumb"></div></div>
                                    <span className="toggle-text">{data.fibre_installe === 'Oui' ? 'Installée' : 'Non installée'}</span>
                                </button>
                            </div>

                            {data.fibre_installe === 'Oui' && (
                                <div className="dash-card">
                                    <div className="dash-card-header"><h3>Numéro de Série (Fibre Optique)</h3></div>
                                    <input
                                        className="create-input"
                                        type="text"
                                        placeholder="N° Série Fibre Optique"
                                        value={data.fibre_num_serie}
                                        onChange={(e) => setData('fibre_num_serie', e.target.value)}
                                    />
                                    {errors.fibre_num_serie && <span className="field-error">{errors.fibre_num_serie}</span>}
                                    <div className="dash-card-header" style={{ marginTop: '1rem' }}><h3>Opérateur (Fibre Optique)</h3></div>
                                        <select
                                            className="dash-select"
                                            value={data.fibre_operator}
                                            onChange={(e) => setData('fibre_operator', e.target.value)}
                                        >
                                            <option value="">-- Choisir un opérateur --</option>
                                            <option value="IAM">IAM</option>
                                            <option value="ORANGE">ORANGE</option>
                                            <option value="INWI">INWI</option>
                                        </select>
                                        {errors.fibre_operator && <span className="field-error">{errors.fibre_operator}</span>}
                                </div>
                                
                            )}

                            {/* Caméra Toggle */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Caméra installée</h3>
                                </div>
                                <button
                                    className={`toggle-btn ${data.camera_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}
                                    onClick={() => handleToggle('camera_installe', 'Oui', '')}
                                    type="button"
                                >
                                    <div className="toggle-track"><div className="toggle-thumb"></div></div>
                                    <span className="toggle-text">{data.camera_installe === 'Oui' ? 'Installée' : 'Non installée'}</span>
                                </button>
                            </div>

                            {data.camera_installe === 'Oui' && (
                                <div className="dash-card">
                                    <div className="dash-card-header"><h3>Numéro de Série (Caméra)</h3></div>
                                    <input
                                        className="create-input"
                                        type="text"
                                        placeholder="N° Série Caméra"
                                        value={data.camera_serie}
                                        onChange={(e) => setData('camera_serie', e.target.value)}
                                    />
                                    {errors.camera_serie && <span className="field-error">{errors.camera_serie}</span>}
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
                                    <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                                        {data.tpe_android_serials.map((serial, index) => (
                                            <div key={`android-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                    <input
                                                        className="create-input"
                                                        style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '6px', border: errors[`tpe_android_serials.${index}`] ? '1px solid #ef4444' : '1px solid var(--border)' }}
                                                        type="text"
                                                        placeholder={`N° Série TPE Android ${index + 1}`}
                                                        value={serial}
                                                        onChange={(e) => handleSerialChange('tpe_android_serials', index, e.target.value)}
                                                    />
                                                    {serial && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDownloadClick(serial)}
                                                            title="Télécharger l'Accusé de Réception"
                                                            style={{ padding: '0.5rem 0.8rem', background: '#0A1E3D', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="13" x2="12" y2="17" /><polyline points="9 16 12 19 15 16"/></svg>
                                                            DOC
                                                        </button>
                                                    )}
                                                </div>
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
                                    <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                                        {data.tpe_veriphone_serials.map((serial, index) => (
                                            <div key={`veri-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                    <input
                                                        className="create-input"
                                                        style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '6px', border: errors[`tpe_veriphone_serials.${index}`] ? '1px solid #ef4444' : '1px solid var(--border)' }}
                                                        type="text"
                                                        placeholder={`N° Série TPE Veriphone ${index + 1}`}
                                                        value={serial}
                                                        onChange={(e) => handleSerialChange('tpe_veriphone_serials', index, e.target.value)}
                                                    />
                                                    {serial && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDownloadClick(serial)}
                                                            title="Télécharger l'Accusé de Réception"
                                                            style={{ padding: '0.5rem 0.8rem', background: '#0A1E3D', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="13" x2="12" y2="17" /><polyline points="9 16 12 19 15 16"/></svg>
                                                            DOC
                                                        </button>
                                                    )}
                                                </div>
                                                {errors[`tpe_veriphone_serials.${index}`] && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors[`tpe_veriphone_serials.${index}`]}</span>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* STATION SOCLE — one per TPE */}
                            {(parseInt(data.nombre_de_tpe_android) > 0 || parseInt(data.nombre_de_tpe_veriphone) > 0) && (
                                <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                                    <div className="dash-card-header">
                                        <h3>STATION SOCLE — Numéros de Série ({data.socle_serials.length})</h3>
                                    </div>
                                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 1rem' }}>
                                        Un socle par TPE — renseignez le N° de série du socle associé à chaque TPE.
                                    </p>
                                    <div style={{ display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                                        {data.socle_serials.map((serial, index) => {
                                            // Determine label: first N are android, rest are veriphone
                                            const androidCount = parseInt(data.nombre_de_tpe_android) || 0;
                                            const isAndroid = index < androidCount;
                                            const tpeIndex = isAndroid ? index : index - androidCount;
                                            const tpeSerial = isAndroid
                                                ? (data.tpe_android_serials[tpeIndex] || `TPE Android ${tpeIndex + 1}`)
                                                : (data.tpe_veriphone_serials[tpeIndex] || `TPE Veriphone ${tpeIndex + 1}`);
                                            return (
                                                <div key={`socle-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                                    <label style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: '500' }}>
                                                        Socle pour {tpeSerial || (isAndroid ? `Android #${tpeIndex + 1}` : `Veriphone #${tpeIndex + 1}`)}
                                                    </label>
                                                    <input
                                                        className="create-input"
                                                        style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px' }}
                                                        type="text"
                                                        placeholder={`N° Série du Socle`}
                                                        value={serial}
                                                        onChange={(e) => handleSerialChange('socle_serials', index, e.target.value)}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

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

                                {data.SNTL && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600 }}>
                                            Code SNTL (7 caractères)
                                        </label>
                                        <input
                                            className="create-input"
                                            type="text"
                                            maxLength={7}
                                            placeholder="Ex: AB12345"
                                            value={data.sntl_code}
                                            onChange={(e) => setData('sntl_code', e.target.value.toUpperCase())}
                                            style={{ border: errors.sntl_code ? '1px solid #ef4444' : '1px solid var(--border)' }}
                                        />
                                        {errors.sntl_code && (
                                            <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.sntl_code}</span>
                                        )}
                                    </div>
                                )}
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
                </main>

            </div>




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
