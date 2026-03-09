import { useState, useCallback, useEffect, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PieChart } from '@mui/x-charts/PieChart';
import { BarChart } from '@mui/x-charts/BarChart';

// Debounce helper
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

export default function Index({ stations, filters, stats, stationTypes, chartData }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [filterStatus, setFilterStatus] = useState(filters?.status || 'all');
    const [filterType, setFilterType] = useState(filters?.type || 'all');
    const [sortBy, setSortBy] = useState(filters?.sort_by || '');
    const [sortDir, setSortDir] = useState(filters?.sort_dir || 'asc');
    const [tpeMin, setTpeMin] = useState(filters?.tpe_min || '');
    const [veriphoneMin, setVeriphoneMin] = useState(filters?.veriphone_min || '');
    const [sntlFilter, setSntlFilter] = useState(filters?.sntl_filter || 'all');

    const debouncedSearch = useDebounce(search, 300);
    const debouncedTpeMin = useDebounce(tpeMin, 400);
    const debouncedVeriphoneMin = useDebounce(veriphoneMin, 400);


    useEffect(() => {
        if (
            debouncedSearch === filters?.search &&
            filterStatus === filters?.status &&
            filterType === filters?.type &&
            sortBy === filters?.sort_by &&
            sortDir === filters?.sort_dir &&
            debouncedTpeMin === (filters?.tpe_min || '') &&
            debouncedVeriphoneMin === (filters?.veriphone_min || '') &&
            sntlFilter === (filters?.sntl_filter || 'all')
        ) return;

        router.get('/stations', {
            search: debouncedSearch,
            status: filterStatus,
            type: filterType,
            sort_by: sortBy,
            sort_dir: sortDir,
            tpe_min: debouncedTpeMin,
            veriphone_min: debouncedVeriphoneMin,
            sntl_filter: sntlFilter,
        }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [debouncedSearch, filterStatus, filterType, sortBy, sortDir, debouncedTpeMin, debouncedVeriphoneMin, sntlFilter]);

    const { data: stationList, links } = stations;
    const { totalStations, totalActive, totalTPE } = stats;

    // Sort click handler: asc → desc → reset
    const handleSort = (col) => {
        if (sortBy === col) {
            if (sortDir === 'asc') { setSortDir('desc'); }
            else { setSortBy(''); setSortDir('asc'); }
        } else {
            setSortBy(col);
            setSortDir('asc');
        }
    };

    const sortArrow = (col) => {
        if (sortBy !== col) return <span className="sort-arrow">↕</span>;
        return <span className="sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>;
    };

    // Chart data
    const pieData = useMemo(() => [
        { id: 0, value: chartData.totalAndroid, label: 'Android', color: '#96C11F' },
        { id: 1, value: chartData.totalVeriphone, label: 'Veriphone', color: '#FED300' },
    ], [chartData]);

    const barData = useMemo(() => ({
        categories: chartData.byType.map(t => t.type),
        total: chartData.byType.map(t => t.count),
        active: chartData.byType.map(t => t.active),
    }), [chartData]);

    return (
        <div className="station-list-page">
            <Head title="Stations TPE - Winxo" />

            {/* ── Navbar ── */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Services Stations Dashboard</span>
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
                        <Link href="/profile" className="back-link" style={{ background: 'rgba(0, 153, 211, 0.15)', borderColor: 'rgba(0, 153, 211, 0.3)' }}>
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>Profil</span>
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
            <header className="hero-section" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="hero-content">
                        <h1 className="hero-title" >
                            Gestion de parc des <br /> stations-service <span className="hero-accent">Winxo</span>
                        </h1>
                        <p className="hero-subtitle">
                            Suivi du déploiement des Services Winxo
                        </p>
                        <Link href="/stations/create" className="add-station-btn" style={{ marginTop: '1rem' }}>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                            Ajouter une station
                        </Link>
                        <a href={`/stations/export?search=${encodeURIComponent(search)}&status=${filterStatus}&type=${encodeURIComponent(filterType)}&sort_by=${sortBy}&sort_dir=${sortDir}&tpe_min=${tpeMin}&veriphone_min=${veriphoneMin}&sntl_filter=${sntlFilter}`} className="add-station-btn" style={{ marginTop: '1rem', background: 'linear-gradient(135deg, #0099D3, #00b3f0)', boxShadow: '0 4px 16px rgba(0, 153, 211, 0.25)', textDecoration: 'none', marginLeft: '1rem' }}>
                            <svg viewBox="0 0 24 24" width="15" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                            </svg>
                            Export Excel
                        </a>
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

            {/* ── Dashboard Content ── */}
            <section className="grid-section">

                {/* ── Charts ── */}
                <div className="charts-section">
                    <div className="chart-card">
                        <div className="chart-card-header">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--green)" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                            <h3>Distribution des TPE</h3>
                        </div>
                        <div className="chart-wrapper">
                            {(pieData[0].value > 0 || pieData[1].value > 0) ? (
                                <PieChart
                                    series={[{
                                        data: pieData,
                                        highlightScope: { fade: 'global', highlight: 'item' },
                                        innerRadius: 40,
                                        paddingAngle: 2,
                                        cornerRadius: 4,
                                    }]}
                                    width={380}
                                    height={260}
                                />
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Aucune donnée</p>
                            )}
                        </div>
                    </div>
                    <div className="chart-card">
                        <div className="chart-card-header">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--blue)" strokeWidth="2"><path d="M3 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" /><path d="M13 9h4a2 2 0 0 1 2 2v10" /></svg>
                            <h3>Stations par type</h3>
                        </div>
                        <div className="chart-wrapper">
                            {barData.categories.length > 0 ? (
                                <BarChart
                                    xAxis={[{ scaleType: 'band', data: barData.categories }]}
                                    series={[
                                        { data: barData.total, label: 'Total', color: '#0099D3' },
                                        { data: barData.active, label: 'Actives', color: '#96C11F' },
                                    ]}
                                    width={380}
                                    height={260}
                                />
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Aucune donnée</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Filters Bar ── */}
                <div className="filters-bar">
                    <div className="filter-search-wrap">
                        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou code SAP..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="filter-search-input"
                        />
                    </div>
                    <div className="filter-group">
                        <span className="filter-label">Type</span>
                        <select className="filter-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                            <option value="all">Tous</option>
                            {stationTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="filter-group">
                        <span className="filter-label">Statut</span>
                        <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                            <option value="all">Tous</option>
                            <option value="active">Opérationnelle</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <span className="filter-label">TPE ≥</span>
                        <input type="number" className="filter-number" value={tpeMin} onChange={(e) => setTpeMin(e.target.value)} placeholder="0" min="0" />
                    </div>
                    <div className="filter-group">
                        <span className="filter-label">Veriphone ≥</span>
                        <input type="number" className="filter-number" value={veriphoneMin} onChange={(e) => setVeriphoneMin(e.target.value)} placeholder="0" min="0" />
                    </div>
                    <div className="filter-group">
                        <span className="filter-label">SNTL</span>
                        <select className="filter-select" value={sntlFilter} onChange={(e) => setSntlFilter(e.target.value)}>
                            <option value="all">Tous</option>
                            <option value="oui">Active</option>
                            <option value="non">Inactive</option>
                        </select>
                    </div>
                    <span className="result-count">{stations.total} résultats</span>
                </div>

                {/* ── Data Table ── */}
                <div className="stations-table-wrap" style={{ position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', bottom: '10px', right: '20px', width: '120px', height: '120px', backgroundImage: 'url(/images/winxo-logo.png)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', opacity: 0.08, pointerEvents: 'none', zIndex: 2 }} />
                    <table className="stations-table">
                        <thead>
                            <tr>
                                <th className={`th-sortable ${sortBy === 'code_sap' ? 'th-sort-active' : ''}`} onClick={() => handleSort('code_sap')}>
                                    Code SAP {sortArrow('code_sap')}
                                </th>
                                <th>Nom de station</th>
                                <th>Type</th>
                                <th>Statut</th>
                                <th>Fusion</th>
                                <th>Téléjaugeage</th>
                                <th>Fidélité</th>
                                <th className={`th-sortable ${sortBy === 'tpe_total' ? 'th-sort-active' : ''}`} onClick={() => handleSort('tpe_total')}>
                                    TPE Total {sortArrow('tpe_total')}
                                </th>
                                <th className={`th-sortable ${sortBy === 'nombre_de_tpe_android' ? 'th-sort-active' : ''}`} onClick={() => handleSort('nombre_de_tpe_android')}>
                                    Android {sortArrow('nombre_de_tpe_android')}
                                </th>
                                <th className={`th-sortable ${sortBy === 'nombre_de_tpe_veriphone' ? 'th-sort-active' : ''}`} onClick={() => handleSort('nombre_de_tpe_veriphone')}>
                                    Veriphone {sortArrow('nombre_de_tpe_veriphone')}
                                </th>
                                <th className={`th-sortable ${sortBy === 'SNTL' ? 'th-sort-active' : ''}`} onClick={() => handleSort('SNTL')}>
                                    SNTL {sortArrow('SNTL')}
                                </th>
                                <th>SIMs</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stationList.map((station) => (
                                <tr key={station.numero} onClick={() => router.get(`/stations/${station.numero}`)}>
                                    <td className="table-code">{station.code_sap}</td>
                                    <td className="table-station-name">{station.nom_station}</td>
                                    <td>
                                        <span className="table-badge table-badge-blue">{station.type_station || '—'}</span>
                                    </td>
                                    <td>
                                        <span className={`table-badge ${station.statut_de_la_station === 'Opérationnelle' ? 'table-badge-green' : 'table-badge-red'}`}>
                                            <span className="status-dot"></span>
                                            {station.statut_de_la_station === 'Opérationnelle' ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/fusions?station_id=${station.numero}`)}
                                            className={`btn-table-action ${station.fusion_installe === 'Oui'
                                                    ? 'btn-table-action-green'
                                                    : 'btn-table-action-muted'
                                                }`}
                                            title="Voir Fusions"
                                        >
                                            {station.fusion_installe === 'Oui' ? '✓' : '✗'}
                                        </button>
                                    </td>
                                    <td>
                                        <span className={`table-badge ${station.telejaugeage_installe === 'Oui' ? 'table-badge-green' : 'table-badge-muted'}`}>
                                            {station.telejaugeage_installe === 'Oui' ? '✓' : '✗'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`table-badge ${station.fidelite === 'OUI' ? 'table-badge-green' : 'table-badge-muted'}`}>
                                            {station.fidelite === 'OUI' ? '✓' : '✗'}
                                        </span>
                                    </td>
                                    <td className="table-num" onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/tpes?station_id=${station.numero}`)}
                                            className="btn-table-action"
                                            title="Voir TPEs"
                                        >
                                            {(station.nombre_de_tpe_android || 0) + (station.nombre_de_tpe_veriphone || 0)} TPE
                                        </button>
                                    </td>
                                    <td className="table-num table-num-green">{station.nombre_de_tpe_android || 0}</td>
                                    <td className="table-num table-num-yellow">{station.nombre_de_tpe_veriphone || 0}</td>
                                    <td>
                                        <span className={`table-badge ${station.SNTL ? 'table-badge-green' : 'table-badge-muted'}`}>
                                            {station.SNTL ? '✓' : '✗'}
                                        </span>
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/sims?station_id=${station.numero}`)}
                                            className="btn-table-action"
                                            title="Voir SIMs"
                                        >
                                            SIMs
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* ── Pagination ── */}
                {
                    stations.links && stations.links.length > 3 && (
                        <section className="pagination-section">
                            <div className="pagination">
                                {stations.links.map((link, k) => {
                                    if (link.url === null) {
                                        return (
                                            <div key={k} className="pagination-disabled" dangerouslySetInnerHTML={{ __html: link.label }} />
                                        );
                                    }
                                    return (
                                        <Link key={k} className={`pagination-link ${link.active ? 'pagination-active' : ''}`} href={link.url} dangerouslySetInnerHTML={{ __html: link.label }} />
                                    );
                                })}
                            </div>
                        </section>
                    )
                }

                {
                    stationList.length === 0 && (
                        <div className="empty-state">
                            <h3>Aucune station trouvée</h3>
                            <p>Aucun résultat pour les filtres appliqués</p>
                            <button className="empty-btn" onClick={() => { setSearch(''); setFilterStatus('all'); setFilterType('all'); setTpeMin(''); setVeriphoneMin(''); setSntlFilter('all'); }}>
                                Réinitialiser les filtres
                            </button>
                        </div>
                    )
                }
            </section >

            {/* ── Footer ── */}
            < footer className="site-footer" >
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo </p>
                </div>
            </footer >
        </div >
    );
}
