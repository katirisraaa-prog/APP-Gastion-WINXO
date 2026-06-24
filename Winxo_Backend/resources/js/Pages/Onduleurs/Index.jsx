import { useState, useEffect, useRef , useMemo} from 'react';
import { Head, Link, router } from '@inertiajs/react';
import UserDropdown from '@/Components/UserDropdown';
import ExportModal from '@/Components/ExportModal'; 
import '../../../css/app.css';
import Sidebar from '@/Components/Sidebar';

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}



export default function OnduleursIndex({ onduleurs, filters, stats }) {
    const [search, setSearch]   = useState(filters?.search || '');
    const [sortBy, setSortBy]   = useState(filters?.sort_by || '');
    const [sortDir, setSortDir] = useState(filters?.sort_dir || 'asc');
    const debouncedSearch = useDebounce(search, 300);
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

    useEffect(() => {
        if (debouncedSearch === filters?.search && sortBy === filters?.sort_by && sortDir === filters?.sort_dir) return;
        router.get('/onduleurs', { search: debouncedSearch, sort_by: sortBy, sort_dir: sortDir },
            { preserveState: true, preserveScroll: true, replace: true });
    }, [debouncedSearch, sortBy, sortDir]);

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

    const handleDelete = (onduleur) => {
        if (confirm('Supprimer cet Onduleur ?')) router.delete(`/onduleurs/${onduleur.id_onduleur}`);
    };

    const { data: onduleurList } = onduleurs;
    const { totalStations, totalActive , totalInactive } = stats;

    return (
        <div className="station-list-page">
            <Head title="Onduleurs - Winxo" />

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
                            Gestion des Onduleurs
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
                                <h1 className="hero-title">Gestion des <span className="hero-accent">Onduleurs</span></h1>
                                <p className="hero-subtitle">Onduleurs installés dans les stations</p>
                                <Link href="/onduleurs/create" className="add-station-btn" style={{ marginTop: '1rem' }}>
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                                    Ajouter un Onduleur
                                </Link>
                            </div>
                            <div className="hero-cards">
                                <div className="hero-card hero-card-green">
                                    <div className="hero-card-icon-wrap"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>
                                    <div><span className="hero-card-number">{stats.totalOnduleurs}</span><span className="hero-card-label">Total Onduleurs</span></div>
                                </div>
                                <div className="hero-card hero-card-yellow">
                                    <div className="hero-card-icon-wrap"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>
                                    <div><span className="hero-card-number">{stats.totalInactive}</span><span className="hero-card-label">Inactives</span></div>
                                </div>
                            </div>
                        </div>
                        <div className="hero-wave"><svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" /></svg></div>
                    </header>

                    <section className="grid-section">
                        <div className="filters-bar">
                            <div className="filter-search-wrap">
                                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                                <input type="text" placeholder="Rechercher par N° série, nom station, code SAP..." value={search} onChange={e => setSearch(e.target.value)} className="filter-search-input" />
                            </div>
                            <span className="result-count">{onduleurs.total} résultats</span>
                        </div>

                        <div className="stations-table-wrap" style={{ position: 'relative', overflow: 'hidden', minHeight: '300px' }}>
                            <table className="stations-table">
                                <thead>
                                    <tr>
                                        <th>Code SAP</th>
                                        <th className="col-nom-station">Nom de Station</th>
                                        <th className={`th-sortable ${sortBy === 'num_serie' ? 'th-sort-active' : ''}`} onClick={() => handleSort('num_serie')}>N° Série {sortArrow('num_serie')}</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {onduleurList.map(onduleur => {
                                        const station = onduleur.stations?.[0];
                                        return (
                                            <tr key={onduleur.id_onduleur}>
                                                <td className="table-code">{station?.code_sap || '—'}</td>
                                                <td className="table-station-name">{station?.nom_station || '—'}</td>
                                                <td>{onduleur.num_serie}</td>
                                                <td onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <Link href={`/onduleurs/${onduleur.id_onduleur}/edit`} className="modify-btn">Modifier</Link>
                                                    <button onClick={() => handleDelete(onduleur)} className="delete-btn">Supprimer</button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            {onduleurList.length === 0 && (
                                <div className="empty-state">
                                    <h3>Aucun Onduleur trouvé</h3>
                                    <p>Aucun résultat pour les filtres appliqués</p>
                                    <button className="empty-btn" onClick={() => { setSearch(''); setSortBy(''); }}>Réinitialiser</button>
                                </div>
                            )}
                        </div>

                        {onduleurs.links && onduleurs.links.length > 3 && (
                            <section className="pagination-section">
                                <div className="pagination">
                                    {onduleurs.links.map((link, k) => link.url === null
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
                    <p>© 2026 Winxo Group — Gestion des Onduleurs</p>
                </div>
            </footer>
        </div>
    );
}
