import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Select from 'react-select';

export default function Create({ stations }) {
    const { data, setData, post, processing, errors } = useForm({
        id_station: '',
        num_serie: '',
        type_TPE: 'Android',
    });

    const handleSubmit = () => {
        post('/tpes');
    };

    return (
        <div className="station-list-page">
            <Head title="Nouveau TPE - Winxo" />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/tpes" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Nouveau TPE</span>
                    </Link>
                    <div className="navbar-actions">
                        <Link href="/tpes" className="back-link">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            Tous les TPE
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />
                <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="dash-hero-left">
                        <div className="dash-hero-code">Création d'un nouveau TPE</div>
                        <h1 className="dash-hero-title">Ajouter un TPE</h1>
                        <span className="dash-status-pill pill-op">
                            <span className="status-dot"></span>
                            Nouveau
                        </span>
                    </div>
                </div>
                <div className="hero-wave">
                    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
                        <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />
                    </svg>
                </div>
            </section>

            {/* Form Content */}
            <section className="dash-content">
                <div className="dash-grid">
                    {/* Station */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Station</h3>
                        </div>
                        <Select
                            placeholder="-- Sélectionner une station --"
                            options={stations.map((station) => ({
                                value: station.numero,
                                label: `${station.code_sap} - ${station.nom_station}`
                            }))}
                            value={
                                data.id_station
                                    ? {
                                        value: data.id_station,
                                        label: (() => { const s = stations.find(s => String(s.numero) === String(data.id_station)); return s ? `${s.code_sap} - ${s.nom_station}` : ''; })()
                                    }
                                    : null
                            }
                            onChange={(option) => setData('id_station', option ? String(option.value) : '')}
                            isClearable
                            isSearchable
                            className="react-select-container"
                            classNamePrefix="react-select"
                        />
                        {errors.id_station && <span className="field-error">{errors.id_station}</span>}
                    </div>

                    {/* N° Série */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>N° Série</h3>
                        </div>
                        <input
                            className="create-input"
                            type="text"
                            value={data.num_serie}
                            onChange={(e) => setData('num_serie', e.target.value)}
                        />
                        {errors.num_serie && <span className="field-error">{errors.num_serie}</span>}
                    </div>

                    {/* Type de TPE */}
                    <div className="dash-card">
                        <div className="dash-card-header">
                            <h3>Type de TPE</h3>
                        </div>
                        <select
                            className="dash-select"
                            value={data.type_TPE}
                            onChange={(e) => setData('type_TPE', e.target.value)}
                        >
                            <option value="Android">Android</option>
                            <option value="Veriphone">Veriphone</option>
                        </select>
                        {errors.type_TPE && <span className="field-error">{errors.type_TPE}</span>}
                    </div>
                </div>

                {/* Submit Row */}
                <div className="save-row">
                    <button
                        className="save-btn"
                        onClick={handleSubmit}
                        disabled={processing}
                        style={{ opacity: processing ? 0.7 : 1 }}
                    >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        {processing ? 'Enregistrement en cours...' : 'Enregistrer le TPE'}
                    </button>
                    {Object.keys(errors).length > 0 && (
                        <span className="field-error" style={{ marginLeft: '1rem' }}>
                            Veuillez corriger les erreurs ci-dessus
                        </span>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="site-footer">
                <div className="footer-inner">
                    <Link href="/tpes" className="footer-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />
                    </Link>
                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo</p>
                </div>
            </footer>
        </div>
    );
}
