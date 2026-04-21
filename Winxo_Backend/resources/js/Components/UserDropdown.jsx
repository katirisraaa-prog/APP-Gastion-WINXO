import React, { useState, useRef, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import '../../css/app.css';

// Composant pour l'icône Soleil (SVG propre)
const SunIcon = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
    </svg>
);

// Composant pour l'icône Lune (SVG propre)
const MoonIcon = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
);

// Composant pour l'icône Ordinateur (System/Auto)
const SystemIcon = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
);

export default function UserDropdown() {
    const [open, setOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
    const dropdownRef = useRef(null);
    // recuperer auth 
    const { auth } = usePage().props;
    const userName = auth.user ? auth.user.name : 'Utilisateur';
    
    // État du thème : 'light', 'dark', ou 'system'
    // const [theme, setTheme] = useState(
    //     localStorage.getItem('theme') || 'system'
    // );

    // Initiales de l'utilisateur (DU)
    const initials = auth?.user?.name
        ?.split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase() || 'A';

    // Effet pour appliquer le thème au Body
    useEffect(() => {
        const root = window.document.documentElement;
        
        // Supprime les classes existantes
        root.classList.remove('light', 'dark');

        if (theme === 'system') {
            // Logique System : se fier au media query
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.classList.add(systemTheme);
            localStorage.setItem('theme', 'system');
        } else {
            // Mode forcé : light ou dark
            root.classList.add(theme);
            localStorage.setItem('theme', theme);
        }
        console.log('theme actuel: ', theme);
    }, [theme]);

    // Fermer le menu si on clique ailleurs
    useEffect(() => {
        const close = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, []);

    const themeOptions = [
        { key: 'light', icon: SunIcon, title: 'Mode Clair' },
        { key: 'dark', icon: MoonIcon, title: 'Mode Sombre' },
        { key: 'system', icon: SystemIcon, title: 'Automatique (Système)' },
    ];

    return (
        <div className="user-dropdown-wrapper" ref={dropdownRef}>
            {/* --- Avatar Button (Rond) --- */}
            <button 
                className="avatar-circle-btn" 
                onClick={() => setOpen(!open)}
            >
                {initials}
            </button>

            {/* --- Le Menu Dropdown --- */}
            {open && (
                <div className="dropdown-panel shadow-2xl">
                    <div className="dropdown-user-header">
                        {/* Avatar miniature */}
                        <div className="mini-avatar-round">{initials}</div>
                        <span className="user-name">{userName}</span>
                    </div>

                    {/* <div className="divider-line"></div> */}

                    {/* --- Theme Toggle Row (SVG propre) --- */}
                    {/* <div className="theme-toggle-row-sv">
                        {themeOptions.map((opt) => {
                            const Icon = opt.icon;
                            return (
                                <button 
                                    key={opt.key}
                                    title={opt.title}
                                    className={`theme-sv-btn ${theme === opt.key ? 'active' : ''}`}
                                    onClick={() => setTheme(opt.key)}
                                >
                                    <Icon className="w-5 h-5" />
                                </button>
                            );
                        })}
                    </div> */}

                    <div className="divider-line"></div>

                    {/* --- Déconnexion (Texte simple) --- */}
                        <Link 
                            href={route('logout')} 
                            method="post" 
                            as="button" 
                            className="dropdown-logout-item-text"
                            onClick={() => setOpen(false)}
                            
                        >
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" marginTop='10'>
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg> 
                        <span className="logout-text" style={{marginTop:'0' , marginLeft:'3px'}}>Déconnexion</span>
                        </Link>
                    
                </div>
            )}
        </div>
    );
}