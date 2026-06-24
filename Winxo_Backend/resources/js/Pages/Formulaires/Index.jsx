import {useState , useMemo} from 'react';
import { Head, Link } from '@inertiajs/react';
import UserDropdown from '@/Components/UserDropdown';
import Sidebar from '@/Components/Sidebar';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';


export default function Index({ deliveries , stats}) {
    const getStatusInfo = (delivery) => {
        if (delivery.livraison_confirmee === 'Oui') {
            return { label: 'Confirmé', className: 'form-status-confirmed' };
        } else if (delivery.livraison_confirmee === 'Non') {
            return { label: 'Refusé', className: 'form-status-refused' };
        }
        return { label: 'En attente', className: 'form-status-pending' };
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
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Head title="Formulaires - Winxo TPE" />

            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                    </Link>
                        <span className="brand-text">Winxo</span>
                        <span className="brand-divider">|</span>
                        <span 
                            className="brand-sub"
                            onClick={() => {
                                console.log("Toggle cliquée ! etat actuel: " , isSidebarCollapsed);
                                setIsSidebarCollapsed(!isSidebarCollapsed);
                            }}
                            style = {{cursor : 'pointer' , userSelect: 'none'}}
                        >
                            Formulaires TPE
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
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            <span>Stations</span>
                        </Link>
                    </div>
                    <div className='navbar-actions'>
                        <UserDropdown/>

                    </div>
                </div>
            </nav>

            {/* Hero */}
            <div className="app-layout">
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
                    <section className="hero-section" style={{ paddingBottom: '2rem', backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                        <div className="hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                            <div>
                                <h1 className="hero-title">
                                    Formulaires de <span className="hero-accent">Livraison</span>
                                </h1>
                                <p className="hero-subtitle">Gérez les formulaires de confirmation de livraison TPE</p>
                            </div>
                            <div className="hero-cards">
                                <div className="hero-card hero-card-green">
                                    <div className="hero-card-icon-wrap">
                                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <span className="hero-card-number">{deliveries.length}</span>
                                        <span className="hero-card-label">Total</span>
                                    </div>
                                </div>
                                <div className="hero-card hero-card-blue">
                                    <div className="hero-card-icon-wrap">
                                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <span className="hero-card-number">
                                            {deliveries.filter(d => d.livraison_confirmee === 'Oui').length}
                                        </span>
                                        <span className="hero-card-label">Confirmés</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="hero-wave">
                            <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
                                <path fill="var(--bg)" d="M0,64L48,58.7C96,53,192,43,288,42.7C384,43,480,53,576,58.7C672,64,768,64,864,56C960,48,1056,32,1152,26.7C1248,21,1344,27,1392,29.3L1440,32L1440,80L1392,80C1344,80,1248,80,1152,80C1056,80,960,80,864,80C768,80,672,80,576,80C480,80,384,80,288,80C192,80,96,80,48,80L0,80Z" />
                            </svg>
                        </div>
                    </section>

                    {/* Actions */}
                    <div className="grid-section" style={{ paddingBottom: '0' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <Link href="/formulaires/create" className="add-station-btn">
                                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                                Nouveau formulaire
                            </Link>
                        </div>
                    </div>

                    {/* List */}
                    <div className="grid-section" style={{ flex: 1 }}>
                        {deliveries.length === 0 ? (
                            <div className="empty-state">
                                <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" style={{ marginBottom: '1rem' }}>
                                    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3>Aucun formulaire</h3>
                                <p>Créez votre premier formulaire de livraison TPE</p>
                                <Link href="/formulaires/create" className="empty-btn">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 5v14M5 12h14" />
                                    </svg>
                                    Créer un formulaire
                                </Link>
                            </div>
                        ) : (
                            <div className="formulaire-grid">
                                {deliveries.map((delivery) => {
                                    const statusInfo = getStatusInfo(delivery);
                                    return (
                                        <div key={delivery.id} className="station-card">
                                            <div className="card-accent-bar" />
                                            <div className="card-header">
                                                <span className="card-code">{delivery.code_sap}</span>
                                                <span className={`card-status ${statusInfo.className}`}>
                                                    <span className="status-dot" />
                                                    {statusInfo.label}
                                                </span>
                                            </div>
                                            <div className="card-name">{delivery.superviseur}</div>
                                            <div className="card-badges">
                                                <span className={`badge ${delivery.technology_type === 'TPE' ? (delivery.type_tpe === 'Android' ? 'badge-green' : 'badge-blue') : (delivery.technology_type === 'SIM' ? 'badge-purple' : 'badge-orange')}`}>
                                                    {delivery.technology_type === 'TPE' ? delivery.type_tpe : delivery.technology_type}
                                                </span>
                                                {delivery.livraison_confirmee && (
                                                    <span className={`badge ${delivery.livraison_confirmee === 'Oui' ? 'badge-green' : 'badge-muted'}`}>
                                                        Livraison: {delivery.livraison_confirmee}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="card-footer">
                                                <span className="detail-chip" style={{ background: 'rgba(150, 193, 31, 0.1)', color: '#5a8a0a' }}>
                                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.3rem', display: 'inline' }}>
                                                        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                    </svg>
                                                    Email envoyé
                                                </span>
                                                <span className="detail-chip" style={{ marginLeft: 'auto' }}>
                                                    {new Date(delivery.created_at).toLocaleDateString('fr-FR')}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            

            <footer className="site-footer">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                        Winxo Group
                    </div>
                    <p>© 2026 — Gestion des Formulaires TPE</p>
                </div>
            </footer>
        </div>
    );
}
