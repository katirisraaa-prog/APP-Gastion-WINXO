import { useState, useCallback, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';

// Debounce helper
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

export default function Index({ stations, filters, stats }) {
    // Local state initialized from backend filters
    const [search, setSearch] = useState(filters?.search || '');
    const [filterStatus, setFilterStatus] = useState(filters?.status || 'all');

    const debouncedSearch = useDebounce(search, 300);

    // Fetch data using Inertia on filter change
    useEffect(() => {
        // Skip initial render effect if values match exactly
        if (debouncedSearch === filters?.search && filterStatus === filters?.status) {
            return;
        }

        router.get('/stations', {
            search: debouncedSearch,
            status: filterStatus
        }, {
            preserveState: true,
            preserveScroll: true,
            replace: true
        });
    }, [debouncedSearch, filterStatus]);

    const { data: stationList, links } = stations;
    const { totalStations, totalActive, totalTPE } = stats;

    return (
        <div className="station-list-page">
            <Head title="Stations TPE - Winxo" />

            {/* ── Navbar ── */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">TPE Dashboard</span>
                    </Link>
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
                            <span className="nav-stat-value nav-stat-yellow">{totalTPE}</span>
                            <span className="nav-stat-label">TPE</span>
                        </div>
                    </div>
                    <div className="navbar-actions">
                        <Link href="/formulaires" className="back-link" style={{ background: 'rgba(150, 193, 31, 0.15)', borderColor: 'rgba(150, 193, 31, 0.3)' }}>
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span>Formulaires</span>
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

            {/* ── Hero Section ── */}
            <header className="hero-section">
                <div className="hero-inner">
                    <div className="hero-content">
                        <h1 className="hero-title">
                            Gestion des Stations
                            <span className="hero-accent">TPE</span>
                        </h1>
                        <p className="hero-subtitle">
                            Tableau de bord pour le suivi et la gestion de vos terminaux de paiement
                        </p>
                        <Link href="/stations/create" className="add-station-btn" style={{ marginTop: '1rem' }}>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                            Ajouter une station
                        </Link>
                    </div>
                    <div className="hero-cards">
                        <div className="hero-card hero-card-green">
                            <div className="hero-card-icon-wrap">
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" /><path d="M13 9h4a2 2 0 0 1 2 2v10" /><path d="M19 9V7" /><path d="M7 10v1" /></svg>
                            </div>
                            <div>
                                <span className="hero-card-number">{totalStations}</span>
                                <span className="hero-card-label">Stations</span>
                            </div>
                        </div>
                        <div className="hero-card hero-card-blue">
                            <div className="hero-card-icon-wrap">
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                            </div>
                            <div>
                                <span className="hero-card-number">{totalActive}</span>
                                <span className="hero-card-label">Opérationnelles</span>
                            </div>
                        </div>
                        <div className="hero-card hero-card-yellow">
                            <div className="hero-card-icon-wrap">
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                            </div>
                            <div>
                                <span className="hero-card-number">{totalTPE}</span>
                                <span className="hero-card-label">TPE installés</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="hero-wave">
                    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
                        <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />
                    </svg>
                </div>
            </header>

            {/* ── Search & Filter Bar ── */}
            <section className="filter-section">
                <div className="filter-inner">
                    <div className="search-wrapper">
                        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou code SAP..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="search-input"
                        />
                        {search && (
                            <button className="clear-btn" onClick={() => setSearch('')}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                    <div className="filter-pills">
                        <button
                            className={`pill ${filterStatus === 'all' ? 'pill-active' : ''}`}
                            onClick={() => setFilterStatus('all')}
                        >
                            Toutes ({totalStations})
                        </button>
                        <button
                            className={`pill ${filterStatus === 'active' ? 'pill-active pill-green' : ''}`}
                            onClick={() => setFilterStatus('active')}
                        >
                            Actives ({totalActive})
                        </button>
                        <button
                            className={`pill ${filterStatus === 'inactive' ? 'pill-active pill-orange' : ''}`}
                            onClick={() => setFilterStatus('inactive')}
                        >
                            Inactives ({totalStations - totalActive})
                        </button>
                    </div>
                    <span className="result-count">{stations.total} résultats trouvés</span>
                </div>
            </section>

            {/* ── Station Grid ── */}
            <section className="grid-section">
                <div className="station-grid">
                    {stationList.map((station) => (
                        <Link
                            href={`/stations/${station.numero}`}
                            key={station.numero}
                            className="station-card"
                        >
                            <div className="card-accent-bar"></div>
                            <div className="card-header">
                                <span className="card-code">{station.code_sap}</span>
                                <span className={`card-status ${station.statut_de_la_station === 'Opérationnelle' ? 'status-active' : 'status-inactive'}`}>
                                    <span className="status-dot"></span>
                                    {station.statut_de_la_station === 'Opérationnelle' ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            <h3 className="card-name">{station.nom_station}</h3>
                            <div className="card-badges">
                                <span className={`badge ${station.fusion_installe === 'Oui' ? 'badge-green' : 'badge-muted'}`}>
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        {station.fusion_installe === 'Oui'
                                            ? <path d="M20 6 9 17l-5-5" />
                                            : <path d="M18 6 6 18M6 6l12 12" />}
                                    </svg>
                                    Fusion
                                </span>
                                <span className={`badge ${station.telejaugeage_installe === 'Oui' ? 'badge-blue' : 'badge-muted'}`}>
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        {station.telejaugeage_installe === 'Oui'
                                            ? <path d="M20 6 9 17l-5-5" />
                                            : <path d="M18 6 6 18M6 6l12 12" />}
                                    </svg>
                                    Téléjaugeage
                                </span>
                            </div>
                            <div className="card-footer">
                                <div className="tpe-info-group" style={{ display: 'flex', gap: '2rem' }}>
                                    <div className="tpe-info">
                                        <span className="tpe-count">{station.nombre_de_tpe_installes || 0}</span>
                                        <span className="tpe-label">TPE</span>
                                    </div>
                                    <div className="tpe-info">
                                        <span className="tpe-count" style={{ color: '#0099D3' }}>{station.SNTR || 0}</span>
                                        <span className="tpe-label">SNTR</span>
                                    </div>
                                </div>
                                <div className="card-detail-labels">
                                    <span className="detail-chip">{station.nombre_de_tpe_android || 0} Android</span>
                                    <span className="detail-chip">{station.nombre_de_tpe_veriphone || 0} Veriphone</span>
                                </div>
                                <span className="card-arrow">
                                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M5 12h14M12 5l7 7-7 7" />
                                    </svg>
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ── Pagination ── */}
            {stations.links && stations.links.length > 3 && (
                <section className="pagination-section">
                    <div className="pagination">
                        {stations.links.map((link, k) => {
                            if (link.url === null) {
                                return (
                                    <div
                                        key={k}
                                        className="pagination-disabled"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                );
                            }

                            return (
                                <Link
                                    key={k}
                                    className={`pagination-link ${link.active ? 'pagination-active' : ''}`}
                                    href={link.url}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            );
                        })}
                    </div>
                </section>
            )}

            {stationList.length === 0 && (
                <div className="empty-state">
                    <h3>Aucune station trouvée</h3>
                    <p>Aucun résultat pour « {search} »</p>
                    <button className="empty-btn" onClick={() => { setSearch(''); setFilterStatus('all'); }}>
                        Réinitialiser les filtres
                    </button>
                </div>
            )}

            {/* ── Footer ── */}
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
