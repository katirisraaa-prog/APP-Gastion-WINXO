import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Edit({ mustVerifyEmail, status }) {
    const user = usePage().props.auth.user;

    /* ── Update Profile Form ── */
    const profileForm = useForm({
        name: user.name || '',
        username: user.username || '',
    });

    const [profileSaved, setProfileSaved] = useState(false);

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.patch('/profile', {
            preserveScroll: true,
            onSuccess: () => { setProfileSaved(true); setTimeout(() => setProfileSaved(false), 2500); },
        });
    };

    /* ── Change Password Form ── */
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const [passwordSaved, setPasswordSaved] = useState(false);
    const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => { passwordForm.reset(); setPasswordSaved(true); setTimeout(() => setPasswordSaved(false), 2500); },
            onError: (errors) => {
                if (errors.password) { passwordForm.reset('password', 'password_confirmation'); }
                if (errors.current_password) { passwordForm.reset('current_password'); }
            },
        });
    };

    /* ── Create User Form ── */
    const createForm = useForm({
        name: '',
        username: '',
        password: '',
        password_confirmation: '',
    });

    const [userCreated, setUserCreated] = useState(false);

    const submitCreateUser = (e) => {
        e.preventDefault();
        createForm.post('/profile/create-user', {
            preserveScroll: true,
            onSuccess: () => { createForm.reset(); setUserCreated(true); setTimeout(() => setUserCreated(false), 3000); },
        });
    };

    return (
        <div className="station-list-page">
            <Head title="Profil - Winxo TPE" />

            {/* ── Navbar ── */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Mon Profil</span>
                    </Link>
                    <div className="navbar-actions">
                        <Link href="/stations" className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            <span>Toutes les stations</span>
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

            {/* ── Hero ── */}
            <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">Gestion du compte</div>
                        <h1 className="dash-hero-title">
                            Bonjour, <span style={{ color: 'var(--green)' }}>{user.name}</span>
                        </h1>
                        <span className="dash-status-pill pill-op">
                            <span className="status-dot"></span>
                            @{user.username}
                        </span>
                    </div>
                    <div className="dash-hero-right">
                        <div className="dash-hero-stat">
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span className="stat-label" style={{ marginTop: '0.5rem' }}>Profil Utilisateur</span>
                        </div>
                    </div>
                </div>
                <div className="hero-wave">
                    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
                        <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />
                    </svg>
                </div>
            </section>

            {/* ── Profile Content ── */}
            <section className="dash-content">
                {/* Success banner for user creation */}
                {(status === 'user-created' || userCreated) && (
                    <div className="profile-success-banner">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M20 6 9 17l-5-5" />
                        </svg>
                        Utilisateur créé avec succès !
                    </div>
                )}

                <div className="profile-grid">
                    {/* ── Card 1: Update Profile ── */}
                    <div className="profile-card">
                        <div className="profile-card-header">
                            <div className="profile-card-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}>
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="profile-card-title">Informations du profil</h3>
                                <p className="profile-card-desc">Modifier votre nom et nom d'utilisateur</p>
                            </div>
                        </div>
                        <form onSubmit={submitProfile} className="profile-form">
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="profile-name">Nom complet</label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    className="create-input"
                                    value={profileForm.data.name}
                                    onChange={(e) => profileForm.setData('name', e.target.value)}
                                    placeholder="Votre nom"
                                />
                                {profileForm.errors.name && <span className="field-error">{profileForm.errors.name}</span>}
                            </div>
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="profile-username">Nom d'utilisateur</label>
                                <input
                                    id="profile-username"
                                    type="text"
                                    className="create-input"
                                    value={profileForm.data.username}
                                    onChange={(e) => profileForm.setData('username', e.target.value)}
                                    placeholder="Nom d'utilisateur"
                                />
                                {profileForm.errors.username && <span className="field-error">{profileForm.errors.username}</span>}
                            </div>
                            <div className="profile-form-actions">
                                <button type="submit" className="save-btn" disabled={profileForm.processing} style={{ opacity: profileForm.processing ? 0.7 : 1 }}>
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <path d="M20 6 9 17l-5-5" />
                                    </svg>
                                    {profileForm.processing ? 'Enregistrement...' : 'Enregistrer'}
                                </button>
                                {profileSaved && <span className="saved-msg">✓ Profil mis à jour</span>}
                            </div>
                        </form>
                    </div>

                    {/* ── Card 2: Change Password ── */}
                    <div className="profile-card">
                        <div className="profile-card-header">
                            <div className="profile-card-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="profile-card-title">Mot de passe</h3>
                                <p className="profile-card-desc">Modifier votre mot de passe</p>
                            </div>
                        </div>
                        <form onSubmit={submitPassword} className="profile-form">
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="current_password">Mot de passe actuel</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="current_password"
                                        type={showPasswords.current ? 'text' : 'password'}
                                        className="create-input"
                                        value={passwordForm.data.current_password}
                                        onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                        placeholder="••••••••"
                                        style={{ paddingRight: '2.5rem' }}
                                    />
                                    <button type="button" onClick={() => setShowPasswords(p => ({ ...p, current: !p.current }))} className="password-toggle-btn">
                                        {showPasswords.current ? (
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" /></svg>
                                        ) : (
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                        )}
                                    </button>
                                </div>
                                {passwordForm.errors.current_password && <span className="field-error">{passwordForm.errors.current_password}</span>}
                            </div>
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="new_password">Nouveau mot de passe</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="new_password"
                                        type={showPasswords.new ? 'text' : 'password'}
                                        className="create-input"
                                        value={passwordForm.data.password}
                                        onChange={(e) => passwordForm.setData('password', e.target.value)}
                                        placeholder="••••••••"
                                        style={{ paddingRight: '2.5rem' }}
                                    />
                                    <button type="button" onClick={() => setShowPasswords(p => ({ ...p, new: !p.new }))} className="password-toggle-btn">
                                        {showPasswords.new ? (
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" /></svg>
                                        ) : (
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                        )}
                                    </button>
                                </div>
                                {passwordForm.errors.password && <span className="field-error">{passwordForm.errors.password}</span>}
                            </div>
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="password_confirmation">Confirmer le mot de passe</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="password_confirmation"
                                        type={showPasswords.confirm ? 'text' : 'password'}
                                        className="create-input"
                                        value={passwordForm.data.password_confirmation}
                                        onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                        placeholder="••••••••"
                                        style={{ paddingRight: '2.5rem' }}
                                    />
                                    <button type="button" onClick={() => setShowPasswords(p => ({ ...p, confirm: !p.confirm }))} className="password-toggle-btn">
                                        {showPasswords.confirm ? (
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" /></svg>
                                        ) : (
                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                        )}
                                    </button>
                                </div>
                                {passwordForm.errors.password_confirmation && <span className="field-error">{passwordForm.errors.password_confirmation}</span>}
                            </div>
                            <div className="profile-form-actions">
                                <button type="submit" className="save-btn" disabled={passwordForm.processing} style={{ opacity: passwordForm.processing ? 0.7 : 1 }}>
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                    {passwordForm.processing ? 'Modification...' : 'Modifier le mot de passe'}
                                </button>
                                {passwordSaved && <span className="saved-msg">✓ Mot de passe modifié</span>}
                            </div>
                        </form>
                    </div>
                </div>

                {/* ── Card 3: Add User (full width) ── */}
                <div className="profile-card profile-card-full">
                    <div className="profile-card-header">
                        <div className="profile-card-icon" style={{ background: 'var(--yellow-bg)', color: '#c59d00' }}>
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="8.5" cy="7" r="4" />
                                <line x1="20" y1="8" x2="20" y2="14" />
                                <line x1="23" y1="11" x2="17" y2="11" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="profile-card-title">Ajouter un utilisateur</h3>
                            <p className="profile-card-desc">Créer un nouveau compte utilisateur</p>
                        </div>
                    </div>
                    <form onSubmit={submitCreateUser} className="profile-form">
                        <div className="profile-form-row">
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="new-name">Nom complet</label>
                                <input
                                    id="new-name"
                                    type="text"
                                    className="create-input"
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Nom complet"
                                />
                                {createForm.errors.name && <span className="field-error">{createForm.errors.name}</span>}
                            </div>
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="new-username">Nom d'utilisateur</label>
                                <input
                                    id="new-username"
                                    type="text"
                                    className="create-input"
                                    value={createForm.data.username}
                                    onChange={(e) => createForm.setData('username', e.target.value)}
                                    placeholder="Nom d'utilisateur"
                                />
                                {createForm.errors.username && <span className="field-error">{createForm.errors.username}</span>}
                            </div>
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="new-password">Mot de passe</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    className="create-input"
                                    value={createForm.data.password}
                                    onChange={(e) => createForm.setData('password', e.target.value)}
                                    placeholder="Min. 8 caractères"
                                />
                                {createForm.errors.password && <span className="field-error">{createForm.errors.password}</span>}
                            </div>
                            <div className="profile-form-group">
                                <label className="auth-label" htmlFor="new-password-confirm">Confirmer</label>
                                <input
                                    id="new-password-confirm"
                                    type="password"
                                    className="create-input"
                                    value={createForm.data.password_confirmation}
                                    onChange={(e) => createForm.setData('password_confirmation', e.target.value)}
                                    placeholder="Confirmer le mot de passe"
                                />
                            </div>
                        </div>
                        <div className="profile-form-actions">
                            <button type="submit" className="save-btn" disabled={createForm.processing} style={{ opacity: createForm.processing ? 0.7 : 1 }}>
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                                {createForm.processing ? 'Création...' : 'Créer l\'utilisateur'}
                            </button>
                        </div>
                    </form>
                </div>
            </section>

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
