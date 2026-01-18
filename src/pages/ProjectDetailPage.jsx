import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Briefcase, ArrowLeft, Calendar, User, DollarSign,
    Package, Edit2, Loader2, Check, X, Plus, Clock, TrendingUp,
    Trash2, Search, AlertCircle, CheckCircle
} from 'lucide-react';
import axios from 'axios';

const ProjectDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    // Editing state
    const [editing, setEditing] = useState(false);
    const [editData, setEditData] = useState({});
    const [saveLoading, setSaveLoading] = useState(false);

    // Add Material Modal
    const [showMaterialModal, setShowMaterialModal] = useState(false);
    const [products, setProducts] = useState([]);
    const [productSearch, setProductSearch] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [materialQuantity, setMaterialQuantity] = useState('');
    const [materialNotes, setMaterialNotes] = useState('');
    const [addingMaterial, setAddingMaterial] = useState(false);

    // Add Labor Modal
    const [showLaborModal, setShowLaborModal] = useState(false);
    const [laborData, setLaborData] = useState({
        date: new Date().toISOString().split('T')[0],
        worker: '',
        hours: '',
        hourlyRate: '15',
        description: ''
    });
    const [addingLabor, setAddingLabor] = useState(false);

    // Load default hourly rate from settings
    useEffect(() => {
        const savedSettings = localStorage.getItem('obrasSettings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                if (settings.defaultHourlyRate) {
                    setLaborData(prev => ({ ...prev, hourlyRate: settings.defaultHourlyRate }));
                }
            } catch (e) {
                console.error('Error loading obras settings:', e);
            }
        }
    }, []);

    useEffect(() => {
        fetchProject();
    }, [id]);

    const fetchProject = async () => {
        try {
            const res = await axios.get(`/api/projects/${id}`);
            if (res.data.success) {
                setProject(res.data.data);
                setEditData({
                    name: res.data.data.name,
                    client: res.data.data.client,
                    description: res.data.data.description || '',
                    status: res.data.data.status,
                    saleValue: res.data.data.saleValue || 0,
                    notes: res.data.data.notes || ''
                });
            }
        } catch (error) {
            console.error('Error fetching project:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaveLoading(true);
        try {
            const res = await axios.put(`/api/projects/${id}`, editData);
            if (res.data.success) {
                fetchProject();
                setEditing(false);
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao guardar');
        } finally {
            setSaveLoading(false);
        }
    };

    // === PROJECT ACTIONS ===
    const handleDeleteProject = async () => {
        if (!confirm('Tem a certeza que deseja eliminar esta obra? Esta ação não pode ser desfeita.')) return;
        try {
            await axios.delete(`/api/projects/${id}`);
            navigate('/projects');
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao eliminar obra');
        }
    };

    const handleCompleteProject = async () => {
        if (!confirm('Marcar a obra como concluída? Não poderá adicionar mais materiais ou mão de obra.')) return;
        try {
            await axios.put(`/api/projects/${id}`, { status: 'completed' });
            fetchProject();
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao concluir obra');
        }
    };

    // === MATERIAL FUNCTIONS ===
    const searchProducts = async (term) => {
        if (!term || term.length < 2) {
            setProducts([]);
            return;
        }
        try {
            const res = await axios.get(`/api/reports/products-stock?search=${encodeURIComponent(term)}`);
            if (res.data.success) {
                setProducts(res.data.data);
            }
        } catch (error) {
            console.error('Error searching products:', error);
        }
    };

    const handleAddMaterial = async () => {
        if (!selectedProduct || !materialQuantity) return;
        setAddingMaterial(true);
        try {
            const res = await axios.post(`/api/projects/${id}/materials`, {
                productId: selectedProduct._id,
                quantity: parseFloat(materialQuantity),
                unit: selectedProduct.stockConfig?.unit || 'kg',
                notes: materialNotes
            });
            if (res.data.success) {
                setShowMaterialModal(false);
                setSelectedProduct(null);
                setMaterialQuantity('');
                setMaterialNotes('');
                setProductSearch('');
                fetchProject();
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao adicionar material');
        } finally {
            setAddingMaterial(false);
        }
    };

    const handleRemoveMaterial = async (materialId) => {
        if (!confirm('Tem a certeza que deseja remover este material? O stock será devolvido.')) return;
        try {
            await axios.delete(`/api/projects/${id}/materials/${materialId}`);
            fetchProject();
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao remover material');
        }
    };

    // === LABOR FUNCTIONS ===
    const handleAddLabor = async () => {
        if (!laborData.worker || !laborData.hours) return;
        setAddingLabor(true);
        try {
            const res = await axios.post(`/api/projects/${id}/labor`, {
                ...laborData,
                hours: parseFloat(laborData.hours),
                hourlyRate: parseFloat(laborData.hourlyRate)
            });
            if (res.data.success) {
                setShowLaborModal(false);
                setLaborData({
                    date: new Date().toISOString().split('T')[0],
                    worker: '',
                    hours: '',
                    hourlyRate: '15',
                    description: ''
                });
                fetchProject();
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao adicionar mão de obra');
        } finally {
            setAddingLabor(false);
        }
    };

    const handleRemoveLabor = async (entryId) => {
        if (!confirm('Tem a certeza que deseja remover esta entrada?')) return;
        try {
            await axios.delete(`/api/projects/${id}/labor/${entryId}`);
            fetchProject();
        } catch (error) {
            alert(error.response?.data?.message || 'Erro ao remover mão de obra');
        }
    };

    // === HELPERS ===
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
            month: 'long',
            year: 'numeric'
        });
    };

    const formatCurrency = (value) => {
        if (!value && value !== 0) return '€0';
        return new Intl.NumberFormat('pt-PT', {
            style: 'currency',
            currency: 'EUR'
        }).format(value);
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
                <span style={{ marginLeft: '12px' }}>A carregar obra...</span>
            </div>
        );
    }

    if (!project) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                <p>Obra não encontrada</p>
                <button
                    onClick={() => navigate('/projects')}
                    style={{ marginTop: '16px', color: '#60a5fa', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                    Voltar às obras
                </button>
            </div>
        );
    }

    const statusStyle = getStatusStyle(project.status);
    const stats = project.stats || {};
    const canEdit = !['completed', 'cancelled'].includes(project.status);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px' }}>
            {/* Back Button */}
            <button
                onClick={() => navigate('/projects')}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#94a3b8',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    marginBottom: '16px',
                    fontSize: '14px'
                }}
            >
                <ArrowLeft size={18} />
                Voltar às Obras
            </button>

            {/* Header */}
            <div style={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '20px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <span style={{
                                color: '#fbbf24',
                                fontSize: '14px',
                                fontWeight: 700,
                                fontFamily: 'monospace',
                                backgroundColor: 'rgba(251, 191, 36, 0.15)',
                                padding: '4px 10px',
                                borderRadius: '6px'
                            }}>
                                {project.reference}
                            </span>
                            <span style={{
                                padding: '4px 12px',
                                backgroundColor: statusStyle.bg,
                                color: statusStyle.color,
                                borderRadius: '9999px',
                                fontSize: '12px',
                                fontWeight: 600
                            }}>
                                {statusStyle.label}
                            </span>
                        </div>
                        {editing ? (
                            <input
                                type="text"
                                value={editData.name}
                                onChange={e => setEditData({ ...editData, name: e.target.value })}
                                style={{
                                    width: '100%',
                                    fontSize: '24px',
                                    fontWeight: 700,
                                    color: 'white',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    padding: '8px 12px',
                                    marginBottom: '8px'
                                }}
                            />
                        ) : (
                            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: '0 0 8px' }}>
                                {project.name}
                            </h1>
                        )}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', color: '#94a3b8', fontSize: '14px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <User size={16} />
                                {editing ? (
                                    <input
                                        type="text"
                                        value={editData.client}
                                        onChange={e => setEditData({ ...editData, client: e.target.value })}
                                        style={{
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '4px',
                                            padding: '4px 8px',
                                            color: 'white',
                                            fontSize: '14px'
                                        }}
                                    />
                                ) : project.client}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Calendar size={16} />
                                {formatDate(project.startDate)} - {formatDate(project.endDate)}
                            </span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {editing ? (
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={() => setEditing(false)}
                                    style={{
                                        padding: '10px 16px',
                                        backgroundColor: '#1e293b',
                                        color: '#94a3b8',
                                        border: '1px solid #334155',
                                        borderRadius: '8px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <X size={18} />
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saveLoading}
                                    style={{
                                        padding: '10px 16px',
                                        backgroundColor: '#22c55e',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    {saveLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={18} />}
                                    Guardar
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {canEdit && (
                                    <button
                                        onClick={handleCompleteProject}
                                        style={{
                                            padding: '10px 16px',
                                            backgroundColor: 'rgba(34, 197, 94, 0.15)',
                                            color: '#4ade80',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <CheckCircle size={16} />
                                        Concluir
                                    </button>
                                )}
                                <button
                                    onClick={() => setEditing(true)}
                                    style={{
                                        padding: '10px 16px',
                                        backgroundColor: 'rgba(59, 130, 246, 0.15)',
                                        color: '#60a5fa',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <Edit2 size={16} />
                                    Editar
                                </button>
                                <button
                                    onClick={handleDeleteProject}
                                    style={{
                                        padding: '10px 16px',
                                        backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                        color: '#f87171',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <Trash2 size={16} />
                                    Eliminar
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '12px',
                marginBottom: '20px'
            }}>
                {/* Sale Value */}
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px',
                    padding: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div style={{ padding: '10px', backgroundColor: 'rgba(34, 197, 94, 0.15)', borderRadius: '10px' }}>
                            <DollarSign size={20} style={{ color: '#4ade80' }} />
                        </div>
                        <span style={{ color: '#64748b', fontSize: '13px' }}>Valor Venda</span>
                    </div>
                    <p style={{ color: '#4ade80', fontSize: '24px', fontWeight: 700, margin: 0 }}>
                        {formatCurrency(project.saleValue)}
                    </p>
                </div>

                {/* Total Cost */}
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px',
                    padding: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div style={{ padding: '10px', backgroundColor: 'rgba(239, 68, 68, 0.15)', borderRadius: '10px' }}>
                            <TrendingUp size={20} style={{ color: '#f87171' }} />
                        </div>
                        <span style={{ color: '#64748b', fontSize: '13px' }}>Custo Total</span>
                    </div>
                    <p style={{ color: '#f87171', fontSize: '24px', fontWeight: 700, margin: 0 }}>
                        {formatCurrency(project.costs?.total || 0)}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '11px', margin: '4px 0 0' }}>
                        Mat: {formatCurrency(project.costs?.materials || 0)} | MO: {formatCurrency(project.costs?.labor || 0)}
                    </p>
                </div>

                {/* Margin */}
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px',
                    padding: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div style={{ padding: '10px', backgroundColor: stats.isProfitable ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)', borderRadius: '10px' }}>
                            <TrendingUp size={20} style={{ color: stats.isProfitable ? '#4ade80' : '#f87171' }} />
                        </div>
                        <span style={{ color: '#64748b', fontSize: '13px' }}>Margem</span>
                    </div>
                    <p style={{ color: stats.isProfitable ? '#4ade80' : '#f87171', fontSize: '24px', fontWeight: 700, margin: 0 }}>
                        {formatCurrency(stats.margin || 0)}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '11px', margin: '4px 0 0' }}>
                        {stats.marginPercent || 0}% do valor
                    </p>
                </div>

                {/* Materials Count */}
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px',
                    padding: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div style={{ padding: '10px', backgroundColor: 'rgba(59, 130, 246, 0.15)', borderRadius: '10px' }}>
                            <Package size={20} style={{ color: '#60a5fa' }} />
                        </div>
                        <span style={{ color: '#64748b', fontSize: '13px' }}>Materiais</span>
                    </div>
                    <p style={{ color: '#60a5fa', fontSize: '24px', fontWeight: 700, margin: 0 }}>
                        {project.materials?.length || 0}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '11px', margin: '4px 0 0' }}>
                        {stats.laborHours || 0}h de trabalho
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '20px',
                borderBottom: '1px solid #1e293b',
                paddingBottom: '12px',
                overflowX: 'auto'
            }}>
                {[
                    { id: 'overview', label: 'Resumo' },
                    { id: 'materials', label: `Materiais (${project.materials?.length || 0})` },
                    { id: 'labor', label: `Mão de Obra (${project.laborEntries?.length || 0})` },
                    { id: 'notes', label: 'Notas' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: activeTab === tab.id ? '#1e293b' : 'transparent',
                            color: activeTab === tab.id ? 'white' : '#64748b',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div style={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: '16px',
                padding: '24px',
                minHeight: '200px'
            }}>
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div>
                        <h3 style={{ color: 'white', fontSize: '16px', fontWeight: 600, margin: '0 0 16px' }}>
                            Descrição
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6 }}>
                            {project.description || 'Sem descrição disponível.'}
                        </p>

                        {project.budget?.total > 0 && (
                            <div style={{ marginTop: '24px' }}>
                                <h3 style={{ color: 'white', fontSize: '16px', fontWeight: 600, margin: '0 0 16px' }}>
                                    Orçamento vs Custos
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                                    {[
                                        { label: 'Materiais', budget: project.budget.materials, cost: project.costs.materials },
                                        { label: 'Mão de Obra', budget: project.budget.labor, cost: project.costs.labor },
                                        { label: 'Outros', budget: project.budget.other, cost: project.costs.other }
                                    ].map((item, i) => {
                                        const percent = item.budget > 0 ? (item.cost / item.budget * 100) : 0;
                                        return (
                                            <div key={i} style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '10px' }}>
                                                <p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 8px' }}>{item.label}</p>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                    <span style={{ color: 'white', fontSize: '14px' }}>{formatCurrency(item.cost)}</span>
                                                    <span style={{ color: '#64748b', fontSize: '12px' }}>/ {formatCurrency(item.budget)}</span>
                                                </div>
                                                <div style={{ height: '6px', backgroundColor: '#0f172a', borderRadius: '3px', overflow: 'hidden' }}>
                                                    <div style={{
                                                        height: '100%',
                                                        width: `${Math.min(100, percent)}%`,
                                                        backgroundColor: percent > 100 ? '#ef4444' : percent > 80 ? '#fbbf24' : '#22c55e',
                                                        borderRadius: '3px'
                                                    }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Materials Tab */}
                {activeTab === 'materials' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: 600, margin: 0 }}>
                                Materiais Utilizados
                            </h3>
                            {canEdit && (
                                <button
                                    onClick={() => setShowMaterialModal(true)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '8px 16px',
                                        backgroundColor: '#2563eb',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Plus size={16} />
                                    Adicionar
                                </button>
                            )}
                        </div>

                        {project.materials?.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                <Package size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                                <p>Nenhum material adicionado</p>
                            </div>
                        ) : (
                            <div>
                                {project.materials?.map((material) => (
                                    <div
                                        key={material._id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '12px 0',
                                            borderBottom: '1px solid #1e293b',
                                            gap: '16px'
                                        }}
                                    >
                                        <div style={{
                                            width: '40px',
                                            height: '40px',
                                            backgroundColor: 'rgba(59, 130, 246, 0.15)',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0
                                        }}>
                                            <Package size={18} style={{ color: '#60a5fa' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ color: 'white', fontSize: '14px', fontWeight: 500, margin: 0 }}>
                                                {material.product?.code} - {material.product?.description}
                                            </p>
                                            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>
                                                {material.quantity} {material.unit} × {formatCurrency(material.unitCost)}
                                            </p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ color: 'white', fontSize: '14px', fontWeight: 600, margin: 0 }}>
                                                {formatCurrency(material.totalCost)}
                                            </p>
                                        </div>
                                        {canEdit && (
                                            <button
                                                onClick={() => handleRemoveMaterial(material._id)}
                                                style={{
                                                    padding: '8px',
                                                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                                    color: '#f87171',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Labor Tab */}
                {activeTab === 'labor' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: 600, margin: 0 }}>
                                Registo de Mão de Obra
                            </h3>
                            {canEdit && (
                                <button
                                    onClick={() => setShowLaborModal(true)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '8px 16px',
                                        backgroundColor: '#2563eb',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Plus size={16} />
                                    Adicionar
                                </button>
                            )}
                        </div>

                        {project.laborEntries?.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                <Clock size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                                <p>Nenhum registo de mão de obra</p>
                            </div>
                        ) : (
                            <div>
                                {project.laborEntries?.map((entry) => (
                                    <div
                                        key={entry._id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '12px 0',
                                            borderBottom: '1px solid #1e293b',
                                            gap: '16px'
                                        }}
                                    >
                                        <div style={{
                                            width: '40px',
                                            height: '40px',
                                            backgroundColor: 'rgba(168, 85, 247, 0.15)',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0
                                        }}>
                                            <Clock size={18} style={{ color: '#c084fc' }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ color: 'white', fontSize: '14px', fontWeight: 500, margin: 0 }}>
                                                {entry.worker}
                                            </p>
                                            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>
                                                {new Date(entry.date).toLocaleDateString('pt-PT')} • {entry.hours}h × {formatCurrency(entry.hourlyRate)}/h
                                            </p>
                                            {entry.description && (
                                                <p style={{ color: '#94a3b8', fontSize: '12px', margin: '4px 0 0' }}>
                                                    {entry.description}
                                                </p>
                                            )}
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ color: 'white', fontSize: '14px', fontWeight: 600, margin: 0 }}>
                                                {formatCurrency(entry.totalCost)}
                                            </p>
                                        </div>
                                        {canEdit && (
                                            <button
                                                onClick={() => handleRemoveLabor(entry._id)}
                                                style={{
                                                    padding: '8px',
                                                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                                    color: '#f87171',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Notes Tab */}
                {activeTab === 'notes' && (
                    <div>
                        {editing ? (
                            <textarea
                                value={editData.notes}
                                onChange={e => setEditData({ ...editData, notes: e.target.value })}
                                placeholder="Adicionar notas sobre a obra..."
                                style={{
                                    width: '100%',
                                    minHeight: '200px',
                                    padding: '16px',
                                    backgroundColor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '14px',
                                    resize: 'vertical',
                                    boxSizing: 'border-box'
                                }}
                            />
                        ) : (
                            <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                {project.notes || 'Sem notas. Clique em "Editar" para adicionar.'}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Add Material Modal */}
            {showMaterialModal && (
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
                        maxWidth: '480px',
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '16px',
                        padding: '24px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                Adicionar Material
                            </h2>
                            <button
                                onClick={() => { setShowMaterialModal(false); setSelectedProduct(null); }}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {!selectedProduct ? (
                            <div>
                                <div style={{ position: 'relative', marginBottom: '16px' }}>
                                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                                    <input
                                        type="text"
                                        value={productSearch}
                                        onChange={e => { setProductSearch(e.target.value); searchProducts(e.target.value); }}
                                        placeholder="Pesquisar produto..."
                                        style={{
                                            width: '100%',
                                            height: '44px',
                                            paddingLeft: '44px',
                                            paddingRight: '16px',
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: 'white',
                                            fontSize: '16px',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                                <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                                    {products.map(product => (
                                        <div
                                            key={product._id}
                                            onClick={() => setSelectedProduct(product)}
                                            style={{
                                                padding: '12px',
                                                backgroundColor: '#1e293b',
                                                borderRadius: '8px',
                                                marginBottom: '8px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <p style={{ color: 'white', fontSize: '14px', margin: 0 }}>{product.code}</p>
                                            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>{product.description}</p>
                                            <p style={{ color: '#4ade80', fontSize: '12px', margin: '4px 0 0' }}>
                                                Stock: {product.currentStock?.toFixed(2)} {product.stockConfig?.unit}
                                            </p>
                                        </div>
                                    ))}
                                    {products.length === 0 && productSearch.length >= 2 && (
                                        <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                                            Nenhum produto encontrado
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
                                    <p style={{ color: 'white', fontSize: '14px', fontWeight: 600, margin: 0 }}>{selectedProduct.code}</p>
                                    <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0' }}>{selectedProduct.description}</p>
                                    <button
                                        onClick={() => setSelectedProduct(null)}
                                        style={{ color: '#60a5fa', fontSize: '12px', background: 'none', border: 'none', cursor: 'pointer', marginTop: '8px' }}
                                    >
                                        Alterar produto
                                    </button>
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                        Quantidade ({selectedProduct.stockConfig?.unit || 'kg'}) *
                                    </label>
                                    <input
                                        type="number"
                                        value={materialQuantity}
                                        onChange={e => setMaterialQuantity(e.target.value)}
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
                                    <p style={{ color: '#64748b', fontSize: '12px', margin: '8px 0 0' }}>
                                        Disponível: {selectedProduct.currentStock?.toFixed(2)} {selectedProduct.stockConfig?.unit}
                                    </p>
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                        Notas
                                    </label>
                                    <input
                                        type="text"
                                        value={materialNotes}
                                        onChange={e => setMaterialNotes(e.target.value)}
                                        placeholder="Observações..."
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

                                <button
                                    onClick={handleAddMaterial}
                                    disabled={addingMaterial || !materialQuantity}
                                    style={{
                                        width: '100%',
                                        height: '48px',
                                        backgroundColor: '#2563eb',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontSize: '16px',
                                        fontWeight: 600,
                                        cursor: addingMaterial ? 'not-allowed' : 'pointer',
                                        opacity: addingMaterial || !materialQuantity ? 0.7 : 1
                                    }}
                                >
                                    {addingMaterial ? 'A adicionar...' : 'Adicionar Material'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Add Labor Modal */}
            {showLaborModal && (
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
                                Adicionar Mão de Obra
                            </h2>
                            <button
                                onClick={() => setShowLaborModal(false)}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                Data *
                            </label>
                            <input
                                type="date"
                                value={laborData.date}
                                onChange={e => setLaborData({ ...laborData, date: e.target.value })}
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

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                Trabalhador *
                            </label>
                            <input
                                type="text"
                                value={laborData.worker}
                                onChange={e => setLaborData({ ...laborData, worker: e.target.value })}
                                placeholder="Nome do trabalhador"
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
                                    Horas *
                                </label>
                                <input
                                    type="number"
                                    value={laborData.hours}
                                    onChange={e => setLaborData({ ...laborData, hours: e.target.value })}
                                    placeholder="0"
                                    min="0"
                                    step="0.5"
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
                            <div>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                    €/Hora *
                                </label>
                                <input
                                    type="number"
                                    value={laborData.hourlyRate}
                                    onChange={e => setLaborData({ ...laborData, hourlyRate: e.target.value })}
                                    placeholder="15"
                                    min="0"
                                    step="0.50"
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
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                Descrição
                            </label>
                            <input
                                type="text"
                                value={laborData.description}
                                onChange={e => setLaborData({ ...laborData, description: e.target.value })}
                                placeholder="O que foi feito..."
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

                        {laborData.hours && laborData.hourlyRate && (
                            <div style={{ backgroundColor: '#1e293b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
                                <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>Total</p>
                                <p style={{ color: '#4ade80', fontSize: '20px', fontWeight: 700, margin: '4px 0 0' }}>
                                    {formatCurrency(parseFloat(laborData.hours) * parseFloat(laborData.hourlyRate))}
                                </p>
                            </div>
                        )}

                        <button
                            onClick={handleAddLabor}
                            disabled={addingLabor || !laborData.worker || !laborData.hours}
                            style={{
                                width: '100%',
                                height: '48px',
                                backgroundColor: '#2563eb',
                                color: 'white',
                                border: 'none',
                                borderRadius: '10px',
                                fontSize: '16px',
                                fontWeight: 600,
                                cursor: addingLabor ? 'not-allowed' : 'pointer',
                                opacity: addingLabor || !laborData.worker || !laborData.hours ? 0.7 : 1
                            }}
                        >
                            {addingLabor ? 'A adicionar...' : 'Adicionar'}
                        </button>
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

export default ProjectDetailPage;
