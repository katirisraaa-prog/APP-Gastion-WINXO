import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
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

export default function Index({ stations, filters, stats, stationTypes, operators, chartData }) {
    const { flash } = usePage().props;

    // Auto-download Accusé de Réception when a new station is created with TPEs
    useEffect(() => {
        if (flash?.new_station_id) {
            window.open(`/stations/${flash.new_station_id}/accuse-reception`, '_blank');
        }
    }, [flash?.new_station_id]);
    const [search, setSearch] = useState(filters?.search || '');
    const [filterStatus, setFilterStatus] = useState(filters?.status || 'all');
    const [filterType, setFilterType] = useState(filters?.type || 'all');
    const [sortBy, setSortBy] = useState(filters?.sort_by || '');
    const [sortDir, setSortDir] = useState(filters?.sort_dir || 'asc');
    const [tpeMin, setTpeMin] = useState(filters?.tpe_min || '');
    const [veriphoneMin, setVeriphoneMin] = useState(filters?.veriphone_min || '');
    const [sntlFilter, setSntlFilter] = useState(filters?.sntl_filter || 'all');
    const [operateurFilter, setOperateurFilter] = useState(filters?.operateur_filter || 'all');

    const allColumns = {
        code_sap: true,
        nom_station: true,
        type_station: true,
        statut_de_la_station: true,
        fusion_installe: true,
        peplink: true,
        fibre_optique: true,
        telejaugeage_installe: true,
        fidelite: true,
        tpe_total: true,
        nombre_de_tpe_android: true,
        nombre_de_tpe_veriphone: false,
        SNTL: true,
        sims: true,
        onduleur: true,
        socle: true,
    };
    const [visibleColumns, setVisibleColumns] = useState(allColumns);
    const [showColumnMenu, setShowColumnMenu] = useState(false);
    const [activePreset, setActivePreset] = useState(null);

    const columnLabels = {
        code_sap: 'Code SAP',
        nom_station: 'Nom de station',
        type_station: 'Type',
        statut_de_la_station: 'Statut',
        fusion_installe: 'Fusion',
        peplink: 'Peplink',
        fibre_optique: 'Fibre Optique',
        telejaugeage_installe: 'Téléjaugeage',
        fidelite: 'Fidélité',
        tpe_total: 'TPE Total',
        nombre_de_tpe_android: 'Android',
        nombre_de_tpe_veriphone: 'Veriphone',
        SNTL: 'SNTL',
        sims: 'SIMs',
        onduleur: 'Onduleur',
        socle: 'Socle',
    };

    const presets = {
        reseau: {
            label: 'TPE',
            hide: ['fusion_installe', 'peplink', 'fibre_optique', 'sims', 'onduleur'],
        },
        all: {
            label: 'Tout',
            hide: [],
        },
        tpe: {
            label: 'Réseau',
            hide: ['tpe_total', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'socle'],
        },
    };

    const applyPreset = (key) => {
        setActivePreset(key);
        const preset = presets[key];
        const newCols = {};
        Object.keys(allColumns).forEach(col => {
            newCols[col] = !preset.hide.includes(col);
        });
        setVisibleColumns(newCols);
    };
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
            sntlFilter === (filters?.sntl_filter || 'all') &&
            operateurFilter === (filters?.operateur_filter || 'all')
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
            operateur_filter: operateurFilter,
        }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, [debouncedSearch, filterStatus, filterType, sortBy, sortDir, debouncedTpeMin, debouncedVeriphoneMin, sntlFilter, operateurFilter]);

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

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        }
        if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [menuOpen]);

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
                        {/* ── Menu Dropdown ── */}
                        <div className="nav-menu-wrap" ref={menuRef}>
                            <button
                                className={`nav-menu-trigger ${menuOpen ? 'nav-menu-trigger-open' : ''}`}
                                onClick={() => setMenuOpen(v => !v)}
                                aria-expanded={menuOpen}
                            >
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="3" y1="12" x2="21" y2="12" />
                                    <line x1="3" y1="18" x2="21" y2="18" />
                                </svg>
                                Menu
                                <svg className={`nav-menu-chevron ${menuOpen ? 'nav-menu-chevron-up' : ''}`} viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </button>

                            {menuOpen && (
                                <div className="nav-menu-dropdown" role="menu">
                                    <div className="nav-menu-grid">
                                        {/* Équipements group */}
                                        <div className="nav-menu-group">
                                            <p className="nav-menu-group-label">Équipements</p>
                                            <Link href="/sims" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                                <div className="nav-menu-item-icon" style={{ background: 'rgba(0,153,211,0.1)', color: '#0099D3' }}>
                                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></svg>
                                                </div>
                                                <div>
                                                    <div className="nav-menu-item-title">SIMs</div>
                                                    <div className="nav-menu-item-desc">Cartes SIM par opérateur</div>
                                                </div>
                                            </Link>
                                            <Link href="/tpes" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                                <div className="nav-menu-item-icon" style={{ background: 'rgba(150,193,31,0.1)', color: '#96C11F' }}>
                                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                                                </div>
                                                <div>
                                                    <div className="nav-menu-item-title">TPEs</div>
                                                    <div className="nav-menu-item-desc">Terminaux de paiement installés</div>
                                                </div>
                                            </Link>
                                            <Link href="/fusions" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                                <div className="nav-menu-item-icon" style={{ background: 'rgba(254,211,0,0.15)', color: '#c59d00' }}>
                                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                                                </div>
                                                <div>
                                                    <div className="nav-menu-item-title">Fusions</div>
                                                    <div className="nav-menu-item-desc">Équipements Fusion déployés</div>
                                                </div>
                                            </Link>
                                        </div>

                                        {/* Infrastructure group */}
                                        <div className="nav-menu-group">
                                            <p className="nav-menu-group-label">Infrastructure</p>
                                            <Link href="/onduleurs" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                                <div className="nav-menu-item-icon" style={{ background: 'rgba(150,193,31,0.1)', color: '#96C11F' }}>
                                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
                                                </div>
                                                <div>
                                                    <div className="nav-menu-item-title">Onduleurs</div>
                                                    <div className="nav-menu-item-desc">Alimentation sans interruption</div>
                                                </div>
                                            </Link>
                                            <Link href="/socles" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                                <div className="nav-menu-item-icon" style={{ background: 'rgba(0,153,211,0.1)', color: '#0099D3' }}>
                                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="17" width="18" height="4" rx="1" /><path d="M5 17V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12" /></svg>
                                                </div>
                                                <div>
                                                    <div className="nav-menu-item-title">Socles</div>
                                                    <div className="nav-menu-item-desc">Socles de terminaux déployés</div>
                                                </div>
                                            </Link>
                                            <Link href="/formulaires" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                                <div className="nav-menu-item-icon" style={{ background: 'rgba(10,30,61,0.08)', color: 'var(--navy)' }}>
                                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                </div>
                                                <div>
                                                    <div className="nav-menu-item-title">Formulaires</div>
                                                    <div className="nav-menu-item-desc">Gestion des livraisons TPE</div>
                                                </div>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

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
                        <Link href="/transferts/create" className="add-station-btn" style={{ marginTop: '1rem', marginLeft: '1rem', border: 'none' }}>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                            Transférer Matériel
                        </Link>
                        <button onClick={() => {
                            const visCols = Object.keys(visibleColumns).filter(c => visibleColumns[c]).join(',');
                            window.location.href = `/stations/export?search=${encodeURIComponent(search)}&status=${filterStatus}&type=${encodeURIComponent(filterType)}&sort_by=${sortBy}&sort_dir=${sortDir}&tpe_min=${tpeMin}&veriphone_min=${veriphoneMin}&sntl_filter=${sntlFilter}&operateur_filter=${operateurFilter}&columns=${visCols}`;
                        }} className="add-station-btn" style={{ marginTop: '1rem', marginLeft: '1rem', border: 'none', cursor: 'pointer' }}>
                            <svg viewBox="0 0 24 24" width="15" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                            </svg>
                            Export Excel
                        </button>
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
                    <div className="filter-group">
                        <span className="filter-label">Opérateur</span>
                        <select className="filter-select" value={operateurFilter} onChange={(e) => setOperateurFilter(e.target.value)}>
                            <option value="all">Tous</option>
                            {(operators || []).map(op => <option key={op} value={op}>{op}</option>)}
                        </select>
                    </div>
                    <div className="filter-group options-group" style={{ position: 'relative', marginLeft: 'auto', display: 'flex', flexDirection: 'row', gap: '15px', alignItems: 'center' }}>
                        <span className="result-count" style={{ margin: 0 }}>{stations.total} résultats</span>

                        {/* Toggle Presets */}
                        <div style={{ display: 'flex', gap: '3px', background: '#f0f2f5', borderRadius: '6px', padding: '2px' }}>
                            {Object.entries(presets).map(([key, preset]) => (
                                <button
                                    key={key}
                                    onClick={() => applyPreset(key)}
                                    style={{
                                        padding: '0.2rem 0.5rem',
                                        borderRadius: '4px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '0.75rem',
                                        fontWeight: activePreset === key ? '600' : '400',
                                        background: activePreset === key ? 'var(--blue)' : 'transparent',
                                        color: activePreset === key ? 'white' : 'var(--text-muted)',
                                        transition: 'all 0.2s ease',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                        <button onClick={() => setShowColumnMenu(!showColumnMenu)} className="filter-select" style={{ cursor: 'pointer', background: 'white', border: '1px solid #ddd', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '5px', padding: '0.45rem 0.8rem' }}>
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
                            Colonnes
                        </button>
                        {showColumnMenu && (
                            <div className="column-menu" style={{ position: 'absolute', top: '100%', right: '0', marginTop: '5px', zIndex: 10, background: 'white', border: '1px solid #ddd', borderRadius: '8px', padding: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.12)', minWidth: '220px', maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.95rem' }}>
                                <div style={{ fontWeight: 'bold', borderBottom: '1px solid #eee', paddingBottom: '8px', marginBottom: '4px' }}>Afficher/Masquer</div>
                                {Object.keys(visibleColumns).map(col => (
                                    <label key={col} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', margin: 0 }}>
                                        <input type="checkbox" checked={visibleColumns[col]} onChange={() => { setVisibleColumns({ ...visibleColumns, [col]: !visibleColumns[col] }); setActivePreset(null); }} style={{ accentColor: 'var(--blue)', width: '16px', height: '16px' }} />
                                        {columnLabels[col]}
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Data Table ── */}
                <div className="stations-table-wrap" style={{ position: 'relative', overflowX: 'auto', minHeight: '400px' }}>
                    <table className="stations-table">
                        <thead>
                            <tr>
                                {visibleColumns.code_sap && <th className={`th-sortable ${sortBy === 'code_sap' ? 'th-sort-active' : ''}`} onClick={() => handleSort('code_sap')}>
                                    Code SAP {sortArrow('code_sap')}
                                </th>}
                                {visibleColumns.nom_station && <th className={`th-sortable col-nom-station ${sortBy === 'nom_station' ? 'th-sort-active' : ''}`} onClick={() => handleSort('nom_station')}>
                                    Nom de station {sortArrow('nom_station')}
                                </th>}
                                {visibleColumns.type_station && <th className={`th-sortable ${sortBy === 'type_station' ? 'th-sort-active' : ''}`} onClick={() => handleSort('type_station')}>
                                    Type {sortArrow('type_station')}
                                </th>}
                                {visibleColumns.statut_de_la_station && <th className={`th-sortable ${sortBy === 'statut_de_la_station' ? 'th-sort-active' : ''}`} onClick={() => handleSort('statut_de_la_station')}>
                                    Statut {sortArrow('statut_de_la_station')}
                                </th>}
                                {visibleColumns.fusion_installe && <th className={`th-sortable ${sortBy === 'fusion_installe' ? 'th-sort-active' : ''}`} onClick={() => handleSort('fusion_installe')}>
                                    Fusion {sortArrow('fusion_installe')}
                                </th>}
                                {visibleColumns.telejaugeage_installe && <th className={`th-sortable col-narrow ${sortBy === 'telejaugeage_installe' ? 'th-sort-active' : ''}`} onClick={() => handleSort('telejaugeage_installe')}>
                                    Téléjaugeage {sortArrow('telejaugeage_installe')}
                                </th>}
                                {visibleColumns.fidelite && <th className={`th-sortable ${sortBy === 'fidelite' ? 'th-sort-active' : ''}`} onClick={() => handleSort('fidelite')}>
                                    Fidélité {sortArrow('fidelite')}
                                </th>}
                                {visibleColumns.tpe_total && <th className={`th-sortable ${sortBy === 'tpe_total' ? 'th-sort-active' : ''}`} onClick={() => handleSort('tpe_total')}>
                                    TPE Total {sortArrow('tpe_total')}
                                </th>}
                                {visibleColumns.nombre_de_tpe_android && <th className={`th-sortable col-narrow ${sortBy === 'nombre_de_tpe_android' ? 'th-sort-active' : ''}`} onClick={() => handleSort('nombre_de_tpe_android')}>
                                    Android {sortArrow('nombre_de_tpe_android')}
                                </th>}
                                {visibleColumns.nombre_de_tpe_veriphone && <th className={`th-sortable ${sortBy === 'nombre_de_tpe_veriphone' ? 'th-sort-active' : ''}`} onClick={() => handleSort('nombre_de_tpe_veriphone')}>
                                    Veriphone {sortArrow('nombre_de_tpe_veriphone')}
                                </th>}
                                {visibleColumns.SNTL && <th className={`th-sortable ${sortBy === 'SNTL' ? 'th-sort-active' : ''}`} onClick={() => handleSort('SNTL')}>
                                    SNTL {sortArrow('SNTL')}
                                </th>}
                                {visibleColumns.sims && <th className={`th-sortable col-sims ${sortBy === 'sims' ? 'th-sort-active' : ''}`} onClick={() => handleSort('sims')}>
                                    SIMs {sortArrow('sims')}
                                </th>}
                                {visibleColumns.onduleur && <th className={`th-sortable ${sortBy === 'onduleur' ? 'th-sort-active' : ''}`} onClick={() => handleSort('onduleur')}>
                                    Onduleur {sortArrow('onduleur')}
                                </th>}
                                {visibleColumns.socle && <th className={`th-sortable ${sortBy === 'socle' ? 'th-sort-active' : ''}`} onClick={() => handleSort('socle')}>
                                    Socle {sortArrow('socle')}
                                </th>}
                                {visibleColumns.peplink && <th className={`th-sortable ${sortBy === 'peplink' ? 'th-sort-active' : ''}`} onClick={() => handleSort('peplink')}>
                                    Peplink {sortArrow('peplink')}
                                </th>}
                                {visibleColumns.fibre_optique && <th className={`th-sortable ${sortBy === 'fibre_optique' ? 'th-sort-active' : ''}`} onClick={() => handleSort('fibre_optique')}>
                                    Fibre Optique {sortArrow('fibre_optique')}
                                </th>}
                            </tr>
                        </thead>
                        <tbody >
                            {stationList.map((station) => (
                                <tr key={station.numero} onClick={() => router.get(`/stations/${station.numero}`)} style={{ cursor: 'pointer' }}>
                                    {visibleColumns.code_sap && <td className="table-code">{station.code_sap}</td>}
                                    {visibleColumns.nom_station && <td className="table-station-name">{station.nom_station}</td>}
                                    {visibleColumns.type_station && <td>
                                        <span className="table-badge table-badge-blue">{station.type_station || '—'}</span>
                                    </td>}
                                    {visibleColumns.statut_de_la_station && <td>
                                        <span className={`table-badge ${station.statut_de_la_station === 'Opérationnelle' ? 'table-badge-green' : 'table-badge-red'}`}>
                                            <span className="status-dot"></span>
                                            {station.statut_de_la_station === 'Opérationnelle' ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>}
                                    {visibleColumns.fusion_installe && <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/fusions?station_id=${station.numero}`)}
                                            className={`btn-table-action ${station.fusions?.length > 0
                                                ? 'btn-table-action-green'
                                                : 'btn-table-action-muted'
                                                }`}
                                            title="Voir Fusions"
                                        >
                                            {station.fusions?.length > 0 ? station.fusions.map(f => f.num_serie_fusion).join(', ') : '✗'}
                                        </button>
                                    </td>}
                                    {visibleColumns.telejaugeage_installe && <td>
                                        <span className={`table-badge ${station.telejaugeage_installe === 'Oui' ? 'table-badge-green' : 'table-badge-muted'}`}>
                                            {station.telejaugeage_installe === 'Oui' ? '✓' : '✗'}
                                        </span>
                                    </td>}
                                    {visibleColumns.fidelite && <td>
                                        <span className={`table-badge ${station.fidelite === 'OUI' ? 'table-badge-green' : 'table-badge-muted'}`}>
                                            {station.fidelite === 'OUI' ? '✓' : '✗'}
                                        </span>
                                    </td>}
                                    {visibleColumns.tpe_total && <td className="table-num" onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/tpes?station_id=${station.numero}`)}
                                            className="btn-table-action"
                                            title="Voir TPEs"
                                        >
                                            {(station.nombre_de_tpe_android || 0) + (station.nombre_de_tpe_veriphone || 0)} TPE
                                        </button>
                                    </td>}
                                    {visibleColumns.nombre_de_tpe_android && <td className="table-num table-num-green">{station.nombre_de_tpe_android || 0}</td>}
                                    {visibleColumns.nombre_de_tpe_veriphone && <td className="table-num table-num-yellow">{station.nombre_de_tpe_veriphone || 0}</td>}
                                    {visibleColumns.SNTL && <td>
                                        <span className={`table-badge ${station.SNTL ? 'table-badge-green' : 'table-badge-muted'}`}>
                                            {station.SNTL ? '✓' : '✗'}
                                        </span>
                                    </td>}
                                    {visibleColumns.sims && <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/sims?station_id=${station.numero}`)}
                                            className={`btn-table-action ${station.sims?.length > 0 ? 'btn-table-action-blue' : 'btn-table-action-muted'}`}
                                            title="Voir SIMs"
                                        >
                                            {station.sims?.length > 0 ? station.sims.map(s => s.num_appel).join(', ') : '✗'}
                                        </button>
                                    </td>}
                                    {visibleColumns.onduleur && <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/onduleurs?station_id=${station.numero}`)}
                                            className={`btn-table-action ${station.onduleurs?.length > 0 ? 'btn-table-action-green' : 'btn-table-action-muted'}`}
                                            title="Voir Onduleurs"
                                        >
                                            {station.onduleurs?.length > 0 ? station.onduleurs.map(o => o.num_serie).join(', ') : '✗'}
                                        </button>
                                    </td>}
                                    {visibleColumns.socle && <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/socles?station_id=${station.numero}`)}
                                            className={`btn-table-action ${station.socles?.length > 0 ? 'btn-table-action-blue' : 'btn-table-action-muted'}`}
                                            title="Voir Socles"
                                        >
                                            {station.socles?.length > 0 ? station.socles.map(s => s.socle_serie).join(', ') : '✗'}
                                        </button>
                                    </td>}
                                    {visibleColumns.peplink && <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/stations/${station.numero}`)}
                                            className={`btn-table-action ${station.peplinks?.length > 0 ? 'btn-table-action-green' : 'btn-table-action-muted'}`}
                                            title="Voir Peplinks"
                                        >
                                            {station.peplinks?.length > 0 ? station.peplinks.map(p => p.num_serie).join(', ') : '✗'}
                                        </button>
                                    </td>}
                                    {visibleColumns.fibre_optique && <td onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => router.get(`/stations/${station.numero}`)}
                                            className={`btn-table-action ${station.fibre_optiques?.length > 0 ? 'btn-table-action-blue' : 'btn-table-action-muted'}`}
                                            title="Voir Fibres Optiques"
                                        >
                                            {station.fibre_optiques?.length > 0 ? station.fibre_optiques.map(f => f.num_serie).join(', ') : '✗'}
                                        </button>
                                    </td>}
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
                            <button className="empty-btn" onClick={() => { setSearch(''); setFilterStatus('all'); setFilterType('all'); setTpeMin(''); setVeriphoneMin(''); setSntlFilter('all'); setOperateurFilter('all'); }}>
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
