import React, { useState, useEffect } from 'react';
import { Trash2, UserPlus, Shield, Users, Loader2, Edit2, X, Check } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminUsersPage = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [createLoading, setCreateLoading] = useState(false);

    // Create User State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'worker' });

    // Edit User State
    const [editingUser, setEditingUser] = useState(null);
    const [editFormData, setEditFormData] = useState({ name: '', role: '', active: true });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/auth/users');
            if (res.data.success) {
                setUsers(res.data.data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            await axios.post('/api/auth/register', formData);
            setShowCreateModal(false);
            setFormData({ name: '', email: '', password: '', role: 'worker' });
            fetchUsers();
            alert("Utilizador criado com sucesso!");
        } catch (error) {
            alert(error.response?.data?.message || "Erro ao criar utilizador");
        } finally {
            setCreateLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Tem a certeza que deseja eliminar este utilizador?")) return;

        try {
            await axios.delete(`/api/auth/users/${id}`);
            setUsers(users.filter(u => u._id !== id));
        } catch (error) {
            alert(error.response?.data?.message || "Erro ao eliminar utilizador");
        }
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`/api/auth/users/${editingUser._id}`, editFormData);
            setEditingUser(null);
            fetchUsers();
            alert("Utilizador atualizado com sucesso!");
        } catch (error) {
            alert(error.response?.data?.message || "Erro ao atualizar utilizador");
        }
    };

    const startEditing = (user) => {
        setEditingUser(user);
        setEditFormData({ name: user.name, role: user.role, active: user.active });
    };

    const getRoleBadgeStyle = (role) => {
        const base = {
            padding: '4px 12px',
            borderRadius: '9999px',
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase'
        };
        switch (role) {
            case 'admin':
                return { ...base, backgroundColor: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' };
            case 'manager':
                return { ...base, backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' };
            default:
                return { ...base, backgroundColor: 'rgba(100, 116, 139, 0.2)', color: '#94a3b8' };
        }
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '50vh',
                color: '#64748b'
            }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
                <span style={{ marginLeft: '12px' }}>A carregar utilizadores...</span>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{
                    padding: '12px',
                    backgroundColor: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    borderRadius: '12px'
                }}>
                    <Shield size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: 0 }}>
                        Gestão de Utilizadores
                    </h1>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
                        Controlo de Acessos e Contas
                    </p>
                </div>
            </div>

            {/* Actions Bar */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                flexWrap: 'wrap',
                gap: '12px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8' }}>
                    <Users size={18} />
                    <span>{users.length} utilizadores</span>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 20px',
                        backgroundColor: '#2563eb',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    <UserPlus size={18} />
                    Criar Conta
                </button>
            </div>

            {/* Users Table/Cards */}
            <div style={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: '16px',
                overflow: 'hidden'
            }}>
                {/* Desktop Table Header */}
                <div style={{
                    display: 'none',
                    gridTemplateColumns: '1fr 1fr 120px 100px 100px',
                    padding: '16px 20px',
                    backgroundColor: '#020617',
                    borderBottom: '1px solid #1e293b',
                    color: '#64748b',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                }} className="desktop-header">
                    <span>Utilizador</span>
                    <span>Email</span>
                    <span>Role</span>
                    <span>Estado</span>
                    <span style={{ textAlign: 'right' }}>Ações</span>
                </div>

                {/* Users List */}
                {users.map((u) => (
                    <div
                        key={u._id}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '16px 20px',
                            borderBottom: '1px solid #1e293b',
                            gap: '12px'
                        }}
                    >
                        {/* Mobile: Card Layout */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ color: 'white', fontWeight: 600, margin: 0, fontSize: '16px' }}>
                                    {u.name}
                                </p>
                                <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
                                    {u.email}
                                </p>
                            </div>
                            <span style={getRoleBadgeStyle(u.role)}>{u.role}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{
                                fontSize: '12px',
                                color: u.active ? '#22c55e' : '#ef4444'
                            }}>
                                {u.active ? '● Ativo' : '● Inativo'}
                            </span>

                            {u._id !== currentUser?.id && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        onClick={() => startEditing(u)}
                                        style={{
                                            padding: '8px 12px',
                                            backgroundColor: 'rgba(59, 130, 246, 0.15)',
                                            color: '#60a5fa',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontSize: '13px'
                                        }}
                                    >
                                        <Edit2 size={14} />
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDeleteUser(u._id)}
                                        style={{
                                            padding: '8px 12px',
                                            backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                            color: '#f87171',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontSize: '13px'
                                        }}
                                    >
                                        <Trash2 size={14} />
                                        Eliminar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {users.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                        Nenhum utilizador encontrado
                    </div>
                )}
            </div>

            {/* Create User Modal */}
            {showCreateModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 50
                }}>
                    <div style={{
                        width: '100%',
                        maxWidth: '400px',
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '16px',
                        padding: '24px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                Adicionar Utilizador
                            </h2>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateUser}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                    Nome
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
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
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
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
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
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
                                    Função (Role)
                                </label>
                                <select
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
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
                                >
                                    <option value="worker">Funcionário (Worker)</option>
                                    <option value="manager">Gestor (Manager)</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={createLoading}
                                style={{
                                    width: '100%',
                                    height: '48px',
                                    backgroundColor: '#2563eb',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    cursor: createLoading ? 'not-allowed' : 'pointer',
                                    opacity: createLoading ? 0.7 : 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                {createLoading ? (
                                    <>
                                        <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                                        A criar...
                                    </>
                                ) : (
                                    'Criar Conta'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {editingUser && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 50
                }}>
                    <div style={{
                        width: '100%',
                        maxWidth: '400px',
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '16px',
                        padding: '24px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                Editar Utilizador
                            </h2>
                            <button
                                onClick={() => setEditingUser(null)}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleEditUser}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                    Nome
                                </label>
                                <input
                                    type="text"
                                    value={editFormData.name}
                                    onChange={e => setEditFormData({ ...editFormData, name: e.target.value })}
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
                                    Função (Role)
                                </label>
                                <select
                                    value={editFormData.role}
                                    onChange={e => setEditFormData({ ...editFormData, role: e.target.value })}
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
                                >
                                    <option value="worker">Funcionário (Worker)</option>
                                    <option value="manager">Gestor (Manager)</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={editFormData.active}
                                        onChange={e => setEditFormData({ ...editFormData, active: e.target.checked })}
                                        style={{ width: '20px', height: '20px', accentColor: '#22c55e' }}
                                    />
                                    <span style={{ color: '#94a3b8', fontSize: '14px' }}>Conta Ativa</span>
                                </label>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    type="button"
                                    onClick={() => setEditingUser(null)}
                                    style={{
                                        flex: 1,
                                        height: '48px',
                                        backgroundColor: '#1e293b',
                                        color: '#94a3b8',
                                        border: '1px solid #334155',
                                        borderRadius: '10px',
                                        fontSize: '16px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        flex: 1,
                                        height: '48px',
                                        backgroundColor: '#22c55e',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontSize: '16px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    <Check size={18} />
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @media (min-width: 768px) {
                    .desktop-header {
                        display: grid !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default AdminUsersPage;
