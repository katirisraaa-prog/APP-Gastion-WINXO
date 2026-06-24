import { useState, useCallback, useEffect, useMemo, useRef, URLSearchParams } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { PieChart } from '@mui/x-charts/PieChart';
import { BarChart } from '@mui/x-charts/BarChart';
import UserDropdown from '@/Components/UserDropdown';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';
import Sidebar from '@/Components/Sidebar';

// Debounce helper
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}
function useDebounce2(value, delay) {
    const [debouncedValue2, setDebouncedValue2] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue2(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue2;
}

export default function Index({ stations, filters, stats, stationTypes, operators, chartData , chartData2 }) {
    const { flash } = usePage().props;
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);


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
    const { totalStations, totalActive, totalInactive} = stats;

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

    // Chart data Sims 
    const [search2, setSearch2]       = useState(filters?.search2 || '');
    const [operator2, setOperator2]   = useState(filters?.operator2 || 'all');
    const [sortBy2, setSortBy2]       = useState(filters?.sort_by2 || '');
    const [sortDir2, setSortDir2]     = useState(filters?.sort_dir2 || 'asc');
    const debouncedSearch2 = useDebounce2(search2, 300);
    useEffect(() => {
        if (
            debouncedSearch2 === filters?.search2 &&
            operator2 === filters?.operator2 &&
            sortBy2 === filters?.sort_by2 &&
            sortDir2 === filters?.sort_dir2
        ) return;

        router.get('/stations', {
            search2: debouncedSearch2,
            operator2,
            sort_by2: sortBy2,
            sort_dir2: sortDir2,
        }, { preserveState: true, preserveScroll: true, replace: true });
    }, [debouncedSearch2, operator2, sortBy2, sortDir2]);

    const pieData2 = useMemo(() => [
        { id: 0, value: chartData2.IAM,    label: 'IAM',    color: '#0099D3' },
        { id: 1, value: chartData2.ORANGE, label: 'ORANGE', color: '#FFA500' },
        { id: 2, value: chartData2.INWI,   label: 'INWI',   color: '#96C11F' },
    ], [chartData2]);


    // chart 1
    const pieData= useMemo(() => [
        { id: 0, value: chartData.totalAndroid, label: 'Android', color: '#96C11F' },
        { id: 1, value: chartData.totalVeriphone, label: 'Veriphone', color: '#FED300' },
    ], [chartData]);
    

    // 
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
    const [stationsOpen, setStationsOpen] = useState(true);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    // pour les stations selectione 
    const [selectedStationIds, setSelectedStationIds] = useState([]);
    // cocher et decocher une station 
    const toggleStationSelection = (id) => {
    setSelectedStationIds(prev => 
        prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };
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
    const handleExport = (selectedColumns) => {
    // On construit les paramètres à partir de l'état actuel des filtres
    const params = new URLSearchParams({
        columns: selectedColumns,
        search: search || '',
        status: filterStatus || 'all',
        type: type || 'all',
        sntl_filter: sntlFilter || 'all',
        // Ajoute ici d'autres filtres si nécessaire
    });

    // On déclenche le téléchargement
    window.location.href = `/stations/export?${params.toString()}`;
    setIsExportModalOpen(false);
    };


    return (
        <div className="page-wrapper">
            <Head title="Stations TPE - Winxo" />

            {/* ── Navbar ── */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/" className="navbar-brand">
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
                            Services Stations Dashboard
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
                            {/* <div className="nav-stat">
                                <span className="nav-stat-value nav-stat-yellow">{totalTPE}</span>
                                <span className="nav-stat-label">TPE</span>
                            </div> */}
                    </div>



                        {/* <div className="navbar-actions"> */}
                    <div className='navbar-actions'>
                        <UserDropdown />
                    </div>
                            {/* <button className="logout-btn" onClick={() => router.post('/logout')}>
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <polyline points="16 17 21 12 16 7" />
                                    <line x1="21" y1="12" x2="9" y2="12" />
                                </svg>
                                Déconnexion
                            </button> */}
                        {/* </div>  */}

                </div>
            </nav>
            <div className='app-layout'>
                <Sidebar 
                    isSidebarCollapsed={isSidebarCollapsed}
                    setIsExportModalOpen={setIsExportModalOpen}
                />

                {/* ── Hero Section ── */}
                <main 
                    className="main-content" 
                    style={{ marginLeft: isSidebarCollapsed ? '0px' : '260px' , 
                        transition: 'margin-left 0.3s ease'
                    }}
                >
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
                                    {/* <Link href="/stations/create" className="add-station-btn" style={{ marginTop: '1rem' }}>
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <path d="M12 5v14M5 12h14" />
                                        </svg>
                                        Ajouter une station
                                    </Link> */}
                                    {/* <Link href="/transferts/create" className="add-station-btn" style={{ marginTop: '1rem', marginLeft: '1rem', border: 'none' }}>
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                        Transférer Matériel
                                    </Link> */}
                                    {/* <button onClick={() => {
                                        const visCols = Object.keys(visibleColumns).filter(c => visibleColumns[c]).join(',');
                                        window.location.href = `/stations/export?search=${encodeURIComponent(search)}&status=${filterStatus}&type=${encodeURIComponent(filterType)}&sort_by=${sortBy}&sort_dir=${sortDir}&tpe_min=${tpeMin}&veriphone_min=${veriphoneMin}&sntl_filter=${sntlFilter}&operateur_filter=${operateurFilter}&columns=${visCols}`;
                                    }} className="add-station-btn" style={{ marginTop: '1rem', marginLeft: '1rem', border: 'none', cursor: 'pointer' }}>
                                        <svg viewBox="0 0 24 24" width="15" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                                        </svg>
                                        Export Excel
                                    </button> */}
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
                                    {/* <div className="hero-card hero-card-yellow">
                                        <div className="hero-card-icon-wrap">
                                            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                                        </div>
                                        <div>
                                            <span className="hero-card-number">{totalTPE}</span>
                                            <span className="hero-card-label">TPE installés</span>
                                        </div>
                                    </div> */}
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
                                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="var(--green)" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                                    <h3>Distribution des TPE</h3>
                                </div>
                                <div className="chart-wrapper">
                                    {(pieData[0].value > 0 || pieData[1].value > 0) ? (
                                        <PieChart
                                            series={[{
                                                data: pieData,
                                                highlightScope: { fade: 'global', highlight: 'item' },
                                                innerRadius: 40,
                                                paddingAngle: 2,                                                    cornerRadius: 4,
                                                }]}
                                            width={230}
                                            height={120}
                                        />
                                    ) : (
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Aucune donnée</p>
                                    )}
                                </div>
                            </div>
                            <div className="chart-card">
                                <div className="chart-card-header">
                                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="var(--blue)" strokeWidth="2"><path d="M3 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" /><path d="M13 9h4a2 2 0 0 1 2 2v10" /></svg>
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
                                            width={230}
                                            height={120}
                                        />
                                    ) : (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Aucune donnée</p>
                                    )}
                                </div>
                            </div>
                            {/* Chart */}
                            <div className="charts-section" style={{ gridTemplateColumns: '1fr', maxWidth: '480px' }}>
                                <div className="chart-card">
                                    <div className="chart-card-header">
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--blue)" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2"/></svg>
                                        <h3>SIMs par opérateur</h3>
                                    </div>
                                    <div className="chart-wrapper">
                                        {(pieData2[0].value > 0 || pieData2[1].value > 0 || pieData2[2].value > 0) ? (
                                            <PieChart
                                                series={[{ data: pieData2, highlightScope: { fade: 'global', highlight: 'item' }, innerRadius: 40, paddingAngle: 2, cornerRadius: 4 }]}
                                                width={230} height={130}
                                            />
                                        ) : (
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Aucune donnée</p>
                                        )}
                                        
                                    </div>
                                </div>
                            </div>

                        </div>
                    </section>
            
                
                </main>
            </div> 

            
                

                        {/* ── Footer ── */}
            < footer className="site-footer" >
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo </p>
                </div>
            </footer >   
        </div>
    );
}
