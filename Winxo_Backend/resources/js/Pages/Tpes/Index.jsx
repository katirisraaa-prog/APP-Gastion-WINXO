import { useState, useEffect, useMemo, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PieChart } from '@mui/x-charts/PieChart';
import UserDropdown from '@/Components/UserDropdown';
import Sidebar from '@/Components/Sidebar';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}


export default function TpesIndex({ tpes, filters, stats, chartData }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [type, setType]     = useState(filters?.type || 'all');
    const [sortBy, setSortBy] = useState(filters?.sort_by || '');
    const [sortDir, setSortDir] = useState(filters?.sort_dir || 'asc');
    const debouncedSearch = useDebounce(search, 300);

    useEffect(() => {
        if (
            debouncedSearch === filters?.search &&
            type === filters?.type &&
            sortBy === filters?.sort_by &&
            sortDir === filters?.sort_dir
        ) return;
        router.get('/tpes', { search: debouncedSearch, type, sort_by: sortBy, sort_dir: sortDir },
            { preserveState: true, preserveScroll: true, replace: true });
    }, [debouncedSearch, type, sortBy, sortDir]);

    const handleSort = (col) => {
        if (sortBy === col) {
            if (sortDir === 'asc') setSortDir('desc');
            else { setSortBy(''); setSortDir('asc'); }
        } else { setSortBy(col); setSortDir('asc'); }
    };
    const sortArrow = (col) => {
        if (sortBy !== col) return <span className="sort-arrow">↕</span>;
        return <span className="sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>;
    };

    const pieData = useMemo(() => [
        { id: 0, value: chartData.Android,  label: 'Android',  color: '#96C11F' },
        { id: 1, value: chartData.Veriphone, label: 'Veriphone', color: '#FED300' },
    ], [chartData]);

    const handleDelete = (tpe) => {
        if (confirm('Supprimer ce TPE ?')) router.delete(`/tpes/${tpe.ID}`);
    };

    const { data: tpeList } = tpes;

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
            <Head title="TPEs - Winxo" />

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
                            Gestion des TPEs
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
                    
                    <header className="hero-section" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10,30,61,0.85), rgba(0,50,80,0.75))', zIndex: 0 }} />
                        <div className="hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                            <div className="hero-content">
                                <h1 className="hero-title">Gestion des <span className="hero-accent">TPEs</span></h1>
                                <p className="hero-subtitle">Terminaux de paiement déployés</p>
                                <Link href="/tpes/create" className="add-station-btn" style={{ marginTop: '1rem' }}>
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                                    Ajouter un TPE
                                </Link>
                            </div>
                            <div className="hero-cards">
                                <div className="hero-card hero-card-blue">
                                    <div className="hero-card-icon-wrap"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg></div>
                                    <div><span className="hero-card-number">{stats.totalTpes}</span><span className="hero-card-label">Total TPEs</span></div>
                                </div>
                                <div className="hero-card hero-card-green">
                                    <div className="hero-card-icon-wrap"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2a10 10 0 1 0 0 20"/></svg></div>
                                    <div><span className="hero-card-number">{stats.totalAndroid}</span><span className="hero-card-label">Android</span></div>
                                </div>
                                <div className="hero-card hero-card-yellow">
                                    <div className="hero-card-icon-wrap"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2a10 10 0 1 0 0 20"/></svg></div>
                                    <div><span className="hero-card-number">{stats.totalVeriphone}</span><span className="hero-card-label">Veriphone</span></div>
                                </div>
                            </div>
                        </div>
                        <div className="hero-wave"><svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" /></svg></div>
                    </header>

                    <section className="grid-section">

                        <div className="filters-bar">
                            <div className="filter-search-wrap">
                                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                                <input type="text" placeholder="Rechercher par numéro de série, type, station..." value={search} onChange={e => setSearch(e.target.value)} className="filter-search-input" />
                            </div>
                            <div className="filter-group">
                                <span className="filter-label">Type</span>
                                <select className="filter-select" value={type} onChange={e => setType(e.target.value)}>
                                    <option value="all">Tous</option>
                                    <option value="Android">Android</option>
                                    <option value="Veriphone">Veriphone</option>
                                </select>
                            </div>
                            <span className="result-count">{tpes.total} résultats</span>
                        </div>

                        <div className="stations-table-wrap" style={{ position: 'relative', overflow: 'hidden', minHeight: '300px' }}>
                            <table className="stations-table">
                                <thead>
                                    <tr>
                                        <th>Code SAP</th>
                                        <th className="col-nom-station">Nom de Station</th>
                                        <th className={`th-sortable ${sortBy === 'num_serie' ? 'th-sort-active' : ''}`} onClick={() => handleSort('num_serie')}>N° Série {sortArrow('num_serie')}</th>
                                        <th className={`th-sortable ${sortBy === 'type_TPE' ? 'th-sort-active' : ''}`} onClick={() => handleSort('type_TPE')}>Type {sortArrow('type_TPE')}</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tpeList.map(tpe => {
                                        const station = tpe.stations?.[0];
                                        return (
                                            <tr key={tpe.ID}>
                                                <td className="table-code">{station?.code_sap || '—'}</td>
                                                <td className="table-station-name">{station?.nom_station || '—'}</td>
                                                <td>{tpe.num_serie}</td>
                                                <td><span className={`table-badge ${tpe.type_TPE === 'Android' ? 'table-badge-green' : 'table-badge-yellow'}`}>{tpe.type_TPE}</span></td>
                                                <td onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <Link href={`/tpes/${tpe.ID}/edit`} className="modify-btn">Modifier</Link>
                                                    <button onClick={() => handleDelete(tpe)} className="delete-btn">Supprimer</button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            {tpeList.length === 0 && (
                                <div className="empty-state">
                                    <h3>Aucun TPE trouvé</h3>
                                    <p>Aucun résultat pour les filtres appliqués</p>
                                    <button className="empty-btn" onClick={() => { setSearch(''); setType('all'); setSortBy(''); }}>Réinitialiser</button>
                                </div>
                            )}
                        </div>

                        {tpes.links && tpes.links.length > 3 && (
                            <section className="pagination-section">
                                <div className="pagination">
                                    {tpes.links.map((link, k) => link.url === null
                                        ? <div key={k} className="pagination-disabled" dangerouslySetInnerHTML={{ __html: link.label }} />
                                        : <Link key={k} className={`pagination-link ${link.active ? 'pagination-active' : ''}`} href={link.url} dangerouslySetInnerHTML={{ __html: link.label }} />
                                    )}
                                </div>
                            </section>
                        )}
                    </section>
                </main>
            </div>



            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand"><img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" /></Link>
                    <p>© 2026 Winxo Group — Gestion des TPEs</p>
                </div>
            </footer>
        </div>
    );
}
