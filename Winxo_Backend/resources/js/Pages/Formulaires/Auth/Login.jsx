import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/Components/Card';

export default function Login({ status }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="auth-page">
            <Head title="Connexion - Winxo " />

            <Card className="auth-card">
                <CardHeader>
                    <div className="auth-logo-wrap">
                        <img src="/images/logo winxo.png" alt="Winxo Logo" style={{ filter: 'none' }} />
                    </div>
                    <CardTitle>Bienvenue</CardTitle>
                    <CardDescription>Merci de vous connecter afin d’accéder à la plateforme de gestion du parc des stations-services <span className="hero-accent">Winxo</span></CardDescription>
                </CardHeader>

                <CardContent>
                    {status && (
                        <div className="saved-msg" style={{ marginBottom: '1.5rem', textAlign: 'center', background: 'rgba(150, 193, 31, 0.1)', padding: '0.8rem', borderRadius: '8px' }}>
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} id="login-form">
                        <div className="auth-form-group">
                            <label className="auth-label" htmlFor="username">Nom d'utilisateur</label>
                            <input
                                id="username"
                                type="text"
                                className="create-input"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                required
                                autoFocus
                                autoComplete="username"
                                placeholder="admin"
                            />
                            {errors.username && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.username}</span>}
                        </div>

                        <div className="auth-form-group">
                            <label className="auth-label" htmlFor="password">Mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    className="create-input"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    style={{ paddingRight: '2.5rem' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '0.8rem',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'transparent',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: 'var(--text-secondary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0.2rem'
                                    }}
                                >
                                    {showPassword ? (
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" />
                                        </svg>
                                    ) : (
                                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            {errors.password && <span className="field-error" style={{ display: 'block', marginTop: '0.4rem' }}>{errors.password}</span>}
                        </div>
                    </form>
                </CardContent>

                <CardFooter>
                    <button
                        type="submit"
                        form="login-form"
                        className="auth-submit-btn"
                        disabled={processing}
                        style={{ opacity: processing ? 0.7 : 1 }}
                    >
                        {processing ? 'Connexion en cours...' : 'Se connecter'}
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </button>
                </CardFooter>
            </Card>
        </div>
    );
}
