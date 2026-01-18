import React, { useState, useEffect } from 'react';
import {
    Briefcase, Plus, Search, Calendar, User, DollarSign,
    ChevronRight, X, Loader2, Check, TrendingUp
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ProjectsPage = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [nextReference, setNextReference] = useState('');
    const [createLoading, setCreateLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        client: '',
        description: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        saleValue: '',
        budget: { materials: '', labor: '', other: '' }
    });

    useEffect(() => {
        fetchProjects();
    }, [statusFilter]);

    const fetchProjects = async () => {
        try {
            let url = '/api/projects';
            const params = new URLSearchParams();
            if (statusFilter) params.append('status', statusFilter);
            if (params.toString()) url += `?${params.toString()}`;

            const res = await axios.get(url);
            if (res.data.success) {
                setProjects(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const openCreateModal = async () => {
        try {
            const res = await axios.get('/api/projects/next-reference');
            if (res.data.success) {
                setNextReference(res.data.data.reference);
            }
        } catch (error) {
            console.error('Error getting next reference:', error);
        }
        setShowCreateModal(true);
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            const res = await axios.post('/api/projects', {
                ...formData,
                saleValue: formData.saleValue ? parseFloat(formData.saleValue) : 0,
                budget: {
                    materials: formData.budget.materials ? parseFloat(formData.budget.materials) : 0,
                    labor: formData.budget.labor ? parseFloat(formData.budget.labor) : 0,
                    other: formData.budget.other ? parseFloat(formData.budget.other) : 0
                }
            });
            if (res.data.success) {
                setShowCreateModal(false);
                setFormData({
                    name: '',
                    client: '',
                    description: '',
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: '',
                    saleValue: '',
                    budget: { materials: '', labor: '', other: '' }
                });
                fetchProjects();
                // Navigate to the new project
                navigate(`/projects/${res.data.data._id}`);
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao criar obra');
        } finally {
            setCreateLoading(false);
        }
    };

    const filteredProjects = projects.filter(p => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            p.name.toLowerCase().includes(term) ||
            p.client.toLowerCase().includes(term) ||
            p.reference.toLowerCase().includes(term)
        );
    });

    const getStatusStyle = (status) => {
        const styles = {
            draft: { bg: 'rgba(100, 116, 139, 0.15)', color: '#94a3b8', label: 'Rascunho' },
            active: { bg: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', label: 'Ativa' },
            completed: { bg: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', label: 'Concluída' },
            on_hold: { bg: 'rgba(251, 191, 36, 0.15)', color: '#fbbf24', label: 'Em Espera' },
            cancelled: { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', label: 'Cancelada' }
        };
        return styles[status] || styles.active;
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('pt-PT', {
            day: '2-digit',
            month: 'short'
        });
    };

    const formatCurrency = (value) => {
        if (!value && value !== 0) return '-';
        return new Intl.NumberFormat('pt-PT', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    };

    const calculateProgress = (project) => {
        if (!project.budget?.total || project.budget.total === 0) return 0;
        return Math.min(100, Math.round((project.costs?.total || 0) / project.budget.total * 100));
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
                <span style={{ marginLeft: '12px' }}>A carregar obras...</span>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '16px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{
                    padding: '12px',
                    backgroundColor: 'rgba(251, 191, 36, 0.15)',
                    color: '#fbbf24',
                    borderRadius: '12px'
                }}>
                    <Briefcase size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: 0 }}>
                        Obras
                    </h1>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
                        Gestão de projetos e controlo de custos
                    </p>
                </div>
            </div>

            {/* Filters Bar */}
            <div style={{
                display: 'flex',
                gap: '12px',
                marginBottom: '20px',
                flexWrap: 'wrap'
            }}>
                <div style={{ flex: '1', minWidth: '200px', position: 'relative' }}>
                    <Search size={18} style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748b'
                    }} />
                    <input
                        type="text"
                        placeholder="Pesquisar obras..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            height: '44px',
                            paddingLeft: '44px',
                            paddingRight: '16px',
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '10px',
                            color: 'white',
                            fontSize: '14px',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                        height: '44px',
                        padding: '0 16px',
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '10px',
                        color: 'white',
                        fontSize: '14px',
                        minWidth: '140px'
                    }}
                >
                    <option value="">Todos os estados</option>
                    <option value="active">Ativas</option>
                    <option value="completed">Concluídas</option>
                    <option value="on_hold">Em Espera</option>
                    <option value="draft">Rascunho</option>
                </select>

                <button
                    onClick={openCreateModal}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0 20px',
                        height: '44px',
                        backgroundColor: '#2563eb',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    <Plus size={18} />
                    Nova Obra
                </button>
            </div>

            {/* Stats Summary */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '12px',
                marginBottom: '24px'
            }}>
                {[
                    { label: 'Total', value: projects.length, color: '#60a5fa' },
                    { label: 'Ativas', value: projects.filter(p => p.status === 'active').length, color: '#4ade80' },
                    { label: 'Concluídas', value: projects.filter(p => p.status === 'completed').length, color: '#818cf8' },
                    { label: 'Valor Total', value: formatCurrency(projects.reduce((sum, p) => sum + (p.saleValue || 0), 0)), color: '#fbbf24', isValue: true }
                ].map((stat, i) => (
                    <div key={i} style={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '12px',
                        padding: '16px',
                        textAlign: 'center'
                    }}>
                        <p style={{ color: '#64748b', fontSize: '12px', margin: 0, textTransform: 'uppercase' }}>
                            {stat.label}
                        </p>
                        <p style={{ color: stat.color, fontSize: stat.isValue ? '20px' : '28px', fontWeight: 700, margin: '4px 0 0' }}>
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Projects List */}
            <div style={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: '16px',
                overflow: 'hidden'
            }}>
                {filteredProjects.length === 0 ? (
                    <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
                        <Briefcase size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                        <p style={{ margin: 0, fontSize: '16px' }}>
                            {searchTerm ? 'Nenhuma obra encontrada' : 'Nenhuma obra registada'}
                        </p>
                        <p style={{ margin: '8px 0 0', fontSize: '14px' }}>
                            {!searchTerm && 'Clique em "Nova Obra" para começar'}
                        </p>
                    </div>
                ) : (
                    filteredProjects.map((project) => {
                        const statusStyle = getStatusStyle(project.status);
                        const progress = calculateProgress(project);
                        return (
                            <div
                                key={project._id}
                                onClick={() => navigate(`/projects/${project._id}`)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '16px 20px',
                                    borderBottom: '1px solid #1e293b',
                                    cursor: 'pointer',
                                    transition: 'background-color 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                        <span style={{
                                            color: '#fbbf24',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            fontFamily: 'monospace'
                                        }}>
                                            {project.reference}
                                        </span>
                                        <h3 style={{
                                            color: 'white',
                                            fontSize: '16px',
                                            fontWeight: 600,
                                            margin: 0,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {project.name}
                                        </h3>
                                        <span style={{
                                            padding: '2px 10px',
                                            backgroundColor: statusStyle.bg,
                                            color: statusStyle.color,
                                            borderRadius: '9999px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            flexShrink: 0
                                        }}>
                                            {statusStyle.label}
                                        </span>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '16px',
                                        color: '#94a3b8',
                                        fontSize: '13px',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <User size={14} />
                                            {project.client}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Calendar size={14} />
                                            {formatDate(project.startDate)} - {formatDate(project.endDate)}
                                        </span>
                                        {project.saleValue > 0 && (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <DollarSign size={14} />
                                                {formatCurrency(project.saleValue)}
                                            </span>
                                        )}
                                        {project.budget?.total > 0 && (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <TrendingUp size={14} />
                                                {progress}% gasto
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <ChevronRight size={20} style={{ color: '#64748b', flexShrink: 0 }} />
                            </div>
                        );
                    })
                )}
            </div>

            {/* Create Modal */}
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
                        maxWidth: '520px',
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '16px',
                        padding: '24px',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div>
                                <h2 style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                    Nova Obra
                                </h2>
                                <p style={{ color: '#fbbf24', fontSize: '14px', fontFamily: 'monospace', margin: '4px 0 0' }}>
                                    {nextReference}
                                </p>
                            </div>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateProject}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                    Nome da Obra *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Remodelação Escritório XYZ"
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
                                    Cliente *
                                </label>
                                <input
                                    type="text"
                                    value={formData.client}
                                    onChange={e => setFormData({ ...formData, client: e.target.value })}
                                    required
                                    placeholder="Ex: Empresa ABC Lda"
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

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                        Data Início *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                        style={{
                                            width: '100%',
                                            height: '44px',
                                            padding: '0 16px',
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: 'white',
                                            fontSize: '14px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                        Data Fim Prevista *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                        style={{
                                            width: '100%',
                                            height: '44px',
                                            padding: '0 16px',
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: 'white',
                                            fontSize: '14px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                    Valor de Venda (€)
                                </label>
                                <input
                                    type="number"
                                    value={formData.saleValue}
                                    onChange={e => setFormData({ ...formData, saleValue: e.target.value })}
                                    placeholder="0.00"
                                    min="0"
                                    step="0.01"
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
                                    Orçamento Previsto (€)
                                </label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                                    <input
                                        type="number"
                                        value={formData.budget.materials}
                                        onChange={e => setFormData({ ...formData, budget: { ...formData.budget, materials: e.target.value } })}
                                        placeholder="Materiais"
                                        min="0"
                                        style={{
                                            width: '100%',
                                            height: '44px',
                                            padding: '0 12px',
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: 'white',
                                            fontSize: '14px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                    <input
                                        type="number"
                                        value={formData.budget.labor}
                                        onChange={e => setFormData({ ...formData, budget: { ...formData.budget, labor: e.target.value } })}
                                        placeholder="Mão Obra"
                                        min="0"
                                        style={{
                                            width: '100%',
                                            height: '44px',
                                            padding: '0 12px',
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: 'white',
                                            fontSize: '14px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                    <input
                                        type="number"
                                        value={formData.budget.other}
                                        onChange={e => setFormData({ ...formData, budget: { ...formData.budget, other: e.target.value } })}
                                        placeholder="Outros"
                                        min="0"
                                        style={{
                                            width: '100%',
                                            height: '44px',
                                            padding: '0 12px',
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: 'white',
                                            fontSize: '14px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                    Descrição
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Detalhes sobre a obra..."
                                    rows={3}
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        backgroundColor: '#1e293b',
                                        border: '1px solid #334155',
                                        borderRadius: '8px',
                                        color: 'white',
                                        fontSize: '14px',
                                        boxSizing: 'border-box',
                                        resize: 'vertical'
                                    }}
                                />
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
                                    <>
                                        <Check size={18} />
                                        Criar Obra
                                    </>
                                )}
                            </button>
                        </form>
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

export default ProjectsPage;
