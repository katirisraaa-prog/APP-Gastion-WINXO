import { useState , useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Select from 'react-select';
import UserDropdown from '@/Components/UserDropdown';
import Sidebar from '@/Components/Sidebar';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';

export default function Create({ stations, stats }) {
    const { data, setData, post, processing, errors } = useForm({
        id_station: '',
        num_appel: '',
        sim_serie: '',
        operator: 'IAM',
    });

    const handleSubmit = () => {
        post('/sims');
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
    const { totalStations, totalActive, totalInactive } = stats;



    return (
        <div className="station-list-page">
            <Head title="Nouvelle SIM - Winxo" />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/sims" className="navbar-brand">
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
                            Nouvelle SIM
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
                        <Link href="/sims" className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Toutes les SIMs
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
                                <div className="dash-hero-code">Création d'une nouvelle SIM</div>
                                <h1 className="dash-hero-title">Ajouter une SIM</h1>
                                <span className="dash-status-pill pill-op">
                                    <span className="status-dot"></span>
                                    Nouveau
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
                            {/* Station */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Station</h3>
                                </div>
                                <Select
                                    placeholder="-- Sélectionner une station --"
                                    options={stations.map((station) => ({
                                        value: station.numero,
                                        label: `${station.code_sap} - ${station.nom_station}`
                                    }))}
                                    value={
                                        data.id_station
                                            ? {
                                                value: data.id_station,
                                                label: (() => { const s = stations.find(s => String(s.numero) === String(data.id_station)); return s ? `${s.code_sap} - ${s.nom_station}` : ''; })()
                                            }
                                            : null
                                    }
                                    onChange={(option) => setData('id_station', option ? String(option.value) : '')}
                                    isClearable
                                    isSearchable
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                />
                                {errors.id_station && <span className="field-error">{errors.id_station}</span>}
                            </div>

                            {/* N° Appel */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>N° Appel</h3>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'stretch' }}>
                                    <span style={{ 
                                        backgroundColor: '#f3f4f6', 
                                        padding: '0.75rem 1rem', 
                                        border: '1px solid #d1d5db', 
                                        borderRight: 'none', 
                                        borderRadius: '6px 0 0 6px',
                                        color: '#4b5563',
                                        fontWeight: '500',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}>
                                        +212
                                    </span>
                                    <input
                                        className="create-input"
                                        style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, flex: 1, margin: 0 }}
                                        type="text"
                                        value={data.num_appel}
                                        onChange={(e) => setData('num_appel', e.target.value)}
                                    />
                                </div>
                                {errors.num_appel && <span className="field-error">{errors.num_appel}</span>}
                            </div>

                            {/* N° Série SIM */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>N° Série SIM</h3>
                                </div>
                                <input
                                    className="create-input"
                                    type="text"
                                    value={data.sim_serie}
                                    onChange={(e) => setData('sim_serie', e.target.value)}
                                />
                                {errors.sim_serie && <span className="field-error">{errors.sim_serie}</span>}
                            </div>

                            {/* Opérateur */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Opérateur</h3>
                                </div>
                                <select
                                    className="dash-select"
                                    value={data.operator}
                                    onChange={(e) => setData('operator', e.target.value)}
                                >
                                    <option value="IAM">IAM</option>
                                    <option value="ORANGE">ORANGE</option>
                                    <option value="INWI">INWI</option>
                                </select>
                                {errors.operator && <span className="field-error">{errors.operator}</span>}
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
                                {processing ? 'Enregistrement en cours...' : 'Enregistrer la SIM'}
                            </button>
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
                    <Link href="/sims" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo</p>
                </div>
            </footer>
        </div>
    );
}
