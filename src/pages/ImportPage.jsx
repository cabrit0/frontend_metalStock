import React, { useState, useRef } from 'react';
import {
    Upload, FileSpreadsheet, Check, X, Loader2,
    AlertCircle, ChevronDown, ArrowRight
} from 'lucide-react';
import axios from 'axios';

const ImportPage = () => {
    const fileInputRef = useRef(null);
    const [step, setStep] = useState(1); // 1: Upload, 2: Map Columns, 3: Results
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // File data
    const [fileData, setFileData] = useState(null);
    const [columnMapping, setColumnMapping] = useState({});
    const [importResults, setImportResults] = useState(null);

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await axios.post('/api/import/preview', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                setFileData(res.data.data);
                setColumnMapping(res.data.data.suggestedMapping || {});
                setStep(2);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erro ao processar ficheiro');
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async () => {
        if (!columnMapping.code) {
            setError('Selecione pelo menos a coluna de Código');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('file', fileInputRef.current.files[0]);
            formData.append('columnMapping', JSON.stringify(columnMapping));

            const res = await axios.post('/api/import/products', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                setImportResults(res.data.data);
                setStep(3);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erro ao importar');
        } finally {
            setLoading(false);
        }
    };

    const resetImport = () => {
        setStep(1);
        setFileData(null);
        setColumnMapping({});
        setImportResults(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const mappingFields = [
        { key: 'code', label: 'Código *', required: true },
        { key: 'description', label: 'Descrição', required: false },
        { key: 'weightPerMeter', label: 'Peso/Metro (kg)', required: false },
        { key: 'stock', label: 'Stock', required: false },
        { key: 'minStock', label: 'Stock Mínimo', required: false },
        { key: 'price', label: 'Preço', required: false },
        { key: 'unit', label: 'Unidade', required: false }
    ];

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '16px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{
                    padding: '12px',
                    backgroundColor: 'rgba(34, 197, 94, 0.15)',
                    color: '#4ade80',
                    borderRadius: '12px'
                }}>
                    <FileSpreadsheet size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: 0 }}>
                        Importar Excel
                    </h1>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
                        Importe produtos e stock a partir de ficheiros .xlsx, .xls ou .csv
                    </p>
                </div>
            </div>

            {/* Progress Steps */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '32px'
            }}>
                {[
                    { num: 1, label: 'Selecionar' },
                    { num: 2, label: 'Mapear' },
                    { num: 3, label: 'Resultados' }
                ].map((s, i) => (
                    <React.Fragment key={s.num}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: step >= s.num ? '#2563eb' : '#1e293b',
                                color: step >= s.num ? 'white' : '#64748b',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '14px',
                                fontWeight: 600
                            }}>
                                {step > s.num ? <Check size={16} /> : s.num}
                            </div>
                            <span style={{
                                color: step >= s.num ? 'white' : '#64748b',
                                fontSize: '14px',
                                display: window.innerWidth < 400 ? 'none' : 'inline'
                            }}>
                                {s.label}
                            </span>
                        </div>
                        {i < 2 && (
                            <ArrowRight size={16} style={{ color: '#334155' }} />
                        )}
                    </React.Fragment>
                ))}
            </div>

            {/* Error Message */}
            {error && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '12px',
                    marginBottom: '20px'
                }}>
                    <AlertCircle size={20} style={{ color: '#f87171' }} />
                    <span style={{ color: '#f87171', fontSize: '14px' }}>{error}</span>
                </div>
            )}

            {/* Step 1: File Upload */}
            {step === 1 && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '2px dashed #334155',
                    borderRadius: '16px',
                    padding: '48px 24px',
                    textAlign: 'center'
                }}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />

                    <Upload size={48} style={{ color: '#64748b', marginBottom: '16px' }} />

                    <h3 style={{ color: 'white', fontSize: '18px', margin: '0 0 8px' }}>
                        Arraste um ficheiro ou clique para selecionar
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 24px' }}>
                        Formatos suportados: .xlsx, .xls, .csv (máx. 10MB)
                    </p>

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={loading}
                        style={{
                            padding: '14px 32px',
                            backgroundColor: '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '16px',
                            fontWeight: 600,
                            cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                                A processar...
                            </>
                        ) : (
                            <>
                                <Upload size={20} />
                                Selecionar Ficheiro
                            </>
                        )}
                    </button>
                </div>
            )}

            {/* Step 2: Column Mapping */}
            {step === 2 && fileData && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px'
                }}>
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ color: 'white', fontSize: '16px', margin: '0 0 8px' }}>
                            Ficheiro: {fileData.fileName}
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
                            {fileData.totalRows} linhas encontradas
                        </p>
                    </div>

                    <h4 style={{ color: 'white', fontSize: '14px', margin: '0 0 16px' }}>
                        Mapear Colunas
                    </h4>

                    <div style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
                        {mappingFields.map(field => (
                            <div key={field.key} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap'
                            }}>
                                <label style={{
                                    color: field.required ? 'white' : '#94a3b8',
                                    fontSize: '14px',
                                    minWidth: '140px'
                                }}>
                                    {field.label}
                                </label>
                                <select
                                    value={columnMapping[field.key] || ''}
                                    onChange={e => setColumnMapping({
                                        ...columnMapping,
                                        [field.key]: e.target.value
                                    })}
                                    style={{
                                        flex: 1,
                                        minWidth: '180px',
                                        height: '44px',
                                        padding: '0 12px',
                                        backgroundColor: '#1e293b',
                                        border: '1px solid #334155',
                                        borderRadius: '8px',
                                        color: 'white',
                                        fontSize: '14px'
                                    }}
                                >
                                    <option value="">-- Selecionar coluna --</option>
                                    {fileData.headers.map(h => (
                                        <option key={h} value={h}>{h}</option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>

                    {/* Preview */}
                    <h4 style={{ color: 'white', fontSize: '14px', margin: '0 0 12px' }}>
                        Pré-visualização (5 primeiras linhas)
                    </h4>
                    <div style={{
                        overflow: 'auto',
                        maxHeight: '200px',
                        marginBottom: '24px',
                        backgroundColor: '#1e293b',
                        borderRadius: '8px',
                        padding: '12px'
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                            <thead>
                                <tr>
                                    {fileData.headers.slice(0, 5).map(h => (
                                        <th key={h} style={{
                                            padding: '8px',
                                            color: '#94a3b8',
                                            textAlign: 'left',
                                            borderBottom: '1px solid #334155'
                                        }}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {fileData.preview.map((row, i) => (
                                    <tr key={i}>
                                        {fileData.headers.slice(0, 5).map(h => (
                                            <td key={h} style={{
                                                padding: '8px',
                                                color: 'white',
                                                borderBottom: '1px solid #334155'
                                            }}>
                                                {String(row[h]).slice(0, 30)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                        <button
                            onClick={resetImport}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: '#1e293b',
                                color: '#94a3b8',
                                border: '1px solid #334155',
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleImport}
                            disabled={loading || !columnMapping.code}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: '#2563eb',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                                    A importar...
                                </>
                            ) : (
                                <>Importar Produtos</>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Results */}
            {step === 3 && importResults && (
                <div style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '16px',
                    padding: '24px',
                    textAlign: 'center'
                }}>
                    <div style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(34, 197, 94, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px'
                    }}>
                        <Check size={32} style={{ color: '#4ade80' }} />
                    </div>

                    <h3 style={{ color: 'white', fontSize: '20px', margin: '0 0 24px' }}>
                        Importação Concluída!
                    </h3>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                        gap: '16px',
                        marginBottom: '24px'
                    }}>
                        <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '10px' }}>
                            <p style={{ color: '#4ade80', fontSize: '28px', fontWeight: 700, margin: 0 }}>
                                {importResults.created}
                            </p>
                            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>Criados</p>
                        </div>
                        <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '10px' }}>
                            <p style={{ color: '#60a5fa', fontSize: '28px', fontWeight: 700, margin: 0 }}>
                                {importResults.updated}
                            </p>
                            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>Atualizados</p>
                        </div>
                        <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '10px' }}>
                            <p style={{ color: '#94a3b8', fontSize: '28px', fontWeight: 700, margin: 0 }}>
                                {importResults.skipped}
                            </p>
                            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>Ignorados</p>
                        </div>
                    </div>

                    {importResults.errors.length > 0 && (
                        <div style={{
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            borderRadius: '8px',
                            padding: '16px',
                            marginBottom: '24px',
                            textAlign: 'left'
                        }}>
                            <p style={{ color: '#f87171', fontSize: '14px', margin: '0 0 8px' }}>
                                {importResults.errors.length} erros:
                            </p>
                            <ul style={{ color: '#f87171', fontSize: '12px', margin: 0, paddingLeft: '20px' }}>
                                {importResults.errors.slice(0, 5).map((e, i) => (
                                    <li key={i}>Linha {e.row}: {e.message}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <button
                        onClick={resetImport}
                        style={{
                            padding: '12px 32px',
                            backgroundColor: '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '16px'
                        }}
                    >
                        Nova Importação
                    </button>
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

export default ImportPage;
