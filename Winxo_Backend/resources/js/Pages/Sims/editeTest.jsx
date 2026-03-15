import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';

export default function Edit({ station, all_socles = [] }) {
    const [saved, setSaved] = useState(false);
    
    // UI State for the Socle Selection Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTpeSerial, setActiveTpeSerial] = useState('');

    const existingAndroid = station.tpes ? station.tpes.filter(t => t.type_TPE === 'Android').map(t => t.num_serie) : [];
    const existingVeriphone = station.tpes ? station.tpes.filter(t => t.type_TPE === 'Veriphone').map(t => t.num_serie) : [];

    const initialAndroidSerials = Array(station.nombre_de_tpe_android || 0).fill('').map((_, i) => existingAndroid[i] || '');
    const initialVeriphoneSerials = Array(station.nombre_de_tpe_veriphone || 0).fill('').map((_, i) => existingVeriphone[i] || '');

    const existingOnduleur = station.onduleurs && station.onduleurs.length > 0 ? station.onduleurs[0] : null;
    const existingSims = station.sims && station.sims.length > 0 ? station.sims.map(s => ({ operator: s.operator, num_appel: s.num_appel, sim_serie: s.sim_serie })) : [];
    
    // 1st: Renamed naming reference to match 'station_socle' logic
    const existingStationSocle = station.socles && station.socles.length > 0 ? station.socles[0] : null;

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
        station_socle_serie: existingStationSocle ? existingStationSocle.socle_serie : '', // Renamed
    });

    // 2nd: Function to clear (delete) a specific serial number
    const handleClearSerial = (field, index) => {
        const newSerials = [...data[field]];
        newSerials[index] = ''; 
        setData(field, newSerials);
    };

    // 3rd: Document Download logic with Socle selection
    const openDownloadModal = (serial) => {
        if (!serial) return alert("Veuillez saisir un numéro de série d'abord.");
        setActiveTpeSerial(serial);
        setIsModalOpen(true);
    };

    const handleDownloadSubmit = (socleId) => {
        if (!socleId) return;
        window.open(`/stations/${station.numero}/generate-doc?tpe=${activeTpeSerial}&socle_id=${socleId}`, '_blank');
        setIsModalOpen(false);
    };

    const handleSerialChange = (field, index, value) => {
        const newSerials = [...data[field]];
        newSerials[index] = value;
        setData(field, newSerials);
    };

    const handleToggle = (field, onVal, offVal) => {
        setData(field, data[field] === onVal ? offVal : onVal);
    };

    const handleNumber = (field, delta, serialField) => {
        const newVal = Math.max(0, parseInt(data[field]) + delta);
        const newSerials = [...data[serialField]];
        if (delta > 0) { newSerials.push(''); } 
        else if (delta < 0 && newSerials.length > 0) { newSerials.pop(); }
        setData((prev) => ({ ...prev, [field]: newVal, [serialField]: newSerials }));
    };

    const handleSave = () => {
        put(`/stations/${station.numero}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSaved(true);
                setTimeout(() => setSaved(false), 2500);
            },
        });
    };

    return (
        <div className="station-list-page">
            <Head title={`Modifier ${station.nom_station}`} />

            {/* SOCLE SELECTION MODAL */}
            {isModalOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                        <h3 style={{ marginBottom: '1rem', color: '#0A1E3D' }}>Générer Document .docs</h3>
                        <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>TPE: <strong>{activeTpeSerial}</strong></p>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Choisir le Socle :</label>
                        <select 
                            className="dash-select" 
                            style={{ width: '100%', marginBottom: '1.5rem' }}
                            onChange={(e) => handleDownloadSubmit(e.target.value)}
                            defaultValue=""
                        >
                            <option value="" disabled>Sélectionner un socle...</option>
                            {all_socles.length > 0 ? all_socles.map(s => (
                                <option key={s.id} value={s.id}>{s.socle_serie}</option>
                            )) : <option disabled>Aucun socle disponible</option>}
                        </select>
                        <button onClick={() => setIsModalOpen(false)} style={{ width: '100%', padding: '0.6rem', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Annuler</button>
                    </div>
                </div>
            )}

            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Modifier {station.code_sap}</span>
                    </Link>
                </div>
            </nav>

            <section className="dash-content">
                <div className="dash-grid">
                    
                    {/* TPE Android Card */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="dash-card-header"><h3>TPE Android</h3></div>
                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <div className="number-input-group">
                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', -1, 'tpe_android_serials')}>−</button>
                                <input className="num-input" type="number" value={data.nombre_de_tpe_android} readOnly />
                                <button type="button" className="num-btn" onClick={() => handleNumber('nombre_de_tpe_android', 1, 'tpe_android_serials')}>+</button>
                            </div>
                            <div style={{ flex: 1, display: 'grid', gap: '0.8rem', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
                                {data.tpe_android_serials.map((serial, index) => (
                                    <div key={`android-${index}`} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <input
                                            className="create-input"
                                            style={{ flex: 1 }}
                                            type="text"
                                            placeholder={`N° Série TPE Android ${index + 1}`}
                                            value={serial}
                                            onChange={(e) => handleSerialChange('tpe_android_serials', index, e.target.value)}
                                        />
                                        {/* Requirement 2: Delete Serial */}
                                        <button onClick={() => handleClearSerial('tpe_android_serials', index)} style={{ background: '#fee2e2', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }} title="Supprimer">🗑️</button>
                                        {/* Requirement 3: Download Button */}
                                        <button onClick={() => openDownloadModal(serial)} style={{ background: '#0A1E3D', color: 'white', border: 'none', padding: '0.5rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' }}>DOC</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Requirement 1: Station Socle Table Reference */}
                    <div className="dash-card">
                        <div className="dash-card-header"><h3>STATION SOCLE — Numéro de Série</h3></div>
                        <input
                            className="create-input"
                            type="text"
                            placeholder="N° Série du Socle"
                            value={data.station_socle_serie}
                            onChange={(e) => setData('station_socle_serie', e.target.value)}
                        />
                    </div>
                </div>

                <div className="save-row">
                    <button className="save-btn" onClick={handleSave} disabled={processing}>
                        {processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
                    </button>
                    {saved && <span className="saved-msg" style={{ marginLeft: '1rem' }}>✓ Données mises à jour</span>}
                </div>
            </section>
        </div>
    );
}