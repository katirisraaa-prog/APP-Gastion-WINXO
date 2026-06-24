import React, { useState, useRef, useEffect, useMemo } from 'react'; // Imports ajoutés
import { Link } from '@inertiajs/react';
import '../../css/app.css';


// On reçoit les props de la page parente
export default function Sidebar({ isSidebarCollapsed, setIsExportModalOpen, isExportModalOpen }) {
    const [stationsOpen, setStationsOpen] = useState(true);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    // Gestion du clic extérieur pour fermer le menu
    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                // setMenuOpen(false); // Ajoute setMenuOpen si tu en as besoin
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <aside className={`sidebar-winxo ${isSidebarCollapsed ? 'collapsed' : ''}`}>
            <nav className="sidebar-nav">
                <div className="menu-group">
                    <button 
                        className={`menu-item ${stationsOpen ? 'active' : ''}`}
                        onClick={() => setStationsOpen(!stationsOpen)}
                        type="button"
                    >
                        <span>Stations</span>
                        <span className="arrow">{stationsOpen ? '▼' : '▶'}</span>
                    </button>
                    
                    {stationsOpen && (
                        <div className="submenu">
                            <Link href="/stations/detail" className="submenu-item">Stations</Link>
                            <Link href="/fusions" className="submenu-item">Fusion</Link>
                            <Link href="/sims" className="submenu-item">SIMs</Link>
                            <Link href="/tpes" className="submenu-item">TPE</Link>
                            <Link href="/socles" className="submenu-item">Socles</Link>
                            <Link href="/onduleurs" className="submenu-item">Onduleurs</Link>
                            <Link href="/cameras" className='submenu-item'>Caméras</Link>
                            <Link href="/peplinks" className='submenu-item'>Peplinks</Link>
                            <Link href="/fibres-optiques" className='submenu-item'>Fibres-Optiques</Link>
                        </div>
                    )}
                </div>
                <div className='sidebar-divider' style={{margin: '1rem 0', borderTop: '1px solid rgba(255,255,255,0.1)'}}>
                    <Link
                        className='menu-item'
                        href="/formulaires"
                        style={{width : '100%' , border:'none ' , cursor: 'pointer' , textAlign: 'left', background: 'transparent'}}
                    >
                        <span>Formulaire de Livraison</span>
                    </Link>
                </div>
                <div className='sidebar-divider' style={{margin: '1rem 0', borderTop: '1px solid rgba(255,255,255,0.1)'}}>
                    <Link
                        className='menu-item'
                        href="/transferts/create"
                        style={{width : '100%' , border:'none ' , cursor: 'pointer' , textAlign: 'left', background: 'transparent'}}
                    >
                        <span>Transferts de Matériels</span>
                    </Link>
                </div>

                <div className='sidebar-divider' style={{margin: '1rem 0', borderTop: '1px solid rgba(255,255,255,0.1)'}}>
                    <Link 
                        className='menu-item'
                        href="/stations/export"
                        style={{width : '100%', border:'none' , cursor: 'pointer' , textAlign: 'left', background: 'transparent'}}
                    >
                        <svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' strokeWidth='2' style={{ marginRight: '10px', color: 'var(--green)'}}>
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
                        </svg>
                        <span>Exporter Rapport</span>
                        <span style={{ marginLeft: 'auto', fontSize: '10px', background: 'var(--green)', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>XLSX</span>
                    </Link>
                </div>

            </nav>
        </aside>
    );
} 