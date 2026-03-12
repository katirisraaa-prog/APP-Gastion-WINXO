import { Head, useForm, Link } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/Components/Card';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        code_sap: '',
        superviseur: '',
        technology_type: 'TPE',
        type_tpe: 'Android',
        tpe_num_serie: '',
        sim_num_appel: '',
        sim_serie: '',
        sim_operator: '',
        fusion_num_serie: '',
        fusion_version: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/formulaires');
    };

    return (
        <div className="formulaire-page">
            <Head title="Nouveau Formulaire - Winxo TPE" />

            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/stations" className="navbar-brand">
                        <img src="/images/winxo-logo.png" alt="Winxo" className="navbar-logo" />
                        <span className="brand-text">Winxo</span>
                        <span className="brand-divider">|</span>
                        <span className="brand-sub">Formulaires TPE</span>
                    </Link>
                    <div className="navbar-actions">
                        <Link href="/formulaires" className="back-link">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            <span>Retour</span>
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="formulaire-container">
                <Card className="formulaire-card">
                    <CardHeader>
                        <div className="formulaire-icon-wrap">
                            <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="var(--green)" strokeWidth="1.5">
                                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <CardTitle>Créer un formulaire de livraison</CardTitle>
                        <CardDescription>
                            Renseignez les informations de la livraison. Un email sera envoyé automatiquement au superviseur.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} id="create-formulaire">
                            <div className="auth-form-group">
                                <label className="auth-label" htmlFor="code_sap">Code SAP</label>
                                <input
                                    id="code_sap"
                                    type="text"
                                    className="create-input"
                                    value={data.code_sap}
                                    onChange={(e) => setData('code_sap', e.target.value)}
                                    required
                                    autoFocus
                                    placeholder="Ex: SAP-001234"
                                />
                                {errors.code_sap && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.code_sap}</span>}
                            </div>

                            <div className="auth-form-group">
                                <label className="auth-label" htmlFor="superviseur">Email Superviseur</label>
                                <input
                                    id="superviseur"
                                    type="email"
                                    className="create-input"
                                    value={data.superviseur}
                                    onChange={(e) => setData('superviseur', e.target.value)}
                                    required
                                    placeholder="superviseur@example.com"
                                />
                                {errors.superviseur && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.superviseur}</span>}
                            </div>

                            <div className="auth-form-group">
                                <label className="auth-label" htmlFor="technology_type">Type de Technologie</label>
                                <select
                                    id="technology_type"
                                    className="create-input"
                                    value={data.technology_type}
                                    onChange={(e) => setData('technology_type', e.target.value)}
                                    required
                                >
                                    <option value="TPE">TPE</option>
                                    <option value="Fusion">Fusion</option>
                                    <option value="SIM">SIM</option>
                                </select>
                                {errors.technology_type && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.technology_type}</span>}
                            </div>

                            {data.technology_type === 'TPE' && (
                                <>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="type_tpe">Modèle TPE</label>
                                        <select
                                            id="type_tpe"
                                            className="create-input"
                                            value={data.type_tpe}
                                            onChange={(e) => setData('type_tpe', e.target.value)}
                                            required={data.technology_type === 'TPE'}
                                        >
                                            <option value="Android">Android</option>
                                            <option value="Veriphone">Veriphone</option>
                                        </select>
                                        {errors.type_tpe && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.type_tpe}</span>}
                                    </div>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="tpe_num_serie">Numéro de Série TPE</label>
                                        <input
                                            id="tpe_num_serie"
                                            type="text"
                                            className="create-input"
                                            value={data.tpe_num_serie}
                                            onChange={(e) => setData('tpe_num_serie', e.target.value)}
                                            required={data.technology_type === 'TPE'}
                                            placeholder=""
                                        />
                                        {errors.tpe_num_serie && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.tpe_num_serie}</span>}
                                    </div>
                                </>
                            )}

                            {data.technology_type === 'Fusion' && (
                                <>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="fusion_num_serie">Numéro de Série Fusion</label>
                                        <input
                                            id="fusion_num_serie"
                                            type="text"
                                            className="create-input"
                                            value={data.fusion_num_serie}
                                            onChange={(e) => setData('fusion_num_serie', e.target.value)}
                                            required={data.technology_type === 'Fusion'}
                                            placeholder="ex B2505011"
                                        />
                                        {errors.fusion_num_serie && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.fusion_num_serie}</span>}
                                    </div>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="fusion_version">Version Fusion</label>
                                        <input
                                            id="fusion_version"
                                            type="text"
                                            className="create-input"
                                            value={data.fusion_version}
                                            onChange={(e) => setData('fusion_version', e.target.value)}
                                            required={data.technology_type === 'Fusion'}
                                            placeholder="Ex: v3"
                                        />
                                        {errors.fusion_version && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.fusion_version}</span>}
                                    </div>
                                </>
                            )}

                            {data.technology_type === 'SIM' && (
                                <>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="sim_num_appel">Numéro d'Appel SIM</label>
                                        <input
                                            id="sim_num_appel"
                                            type="text"
                                            className="create-input"
                                            value={data.sim_num_appel}
                                            onChange={(e) => setData('sim_num_appel', e.target.value)}
                                            required={data.technology_type === 'SIM'}
                                            placeholder="Ex: 0612345678"
                                        />
                                        {errors.sim_num_appel && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.sim_num_appel}</span>}
                                    </div>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="sim_serie">Série SIM</label>
                                        <input
                                            id="sim_serie"
                                            type="text"
                                            className="create-input"
                                            value={data.sim_serie}
                                            onChange={(e) => setData('sim_serie', e.target.value)}
                                            required={data.technology_type === 'SIM'}
                                            placeholder="Ex: 892120000000000"
                                        />
                                        {errors.sim_serie && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.sim_serie}</span>}
                                    </div>
                                    <div className="auth-form-group">
                                        <label className="auth-label" htmlFor="sim_operator">Opérateur SIM</label>

                                        <select  className="create-input" name="sim_operator" id="sim_operator">
                                            <option value="Inwi">Inwi</option>
                                            <option value selected ="Orange">Orange</option>
                                            <option value="Meditel">Meditel</option>
                                        </select>
                                        {/* <input
                                            id="sim_operator"
                                            type="text"
                                            className="create-input"
                                            value={data.sim_operator}
                                            onChange={(e) => setData('sim_operator', e.target.value)}
                                            required={data.technology_type === 'SIM'}
                                            placeholder="Ex: Inwi"
                                        /> */}
                                        {errors.sim_operator && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.sim_operator}</span>}
                                    </div>
                                </>
                            )}
                        </form>
                    </CardContent>

                    <CardFooter>
                        <button
                            type="submit"
                            form="create-formulaire"
                            className="auth-submit-btn"
                            disabled={processing}
                            style={{ opacity: processing ? 0.7 : 1 }}
                        >
                            {processing ? 'Envoi en cours...' : 'Envoyer l\'email'}
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
