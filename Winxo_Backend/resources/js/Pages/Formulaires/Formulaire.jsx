import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/Components/Card';

export default function Formulaire({ delivery, token, flash }) {
    const isAlreadySubmitted = delivery.livraison_confirmee !== null;

    const { data, setData, post, processing, errors } = useForm({
        livraison_confirmee: delivery.livraison_confirmee || '',
    });

    const [submitted, setSubmitted] = useState(isAlreadySubmitted);

    const submit = (e) => {
        e.preventDefault();
        post(`/formulaire/${token}`, {
            onSuccess: () => setSubmitted(true),
        });
    };

    return (
        <div className="auth-page">
            <Head title="Confirmation de Livraison - Winxo TPE" />

            <Card className="formulaire-supervisor-card">
                <CardHeader>
                    <div className="auth-logo-wrap">
                        <img src="/images/winxo-logo.png" alt="Winxo Logo" style={{ filter: 'none' }} />
                    </div>
                    <CardTitle>Confirmation de Livraison {delivery.technology_type || 'TPE'}</CardTitle>
                    <CardDescription>
                        Veuillez vérifier les informations ci-dessous et confirmer la réception.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {/* Status message */}
                    {submitted && (
                        <div className="saved-msg" style={{
                            marginBottom: '1.5rem',
                            textAlign: 'center',
                            background: 'rgba(150, 193, 31, 0.1)',
                            padding: '0.8rem',
                            borderRadius: '8px'
                        }}>
                            ✓ Confirmation enregistrée avec succès
                        </div>
                    )}

                    {/* Read-only developer fields */}
                    <div className="readonly-fields-section">
                        <div className="readonly-section-label">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Informations de la Livraison (lecture seule)
                        </div>

                        <div className="readonly-field">
                            <span className="readonly-label">Code SAP</span>
                            <span className="readonly-value">{delivery.code_sap}</span>
                        </div>

                        <div className="readonly-field">
                            <span className="readonly-label">Superviseur</span>
                            <span className="readonly-value">{delivery.superviseur}</span>
                        </div>

                        {delivery.technology_type === 'TPE' && (
                            <>
                                <div className="readonly-field">
                                    <span className="readonly-label">Modèle TPE</span>
                                    <span className="readonly-value">
                                        <span className={`badge ${delivery.type_tpe === 'Android' ? 'badge-green' : 'badge-blue'}`}>
                                            {delivery.type_tpe}
                                        </span>
                                    </span>
                                </div>
                                <div className="readonly-field">
                                    <span className="readonly-label">N° de Série TPE</span>
                                    <span className="readonly-value">{delivery.tpe_num_serie || 'N/A'}</span>
                                </div>
                            </>
                        )}
                        {delivery.technology_type === 'Fusion' && (
                            <>
                                <div className="readonly-field">
                                    <span className="readonly-label">N° de Série Fusion</span>
                                    <span className="readonly-value">{delivery.fusion_num_serie || 'N/A'}</span>
                                </div>
                                <div className="readonly-field">
                                    <span className="readonly-label">Version Fusion</span>
                                    <span className="readonly-value">{delivery.fusion_version || 'N/A'}</span>
                                </div>
                            </>
                        )}
                        {delivery.technology_type === 'SIM' && (
                            <>
                                <div className="readonly-field">
                                    <span className="readonly-label">N° d'Appel SIM</span>
                                    <span className="readonly-value">{delivery.sim_num_appel || 'N/A'}</span>
                                </div>
                                <div className="readonly-field">
                                    <span className="readonly-label">Série SIM</span>
                                    <span className="readonly-value">{delivery.sim_serie || 'N/A'}</span>
                                </div>
                                <div className="readonly-field">
                                    <span className="readonly-label">Opérateur</span>
                                    <span className="readonly-value">{delivery.sim_operator || 'N/A'}</span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Supervisor editable field */}
                    <form onSubmit={submit} id="supervisor-form">
                        <div className="radio-section">
                            <div className="radio-section-label">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Confirmation de livraison
                            </div>

                            <div className="radio-group">
                                <label className={`radio-option ${data.livraison_confirmee === 'Oui' ? 'radio-option-active radio-option-yes' : ''}`}>
                                    <input
                                        type="radio"
                                        name="livraison_confirmee"
                                        value="Oui"
                                        checked={data.livraison_confirmee === 'Oui'}
                                        onChange={(e) => setData('livraison_confirmee', e.target.value)}
                                        disabled={isAlreadySubmitted}
                                    />
                                    <span className="radio-indicator" />
                                    <span className="radio-text">Oui</span>
                                    <span className="radio-desc">La livraison a été reçue</span>
                                </label>

                                <label className={`radio-option ${data.livraison_confirmee === 'Non' ? 'radio-option-active radio-option-no' : ''}`}>
                                    <input
                                        type="radio"
                                        name="livraison_confirmee"
                                        value="Non"
                                        checked={data.livraison_confirmee === 'Non'}
                                        onChange={(e) => setData('livraison_confirmee', e.target.value)}
                                        disabled={isAlreadySubmitted}
                                    />
                                    <span className="radio-indicator" />
                                    <span className="radio-text">Non</span>
                                    <span className="radio-desc">La livraison n'a pas été reçue</span>
                                </label>
                            </div>

                            {errors.livraison_confirmee && (
                                <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>
                                    {errors.livraison_confirmee}
                                </span>
                            )}
                        </div>
                    </form>
                </CardContent>

                {!isAlreadySubmitted && (
                    <CardFooter>
                        <button
                            type="submit"
                            form="supervisor-form"
                            className="auth-submit-btn"
                            disabled={processing || !data.livraison_confirmee}
                            style={{ opacity: (processing || !data.livraison_confirmee) ? 0.5 : 1 }}
                        >
                            {processing ? 'Envoi en cours...' : 'Confirmer'}
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
