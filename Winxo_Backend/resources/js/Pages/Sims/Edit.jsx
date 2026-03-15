
import { useState } from 'react';

import { Head, Link, useForm, router } from '@inertiajs/react';



export default function Edit({ station }) {

    const [saved, setSaved] = useState(false);



    const existingAndroid = station.tpes ? station.tpes.filter(t => t.type_TPE === 'Android').map(t => t.num_serie) : [];

    const existingVeriphone = station.tpes ? station.tpes.filter(t => t.type_TPE === 'Veriphone').map(t => t.num_serie) : [];



    const initialAndroidSerials = Array(station.nombre_de_tpe_android || 0).fill('').map((_, i) => existingAndroid[i] || '');

    const initialVeriphoneSerials = Array(station.nombre_de_tpe_veriphone || 0).fill('').map((_, i) => existingVeriphone[i] || '');



    const existingOnduleur = station.onduleurs && station.onduleurs.length > 0 ? station.onduleurs[0] : null;

    const existingSims = station.sims && station.sims.length > 0 ? station.sims.map(s => ({ operator: s.operator, num_appel: s.num_appel, sim_serie: s.sim_serie })) : [];

    const existingSocle = station.socles && station.socles.length > 0 ? station.socles[0] : null;



    const { data, setData, put, processing, errors, setError, clearErrors } = useForm({

        statut_de_la_station: station.statut_de_la_station || '',

        fusion_installe: station.fusion_installe || '',

        num_serie_fusion: station.fusions && station.fusions.length > 0 ? station.fusions[0].num_serie_fusion : '',

        version: station.fusions && station.fusions.length > 0 ? station.fusions[0].version : '',

        telejaugeage_installe: station.telejaugeage_installe || '',

        fidelite: station.fidelite || '',

        nombre_de_tpe_android: station.nombre_de_tpe_android || 0,

        nombre_de_tpe_veriphone: station.nombre_de_tpe_veriphone || 0,

        SNTL: station.SNTL ? true : false,

        code_sap: station.code_sap || '',

        nom_station: station.nom_station || '',

        type_station: station.type_station || '',

        tpe_android_serials: initialAndroidSerials,

        tpe_veriphone_serials: initialVeriphoneSerials,

        onduleur_installe: existingOnduleur ? 'Oui' : '',

        onduleur_num_serie: existingOnduleur ? existingOnduleur.num_serie : '',

        sims: existingSims,

        socle_serie: existingSocle ? existingSocle.socle_serie : '',

    });



    const handleToggle = (field, onVal, offVal) => {

        setData(field, data[field] === onVal ? offVal : onVal);

    };



    const handleNumber = (field, delta, serialField) => {

        const newVal = Math.max(0, parseInt(data[field]) + delta);

        const newSerials = [...data[serialField]];

        if (delta > 0) {

            newSerials.push('');

        } else if (delta < 0 && newSerials.length > 0) {

            newSerials.pop();

        }

        setData((prevData) => ({

            ...prevData,

            [field]: newVal,

            [serialField]: newSerials

        }));

    };



    const handleSerialChange = (field, index, value) => {

        const newSerials = [...data[field]];

        newSerials[index] = value;

        setData(field, newSerials);

    };



    const handleAddSim = () => {

        setData('sims', [...data.sims, { operator: 'IAM', num_appel: '', sim_serie: '' }]);

    };



    const handleRemoveSim = (index) => {

        const newSims = [...data.sims];

        newSims.splice(index, 1);

        setData('sims', newSims);

    };



    const handleSimChange = (index, field, value) => {

        const newSims = [...data.sims];

        newSims[index][field] = value;

        setData('sims', newSims);

    };



    const handleSave = () => {

        clearErrors();

        let valid = true;

        let newErrors = {};



        data.tpe_android_serials.forEach((serial, index) => {

            if (!serial.trim()) {

                valid = false;

                newErrors[`tpe_android_serials.${index}`] = 'Le numéro de série est requis';

            }

        });



        data.tpe_veriphone_serials.forEach((serial, index) => {

            if (!serial.trim()) {

                valid = false;

                newErrors[`tpe_veriphone_serials.${index}`] = 'Le numéro de série est requis';

            }

        });



        if (data.fusion_installe === 'Oui') {

            if (!data.num_serie_fusion.trim()) {

                valid = false;

                newErrors['num_serie_fusion'] = 'Le numéro de série est requis';

            }

        }



        if (data.onduleur_installe === 'Oui') {

            if (!data.onduleur_num_serie.trim()) {

                valid = false;

                newErrors['onduleur_num_serie'] = 'Le numéro de série est requis';

            }

        }



        data.sims.forEach((sim, index) => {

            if (!sim.num_appel.trim()) {

                valid = false;

                newErrors[`sims.${index}.num_appel`] = 'Numéro d\'appel est requis';

            }

            if (!sim.sim_serie.trim()) {

                valid = false;

                newErrors[`sims.${index}.sim_serie`] = 'Numéro de série est requis';

            }

        });



        if (!valid) {

            Object.keys(newErrors).forEach(key => setError(key, newErrors[key]));

            return;

        }



        put(`/stations/${station.numero}`, {

            preserveScroll: true,

            onSuccess: () => {

                setSaved(true);

                setTimeout(() => setSaved(false), 2500);



                // Auto-download Accusé de Réception if TPEs exist

                if ((parseInt(data.nombre_de_tpe_android) > 0 || parseInt(data.nombre_de_tpe_veriphone) > 0)) {

                    window.open(`/stations/${station.numero}/accuse-reception`, '_blank');

                }

            },

        });

    };



    const handleDelete = () => {

        if (window.confirm(`Êtes-vous sûr de vouloir supprimer la station "${station.nom_station}" ?\n\nCette action est irréversible.`)) {

            router.delete(`/stations/${station.numero}`);

        }

    };



    return (

        <div className="station-list-page">

            <Head title={`Modifier ${station.nom_station} - Winxo`} />



            {/* Navbar */}

            <nav className="navbar">

                <div className="navbar-inner">

                    <Link href="/stations" className="navbar-brand">

                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />

                        <span className="brand-divider">|</span>

                        <span className="brand-sub">Modifier {station.code_sap}</span>

                    </Link>

                    <div className="navbar-actions">

                        <Link href={`/stations/${station.numero}`} className="back-link">

                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">

                                <path d="M19 12H5M12 19l-7-7 7-7" />

                            </svg>

                            Détails de la station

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



            {/* Dashboard Header */}

            <section className="dash-hero" style={{ backgroundImage: 'url(/images/Slide_01_50578a0eff.webp)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>

                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 30, 61, 0.85), rgba(0, 50, 80, 0.75))', zIndex: 0 }} />

                <div className="dash-hero-inner" style={{ position: 'relative', zIndex: 1 }}>

                    <div className="dash-hero-left">

                        <div className="dash-hero-code">{station.code_sap} · {station.type_station}</div>

                        <h1 className="dash-hero-title">{station.nom_station}</h1>

                        <span className={`dash-status-pill ${data.statut_de_la_station === 'Opérationnelle' ? 'pill-op' : 'pill-off'}`}>

                            <span className="status-dot"></span>

                            {data.statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'}

                        </span>

                    </div>

                    <div className="dash-hero-right">

                        <div className="dash-hero-stat">

                            <span className="stat-number">{(parseInt(data.nombre_de_tpe_android) || 0) + (parseInt(data.nombre_de_tpe_veriphone) || 0)}</span>

                            <span className="stat-label">TPE installés</span>

                        </div>

                        <div className="dash-hero-stat">

                            <span className="stat-number stat-android">{data.nombre_de_tpe_android}</span>

                            <span className="stat-label">Android</span>

                        </div>

                        <div className="dash-hero-stat">

                            <span className="stat-number stat-veri">{data.nombre_de_tpe_veriphone}</span>

                            <span className="stat-label">Veriphone</span>

                        </div>

                    </div>

                </div>

                <div className="hero-wave">

                    <svg viewBox="0 0 1440 120" preserveAspectRatio="none">

                        <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,80 1440,60 L1440,120 L0,120 Z" fill="#f8f9fc" />

                    </svg>

                </div>

            </section>



            {/* Dashboard Content */}

            <section className="dash-content">

                <div className="dash-grid">

                    {/* Status Card */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>Statut de la station</h3>

                        </div>

                        <select

                            className="dash-select"

                            value={data.statut_de_la_station}

                            onChange={(e) => setData('statut_de_la_station', e.target.value)}

                        >

                            <option value="Opérationnelle">Opérationnelle</option>

                            <option value="">Inactive</option>

                        </select>

                    </div>



                    {/* Fusion Toggle */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>Fusion installée</h3>

                        </div>

                        <button

                            className={`toggle-btn ${data.fusion_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}

                            onClick={() => handleToggle('fusion_installe', 'Oui', '')}

                            type="button"

                        >

                            <div className="toggle-track">

                                <div className="toggle-thumb"></div>

                            </div>

                            <span className="toggle-text">

                                {data.fusion_installe === 'Oui' ? 'Installée' : 'Non installée'}

                            </span>

                        </button>

                    </div>



                    {data.fusion_installe === 'Oui' && (

                        <>

                            <div className="dash-card">

                                <div className="dash-card-header">

                                    <h3>Numéro de Série (Fusion)</h3>

                                </div>

                                <input

                                    className="create-input"

                                    type="text"

                                    placeholder="N° Série Fusion"

                                    value={data.num_serie_fusion}

                                    onChange={(e) => setData('num_serie_fusion', e.target.value)}

                                />

                                {errors.num_serie_fusion && <span className="field-error" style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.num_serie_fusion}</span>}

                            </div>

                            <div className="dash-card">

                                <div className="dash-card-header">

                                    <h3>Version (Fusion)</h3>

                                </div>

                                <input

                                    className="create-input"

                                    type="text"

                                    placeholder="Version"

                                    value={data.version}

                                    onChange={(e) => setData('version', e.target.value)}

                                />

                                {errors.version && <span className="field-error" style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.version}</span>}

                            </div>

                        </>

                    )}



                    {/* Onduleur Toggle */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>Onduleur installé</h3>

                        </div>

                        <button

                            className={`toggle-btn ${data.onduleur_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}

                            onClick={() => handleToggle('onduleur_installe', 'Oui', '')}

                            type="button"

                        >

                            <div className="toggle-track">

                                <div className="toggle-thumb"></div>

                            </div>

                            <span className="toggle-text">

                                {data.onduleur_installe === 'Oui' ? 'Installé' : 'Non installé'}

                            </span>

                        </button>

                    </div>



                    {data.onduleur_installe === 'Oui' && (

                        <div className="dash-card">

                            <div className="dash-card-header">

                                <h3>Numéro de Série (Onduleur)</h3>

                            </div>

                            <input

                                className="create-input"

                                type="text"

                                placeholder="N° Série Onduleur"

                                value={data.onduleur_num_serie}

                                onChange={(e) => setData('onduleur_num_serie', e.target.value)}

                            />

                            {errors.onduleur_num_serie && <span className="field-error" style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.onduleur_num_serie}</span>}

                        </div>

                    )}



                    {/* Telejaugeage Toggle */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>Téléjaugeage</h3>

                        </div>

                        <button

                            className={`toggle-btn ${data.telejaugeage_installe === 'Oui' ? 'toggle-on' : 'toggle-off'}`}

                            onClick={() => handleToggle('telejaugeage_installe', 'Oui', '')}

                            type="button"

                        >

                            <div className="toggle-track">

                                <div className="toggle-thumb"></div>

                            </div>

                            <span className="toggle-text">

                                {data.telejaugeage_installe === 'Oui' ? 'Installé' : 'Non installé'}

                            </span>

                        </button>

                    </div>



                    {/* Fidelite Toggle */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>Programme Fidélité</h3>

                        </div>

                        <button

                            className={`toggle-btn ${data.fidelite === 'OUI' ? 'toggle-on' : 'toggle-off'}`}

                            onClick={() => handleToggle('fidelite', 'OUI', 'NON')}

                            type="button"

                        >

                            <div className="toggle-track">

                                <div className="toggle-thumb"></div>

                            </div>

                            <span className="toggle-text">

                                {data.fidelite === 'OUI' ? 'Activé' : 'Désactivé'}

                            </span>

                        </button>

                    </div>



                    {/* TPE Installés (computed) */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>Nombre de TPE installés</h3>

                        </div>

                        <div className="number-input-group disabled-group" style={{ opacity: 0.6, cursor: 'not-allowed', backgroundColor: '#e9ecef', borderRadius: '8px' }}>

                            <input

                                className="num-input"

                                type="number"

                                value={(parseInt(data.nombre_de_tpe_android) || 0) + (parseInt(data.nombre_de_tpe_veriphone) || 0)}

                                readOnly

                                disabled

                                style={{ backgroundColor: 'transparent', cursor: 'not-allowed' }}

                            />

                        </div>

                    </div>



                    {/* TPE Android */}

                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>

                        <div className="dash-card-header">

                            <h3>TPE Android</h3>

                        </div>

                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                            <div className="number-input-group">

                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', -1, 'tpe_android_serials')}>−</button>

                                <input className="num-input" type="number" value={data.nombre_de_tpe_android} readOnly />

                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', 1, 'tpe_android_serials')}>+</button>

                            </div>

                            <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>

                                {data.tpe_android_serials.map((serial, index) => (

                                    <div key={`android-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>

                                        <input
 
                                            className="create-input"

                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: errors[`tpe_android_serials.${index}`] ? '1px solid #ef4444' : '1px solid var(--border)' }}

                                            type="text"

                                            placeholder={`N° Série TPE Android ${index + 1}`}

                                            value={serial}

                                            onChange={(e) => handleSerialChange('tpe_android_serials', index, e.target.value)}

                                        />

                                        {errors[`tpe_android_serials.${index}`] && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors[`tpe_android_serials.${index}`]}</span>}

                                    </div>

                                ))}

                            </div>

                        </div>

                    </div>



                    {/* TPE Veriphone */}

                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>

                        <div className="dash-card-header">

                            <h3>TPE Veriphone</h3>

                        </div>

                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                            <div className="number-input-group">

                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_veriphone', -1, 'tpe_veriphone_serials')}>−</button>

                                <input className="num-input" type="number" value={data.nombre_de_tpe_veriphone} readOnly />

                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_veriphone', 1, 'tpe_veriphone_serials')}>+</button>

                            </div>

                            <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>

                                {data.tpe_veriphone_serials.map((serial, index) => (

                                    <div key={`veri-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>

                                        <input

                                            className="create-input"

                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: errors[`tpe_veriphone_serials.${index}`] ? '1px solid #ef4444' : '1px solid var(--border)' }}

                                            type="text"

                                            placeholder={`N° Série TPE Veriphone ${index + 1}`}

                                            value={serial}

                                            onChange={(e) => handleSerialChange('tpe_veriphone_serials', index, e.target.value)}

                                        />

                                        {errors[`tpe_veriphone_serials.${index}`] && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors[`tpe_veriphone_serials.${index}`]}</span>}

                                    </div>

                                ))}

                            </div>

                        </div>

                    </div>



                    {/* SOCLE ANDROID */}

                    {(parseInt(data.nombre_de_tpe_android) > 0 || parseInt(data.nombre_de_tpe_veriphone) > 0) && (

                        <div className="dash-card">

                            <div className="dash-card-header">

                                <h3>SOCLE ANDROID — Numéro de Série</h3>

                            </div>

                            <input

                                className="create-input"

                                type="text"

                                placeholder="N° Série du Socle Android"

                                value={data.socle_serie}

                                onChange={(e) => setData('socle_serie', e.target.value)}

                            />

                            {errors.socle_serie && <span className="field-error">{errors.socle_serie}</span>}

                        </div>

                    )}



                    {/* Sims */}

                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>

                        <div className="dash-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

                            <h3>Cartes SIM</h3>

                            <button

                                type="button"

                                onClick={handleAddSim}

                                style={{ background: '#f8f9fc', border: '1px solid #e2e8f0', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '500', color: '#0A1E3D', cursor: 'pointer' }}

                            >

                                + Ajouter une SIM

                            </button>

                        </div>

                        {data.sims.length === 0 ? (

                            <p style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>Aucune carte SIM ajoutée.</p>

                        ) : (

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                                {data.sims.map((sim, index) => (

                                    <div key={`sim-${index}`} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: '#f8f9fc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>

                                        <div style={{ flex: 1 }}>

                                            <select

                                                className="dash-select"

                                                value={sim.operator}

                                                onChange={(e) => handleSimChange(index, 'operator', e.target.value)}

                                                style={{ marginBottom: '0.5rem' }}

                                            >

                                                <option value="IAM">IAM</option>

                                                <option value="ORANGE">ORANGE</option>

                                                <option value="INWI">INWI</option>

                                            </select>

                                        </div>

                                        <div style={{ flex: 2 }}>

                                            <input

                                                className="create-input"

                                                style={{ border: errors[`sims.${index}.num_appel`] ? '1px solid #ef4444' : '1px solid var(--border)', marginBottom: '0.5rem' }}

                                                type="text"

                                                placeholder="N° d'appel"

                                                value={sim.num_appel}

                                                onChange={(e) => handleSimChange(index, 'num_appel', e.target.value)}

                                            />

                                            {errors[`sims.${index}.num_appel`] && <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', marginTop: '-0.3rem', marginBottom: '0.5rem' }}>{errors[`sims.${index}.num_appel`]}</span>}

                                        </div>

                                        <div style={{ flex: 2 }}>

                                            <input

                                                className="create-input"

                                                style={{ border: errors[`sims.${index}.sim_serie`] ? '1px solid #ef4444' : '1px solid var(--border)', marginBottom: '0.5rem' }}

                                                type="text"

                                                placeholder="N° de série SIM"

                                                value={sim.sim_serie}

                                                onChange={(e) => handleSimChange(index, 'sim_serie', e.target.value)}

                                            />

                                            {errors[`sims.${index}.sim_serie`] && <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', marginTop: '-0.3rem', marginBottom: '0.5rem' }}>{errors[`sims.${index}.sim_serie`]}</span>}

                                        </div>

                                        <button

                                            type="button"

                                            onClick={() => handleRemoveSim(index)}

                                            style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}

                                            title="Supprimer cette SIM"

                                        >

                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">

                                                <line x1="18" y1="6" x2="6" y2="18"></line>

                                                <line x1="6" y1="6" x2="18" y2="18"></line>

                                            </svg>

                                        </button>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>



                    {/* SNTL */}

                    <div className="dash-card">

                        <div className="dash-card-header">

                            <h3>SNTL</h3>

                        </div>

                        <button

                            className={`toggle-btn ${data.SNTL ? 'toggle-on' : 'toggle-off'}`}

                            onClick={() => setData('SNTL', !data.SNTL)}

                        >

                            <div className="toggle-track">

                                <div className="toggle-thumb"></div>

                            </div>

                            <span className="toggle-text">

                                {data.SNTL ? 'Oui' : 'Non'}

                            </span>

                        </button>

                    </div>

                </div>



                {/* Action Row */}

                <div className="save-row">

                    <Link href={`/stations/${station.numero}`} className="back-link" style={{ padding: '0.85rem 1.6rem', borderRadius: '50px', fontSize: '0.95rem', fontWeight: 700 }}>

                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">

                            <path d="M19 12H5M12 19l-7-7 7-7" />

                        </svg>

                        Retour aux détails

                    </Link>

                    <div className="save-row-right">

                        <button className="delete-btn" onClick={handleDelete} style={{ marginRight: '1rem', backgroundColor: '#fee2e2', color: '#ef4444', border: '1px solid #ef4444' }}>

                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">

                                <polyline points="3 6 5 6 21 6" />

                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />

                                <line x1="10" y1="11" x2="10" y2="17" />

                                <line x1="14" y1="11" x2="14" y2="17" />

                            </svg>

                            Supprimer la station

                        </button>

                        <button

                            className="save-btn"

                            onClick={handleSave}

                            disabled={processing}

                            style={{ opacity: processing ? 0.7 : 1 }}

                        >

                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">

                                <path d="M20 6 9 17l-5-5" />

                            </svg>

                            {processing ? 'Enregistrement...' : 'Enregistrer les modifications'}

                        </button>

                        {saved && (

                            <span className="saved-msg" style={{ marginLeft: '1rem' }}>

                                ✓ Modifications enregistrées avec succès dans la base de données

                            </span>

                        )}

                    </div>

                </div>

            </section>



            {/* Footer */}

            <footer className="site-footer">

                <div className="footer-inner">

                    <Link href="/stations" className="footer-brand">

                        <img src="/images/winxo-logo.png" alt="Winxo" className="footer-logo" />

                    </Link>

                    <p>© 2026 Winxo Group — Tableau de bord des Services stations Winxo</p>

                </div>

            </footer>

        </div>

    );

}