import { useState, useEffect,useMemo } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Select from 'react-select';
import UserDropdown from '@/Components/UserDropdown';
import Sidebar from '@/Components/Sidebar';
import '../../../css/app.css';

export default function Create({ stations, logs = [] , stats}) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        technology: '',
        item_id: '',
        new_station_id: '',
    });

    const [items, setItems] = useState([]);
    const [loadingItems, setLoadingItems] = useState(false);

    useEffect(() => {
        if (data.technology) {
            setLoadingItems(true);
            setItems([]);
            setData('item_id', '');
            
            fetch(`/transferts/items?technology=${data.technology}`)
                .then(res => res.json())
                .then(data => {
                    setItems(data);
                    setLoadingItems(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoadingItems(false);
                });
        } else {
            setItems([]);
            setData('item_id', '');
        }
    }, [data.technology]);

    const selectedItem = items.find(i => String(i.id) === String(data.item_id));

    const handleSubmit = () => {
        post('/transferts', {
            onSuccess: () => {
                reset('item_id', 'new_station_id');
                // Optionally re-fetch items or wait for user action
            }
        });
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
    const { totalStations, totalActive , totalInactive } = stats;

    return (
        <div className="station-list-page">
            <Head title="Nouveau Transfert - Winxo" />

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
                            Nouveau Transfert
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
                        <Link href="/stations" className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Retour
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
                                <div className="dash-hero-code">Gestion du Matériel</div>
                                <h1 className="dash-hero-title">Transférer une Technologie</h1>
                                <span className="dash-status-pill pill-op">
                                    <span className="status-dot"></span>
                                    Transfert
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

                        {flash?.success && (
                            <div className="flash-success" style={{ padding: '15px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px', marginBottom: '20px' }}>
                                {flash.success}
                            </div>
                        )}

                        <div className="dash-grid">
                            {/* Technologie */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Technologie</h3>
                                </div>
                                <Select
                                    placeholder="-- Sélectionner --"
                                    options={[
                                        { value: 'TPE', label: 'TPE' },
                                        { value: 'Fusion', label: 'Fusion' },
                                        { value: 'SIM', label: 'SIM' },
                                    ]}
                                    value={data.technology ? { value: data.technology, label: data.technology } : null}
                                    onChange={(option) => setData('technology', option ? option.value : '')}
                                    isClearable
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                />
                                {errors.technology && <span className="field-error">{errors.technology}</span>}
                            </div>

                            {/* Équipement */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Équipement (N° Série)</h3>
                                </div>
                                <Select
                                    placeholder={loadingItems ? 'Chargement...' : '-- Sélectionner un équipement --'}
                                    options={items.map((item) => ({
                                        value: String(item.id),
                                        label: `${item.serial || item.id} (Station: ${item.station?.code_sap || 'Inconnue'})`
                                    }))}
                                    value={selectedItem ? {
                                        value: String(selectedItem.id),
                                        label: `${selectedItem.serial || selectedItem.id} (Station: ${selectedItem.station?.code_sap || 'Inconnue'})`
                                    } : null}
                                    onChange={(option) => setData('item_id', option ? option.value : '')}
                                    isDisabled={!data.technology || loadingItems}
                                    isClearable
                                    isSearchable
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                />
                                {errors.item_id && <span className="field-error">{errors.item_id}</span>}
                            </div>

                            {/* Station Actuelle (Lecture Seule) */}
                            <div className="dash-card">
                                <div className="dash-card-header" style={{ opacity: 0.7 }}>
                                    <h3>Station Actuelle</h3>
                                </div>
                                <div style={{ padding: '12px', background: '#e9ecef', borderRadius: '4px', border: '1px solid #ced4da', minHeight: '42px', color: '#495057', fontSize: '15px' }}>
                                    {selectedItem ? (
                                        <span>
                                            {selectedItem.station?.code_sap} - {selectedItem.station?.nom_station}
                                        </span>
                                    ) : (
                                        <span style={{ fontStyle: 'italic', color: '#6c757d' }}>Aucun équipement sélectionné</span>
                                    )}
                                </div>
                            </div>

                            {/* Nouvelle Station */}
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>Nouvelle Station Destination</h3>
                                </div>
                                <Select
                                    placeholder="-- Sélectionner une station --"
                                    options={stations.map((station) => ({
                                        value: station.numero,
                                        label: `${station.code_sap} - ${station.nom_station}`
                                    }))}
                                    value={
                                        stations.find(s => String(s.numero) === String(data.new_station_id))
                                            ? {
                                                value: data.new_station_id,
                                                label: `${stations.find(s => String(s.numero) === String(data.new_station_id)).code_sap} - ${stations.find(s => String(s.numero) === String(data.new_station_id)).nom_station}`
                                            }
                                            : null
                                    }
                                    onChange={(option) => setData('new_station_id', option ? String(option.value) : '')}
                                    isDisabled={!selectedItem}
                                    isClearable
                                    isSearchable
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                />
                                {errors.new_station_id && <span className="field-error">{errors.new_station_id}</span>}
                            </div>
                        </div>

                        {/* Submit Row */}
                        <div className="save-row">
                            <button
                                className="save-btn"
                                onClick={handleSubmit}
                                disabled={processing || !data.item_id || !data.new_station_id}
                                style={{ opacity: (processing || !data.item_id || !data.new_station_id) ? 0.7 : 1 }}
                            >
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                                {processing ? 'Transfert en cours...' : 'Effectuer le Transfert'}
                            </button>
                            {Object.keys(errors).length > 0 && (
                                <span className="field-error" style={{ marginLeft: '1rem' }}>
                                    Veuillez corriger les erreurs ci-dessus
                                </span>
                            )}
                        </div>

                        {/* Transfer History Log */}
                        <div style={{ marginTop: '2.5rem' }}>
                            <div className="dash-card">
                                <div className="dash-card-header">
                                    <h3>📋 Historique des Transferts</h3>
                                </div>
                                <div className="stations-table-wrap" style={{ position: 'relative', overflow: 'hidden' }}>
                                    {/* Removed watermark div */}
                                    <table className="stations-table">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Technologie</th>
                                                <th>N° Série</th>
                                                <th>Ancienne Station</th>
                                                <th>Nouvelle Station</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {logs.length > 0 ? (
                                                logs.map((log) => (
                                                    <tr key={log.id}>
                                                        <td style={{ whiteSpace: 'nowrap' }}>{log.date}</td>
                                                        <td>
                                                            <span className={`table-badge ${
                                                                log.technology === 'TPE' ? 'table-badge-blue' :
                                                                log.technology === 'Fusion' ? 'table-badge-green' :
                                                                'table-badge-yellow'
                                                            }`}>
                                                                {log.technology}
                                                            </span>
                                                        </td>
                                                        <td>{log.serial}</td>
                                                        <td className="table-station-name">{log.old_station}</td>
                                                        <td className="table-station-name">{log.new_station}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-8 text-gray-500">Aucun transfert enregistré.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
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
