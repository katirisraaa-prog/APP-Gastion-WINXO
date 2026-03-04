import { Head, useForm, Link } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/Components/Card';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        code_sap: '',
        superviseur: '',
        type_tpe: 'Android',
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
                            Renseignez les informations du TPE. Un lien unique sera généré pour le superviseur.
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
                                <label className="auth-label" htmlFor="superviseur">Superviseur</label>
                                <input
                                    id="superviseur"
                                    type="text"
                                    className="create-input"
                                    value={data.superviseur}
                                    onChange={(e) => setData('superviseur', e.target.value)}
                                    required
                                    placeholder="Nom du superviseur"
                                />
                                {errors.superviseur && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.superviseur}</span>}
                            </div>

                            <div className="auth-form-group">
                                <label className="auth-label" htmlFor="type_tpe">Type TPE</label>
                                <select
                                    id="type_tpe"
                                    className="create-input"
                                    value={data.type_tpe}
                                    onChange={(e) => setData('type_tpe', e.target.value)}
                                    required
                                >
                                    <option value="Android">Android</option>
                                    <option value="Veriphone">Veriphone</option>
                                </select>
                                {errors.type_tpe && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.type_tpe}</span>}
                            </div>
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
                            {processing ? 'Création...' : 'Créer le formulaire'}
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
