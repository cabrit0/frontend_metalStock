import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogIn, AlertCircle } from 'lucide-react';

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#020617',
            padding: '16px',
            boxSizing: 'border-box'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '400px'
            }}>
                {/* Logo Area */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '64px',
                        height: '64px',
                        borderRadius: '16px',
                        backgroundColor: '#2563eb',
                        marginBottom: '16px',
                        boxShadow: '0 10px 25px rgba(37, 99, 235, 0.3)'
                    }}>
                        <span style={{ fontSize: '32px', fontWeight: 900, color: 'white' }}>M</span>
                    </div>
                    <h1 style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        color: 'white',
                        margin: 0
                    }}>MetalStock Pro</h1>
                    <p style={{
                        color: '#94a3b8',
                        marginTop: '8px',
                        fontSize: '14px'
                    }}>Gestão de Inventário e Produção</p>
                </div>

                {/* Login Card */}
                <div style={{
                    width: '100%',
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px',
                    boxSizing: 'border-box'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <h2 style={{
                            fontSize: '24px',
                            fontWeight: 700,
                            color: 'white',
                            margin: 0
                        }}>Bem-vindo de volta</h2>
                        <p style={{
                            color: '#64748b',
                            marginTop: '8px',
                            fontSize: '14px'
                        }}>Introduza as suas credenciais para aceder</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {error && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '12px',
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '8px',
                                color: '#f87171',
                                marginBottom: '16px',
                                fontSize: '14px'
                            }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{
                                display: 'block',
                                color: '#cbd5e1',
                                fontSize: '14px',
                                fontWeight: 500,
                                marginBottom: '8px'
                            }}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="exemplo@metalstock.com"
                                required
                                style={{
                                    width: '100%',
                                    height: '48px',
                                    padding: '0 16px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '16px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{
                                display: 'block',
                                color: '#cbd5e1',
                                fontSize: '14px',
                                fontWeight: 500,
                                marginBottom: '8px'
                            }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    height: '48px',
                                    padding: '0 16px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '16px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                height: '52px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                backgroundColor: '#2563eb',
                                color: 'white',
                                fontSize: '16px',
                                fontWeight: 700,
                                border: 'none',
                                borderRadius: '12px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.7 : 1,
                                boxShadow: '0 10px 25px rgba(37, 99, 235, 0.25)'
                            }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                                    A entrar...
                                </>
                            ) : (
                                <>
                                    Entrar
                                    <LogIn size={20} />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p style={{
                    textAlign: 'center',
                    color: '#475569',
                    fontSize: '12px',
                    marginTop: '32px'
                }}>
                    © 2026 MetalStock Pro. Todos os direitos reservados.
                </p>
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                input::placeholder {
                    color: #64748b;
                }
                input:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
