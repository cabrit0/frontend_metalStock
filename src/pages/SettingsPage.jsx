import React, { useState, useEffect } from 'react';
import { Settings, User, Lock, Bell, Check, Loader2, AlertCircle, Briefcase, Clock } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    // Password change state
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

    // Obras settings state
    const [obrasSettings, setObrasSettings] = useState({
        defaultHourlyRate: '15'
    });
    const [obrasLoading, setObrasLoading] = useState(false);
    const [obrasMessage, setObrasMessage] = useState({ type: '', text: '' });

    // Load obras settings from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('obrasSettings');
        if (saved) {
            try {
                setObrasSettings(JSON.parse(saved));
            } catch (e) {
                console.error('Error parsing obras settings:', e);
            }
        }
    }, []);

    const saveObrasSettings = () => {
        setObrasLoading(true);
        try {
            localStorage.setItem('obrasSettings', JSON.stringify(obrasSettings));
            setObrasMessage({ type: 'success', text: 'Definições guardadas!' });
            setTimeout(() => setObrasMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            setObrasMessage({ type: 'error', text: 'Erro ao guardar' });
        } finally {
            setObrasLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordMessage({ type: '', text: '' });

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordMessage({ type: 'error', text: 'As passwords não coincidem' });
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setPasswordMessage({ type: 'error', text: 'A nova password deve ter pelo menos 6 caracteres' });
            return;
        }

        setPasswordLoading(true);
        try {
            const res = await axios.put('/api/auth/password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            if (res.data.success) {
                setPasswordMessage({ type: 'success', text: 'Password alterada com sucesso!' });
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            }
        } catch (error) {
            setPasswordMessage({
                type: 'error',
                text: error.response?.data?.message || 'Erro ao alterar password'
            });
        } finally {
            setPasswordLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', name: 'Perfil', icon: User },
        { id: 'obras', name: 'Obras', icon: Briefcase, roles: ['admin', 'manager'] },
        { id: 'security', name: 'Segurança', icon: Lock },
        { id: 'notifications', name: 'Notificações', icon: Bell }
    ].filter(tab => !tab.roles || tab.roles.includes(user?.role));

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '16px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{
                    padding: '12px',
                    backgroundColor: 'rgba(59, 130, 246, 0.15)',
                    color: '#60a5fa',
                    borderRadius: '12px'
                }}>
                    <Settings size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: 0 }}>
                        Definições
                    </h1>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
                        Configurações da conta
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '24px',
                borderBottom: '1px solid #1e293b',
                paddingBottom: '12px',
                overflowX: 'auto'
            }}>
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '10px 16px',
                                backgroundColor: isActive ? '#1e293b' : 'transparent',
                                color: isActive ? 'white' : '#64748b',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            <Icon size={18} />
                            {tab.name}
                        </button>
                    );
                })}
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px'
                }}>
                    <h2 style={{ color: 'white', fontSize: '18px', fontWeight: 600, margin: '0 0 20px' }}>
                        Informações do Perfil
                    </h2>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                            Nome
                        </label>
                        <input
                            type="text"
                            value={user?.name || ''}
                            readOnly
                            style={{
                                width: '100%',
                                height: '44px',
                                padding: '0 16px',
                                backgroundColor: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '8px',
                                color: '#94a3b8',
                                fontSize: '16px',
                                boxSizing: 'border-box',
                                cursor: 'not-allowed'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                            Email
                        </label>
                        <input
                            type="email"
                            value={user?.email || ''}
                            readOnly
                            style={{
                                width: '100%',
                                height: '44px',
                                padding: '0 16px',
                                backgroundColor: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '8px',
                                color: '#94a3b8',
                                fontSize: '16px',
                                boxSizing: 'border-box',
                                cursor: 'not-allowed'
                            }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                            Função
                        </label>
                        <div style={{
                            display: 'inline-block',
                            padding: '8px 16px',
                            backgroundColor: user?.role === 'admin' ? 'rgba(168, 85, 247, 0.2)' :
                                user?.role === 'manager' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(100, 116, 139, 0.2)',
                            color: user?.role === 'admin' ? '#c084fc' :
                                user?.role === 'manager' ? '#60a5fa' : '#94a3b8',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 600,
                            textTransform: 'capitalize'
                        }}>
                            {user?.role || 'N/A'}
                        </div>
                    </div>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px'
                }}>
                    <h2 style={{ color: 'white', fontSize: '18px', fontWeight: 600, margin: '0 0 20px' }}>
                        Alterar Password
                    </h2>

                    {passwordMessage.text && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px',
                            backgroundColor: passwordMessage.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                            border: `1px solid ${passwordMessage.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
                            borderRadius: '8px',
                            color: passwordMessage.type === 'error' ? '#f87171' : '#4ade80',
                            marginBottom: '20px',
                            fontSize: '14px'
                        }}>
                            {passwordMessage.type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
                            {passwordMessage.text}
                        </div>
                    )}

                    <form onSubmit={handlePasswordChange}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                Password Atual
                            </label>
                            <input
                                type="password"
                                value={passwordData.currentPassword}
                                onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 16px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '16px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                Nova Password
                            </label>
                            <input
                                type="password"
                                value={passwordData.newPassword}
                                onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 16px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '16px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                Confirmar Nova Password
                            </label>
                            <input
                                type="password"
                                value={passwordData.confirmPassword}
                                onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 16px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '16px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={passwordLoading}
                            style={{
                                width: '100%',
                                height: '48px',
                                backgroundColor: '#2563eb',
                                color: 'white',
                                border: 'none',
                                borderRadius: '10px',
                                fontSize: '16px',
                                fontWeight: 600,
                                cursor: passwordLoading ? 'not-allowed' : 'pointer',
                                opacity: passwordLoading ? 0.7 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px'
                            }}
                        >
                            {passwordLoading ? (
                                <>
                                    <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                                    A alterar...
                                </>
                            ) : (
                                <>
                                    <Lock size={18} />
                                    Alterar Password
                                </>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* Obras Tab */}
            {activeTab === 'obras' && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px'
                }}>
                    <h2 style={{ color: 'white', fontSize: '18px', fontWeight: 600, margin: '0 0 20px' }}>
                        Definições de Obras
                    </h2>

                    {obrasMessage.text && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px',
                            backgroundColor: obrasMessage.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                            border: `1px solid ${obrasMessage.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
                            borderRadius: '8px',
                            color: obrasMessage.type === 'error' ? '#f87171' : '#4ade80',
                            marginBottom: '20px',
                            fontSize: '14px'
                        }}>
                            {obrasMessage.type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
                            {obrasMessage.text}
                        </div>
                    )}

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                            <Clock size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                            Custo Hora Padrão (€)
                        </label>
                        <input
                            type="number"
                            value={obrasSettings.defaultHourlyRate}
                            onChange={e => setObrasSettings({ ...obrasSettings, defaultHourlyRate: e.target.value })}
                            min="0"
                            step="0.50"
                            style={{
                                width: '100%',
                                maxWidth: '200px',
                                height: '44px',
                                padding: '0 16px',
                                backgroundColor: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '18px',
                                fontWeight: 600,
                                boxSizing: 'border-box'
                            }}
                        />
                        <p style={{ color: '#64748b', fontSize: '12px', margin: '8px 0 0' }}>
                            Este valor será usado como padrão ao adicionar mão de obra às obras.
                        </p>
                    </div>

                    <button
                        onClick={saveObrasSettings}
                        disabled={obrasLoading}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: 600,
                            cursor: obrasLoading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        {obrasLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={18} />}
                        Guardar
                    </button>
                </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px'
                }}>
                    <h2 style={{ color: 'white', fontSize: '18px', fontWeight: 600, margin: '0 0 20px' }}>
                        Preferências de Notificações
                    </h2>

                    <div style={{
                        padding: '20px',
                        backgroundColor: '#1e293b',
                        borderRadius: '12px',
                        textAlign: 'center',
                        color: '#64748b'
                    }}>
                        <Bell size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                        <p style={{ margin: 0 }}>
                            Sistema de notificações em desenvolvimento.
                        </p>
                        <p style={{ margin: '8px 0 0', fontSize: '14px' }}>
                            Em breve poderá configurar alertas de stock baixo.
                        </p>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default SettingsPage;
