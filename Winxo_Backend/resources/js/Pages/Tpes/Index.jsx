import { useState, useEffect, useMemo, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PieChart } from '@mui/x-charts/PieChart';

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

function NavMenu() {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
        function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
        if (open) document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, [open]);
    return (
        <div className="nav-menu-wrap" ref={ref}>
            <button className={`nav-menu-trigger ${open ? 'nav-menu-trigger-open' : ''}`} onClick={() => setOpen(v => !v)}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                Menu
                <svg className={`nav-menu-chevron ${open ? 'nav-menu-chevron-up' : ''}`} viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            {open && (
                <div className="nav-menu-dropdown" role="menu">
                    <div className="nav-menu-grid">
                        <div className="nav-menu-group">
                            <p className="nav-menu-group-label">Équipements</p>
                            <Link href="/sims" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(0,153,211,0.1)', color: '#0099D3' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg></div><div><div className="nav-menu-item-title">SIMs</div><div className="nav-menu-item-desc">Cartes SIM par opérateur</div></div></Link>
                            <Link href="/tpes" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(150,193,31,0.1)', color: '#96C11F' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg></div><div><div className="nav-menu-item-title">TPEs</div><div className="nav-menu-item-desc">Terminaux de paiement installés</div></div></Link>
                            <Link href="/fusions" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(254,211,0,0.15)', color: '#c59d00' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></div><div><div className="nav-menu-item-title">Fusions</div><div className="nav-menu-item-desc">Équipements Fusion déployés</div></div></Link>
                        </div>
                        <div className="nav-menu-group">
                            <p className="nav-menu-group-label">Infrastructure</p>
                            <Link href="/onduleurs" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(150,193,31,0.1)', color: '#96C11F' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div><div><div className="nav-menu-item-title">Onduleurs</div><div className="nav-menu-item-desc">Alimentation sans interruption</div></div></Link>
                            <Link href="/socles" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(0,153,211,0.1)', color: '#0099D3' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="17" width="18" height="4" rx="1"/><path d="M5 17V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12"/></svg></div><div><div className="nav-menu-item-title">Socles</div><div className="nav-menu-item-desc">Socles de terminaux déployés</div></div></Link>
                            <Link href="/stations" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(10,30,61,0.08)', color: 'var(--navy)' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div><div><div className="nav-menu-item-title">Stations</div><div className="nav-menu-item-desc">Tableau de bord principal</div></div></Link>
                            <Link href="/formulaires" className="nav-menu-item" onClick={() => setOpen(false)}><div className="nav-menu-item-icon" style={{ background: 'rgba(10,30,61,0.08)', color: 'var(--navy)' }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg></div><div><div className="nav-menu-item-title">Formulaires</div><div className="nav-menu-item-desc">Gestion des livraisons TPE</div></div></Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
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

    return (
        <div className="station-list-page">
            <Head title="TPEs - Winxo" />

            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Gestion des TPEs</span>
                    </Link>
                    <div className="navbar-actions">
                        <NavMenu />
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
                <div className="charts-section" style={{ gridTemplateColumns: '1fr', maxWidth: '480px' }}>
                    <div className="chart-card">
                        <div className="chart-card-header">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--green)" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
                            <h3>TPEs par type</h3>
                        </div>
                        <div className="chart-wrapper">
                            {(pieData[0].value > 0 || pieData[1].value > 0) ? (
                                <PieChart series={[{ data: pieData, highlightScope: { fade: 'global', highlight: 'item' }, innerRadius: 40, paddingAngle: 2, cornerRadius: 4 }]} width={380} height={260} />
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Aucune donnée</p>
                            )}
                        </div>
                    </div>
                </div>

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

            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/stations" className="footer-brand"><img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" /></Link>
                    <p>© 2026 Winxo Group — Gestion des TPEs</p>
                </div>
            </footer>
        </div>
    );
}
