import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { FileText, Download, Loader2, RefreshCw, FileSpreadsheet, HardHat, Search, ShoppingCart, Coins } from 'lucide-react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import ShoppingListPDF from '../components/reports/ShoppingListPDF';
import * as XLSX from 'xlsx';

// Mock data import (to simulate backend response)
const MOCK_PRODUCTS_REPORTS = [
    {
        _id: '1',
        code: 'AC4R050',
        description: 'Aço C45 Redondo 50mm',
        currentStock: 50,
        stockConfig: { minStock: 100, safetyStock: 300, unit: 'kg' },
        supplier: { name: 'AçoForte Lda' },
        status: 'CRITICAL'
    },
    {
        _id: '2',
        code: 'INOX304R020',
        description: 'Inox 304 Redondo 20mm',
        currentStock: 40,
        stockConfig: { minStock: 20, safetyStock: 50, unit: 'kg' },
        supplier: { name: 'InoxMetal SA' },
        status: 'WARNING'
    }
];

// Mock data for valuation
const MOCK_VALUATION = [
    {
        code: 'AC4R050',
        description: 'Aço C45 Redondo 50mm',
        totalWeight: 1540.5,
        totalQuantity: 30,
        averagePrice: 2.50,
        valuation: 3851.25
    },
    {
        code: 'INOX304R020',
        description: 'Inox 304 Redondo 20mm',
        totalWeight: 320.0,
        totalQuantity: 10,
        averagePrice: 8.90,
        valuation: 2848.00
    },
    {
        code: 'BRZ_HEX_30',
        description: 'Bronze Hexagonal 30mm',
        totalWeight: 50.0,
        totalQuantity: 5,
        averagePrice: 15.00,
        valuation: 750.00
    }
];

// Mock data for project report
const MOCK_PROJECT_STATS = {
    projectRef: "OBRA-2024-001",
    totalCost: 1250.45,
    movementsCount: 12,
    materials: [
        { code: "AC4R050", desc: "Aço C45 Redondo 50mm", qtd: "350mm", cost: 45.20 },
        { code: "INOX304R020", desc: "Inox 304 Redondo 20mm", qtd: "1200mm", cost: 89.90 },
    ]
};

const ReportsPage = () => {
    // Shopping List State
    const [reportData, setReportData] = useState({});
    const [loading, setLoading] = useState(false);
    const [ready, setReady] = useState(false);

    // Valuation State
    const [valLoading, setValLoading] = useState(false);

    // Project Report State
    const [projectRef, setProjectRef] = useState('');
    const [projectStats, setProjectStats] = useState(null);
    const [projLoading, setProjLoading] = useState(false);

    // --- SHOPPING LIST LOGIC ---
    const generateData = () => {
        setLoading(true);
        setReady(false);

        setTimeout(() => {
            const grouped = MOCK_PRODUCTS_REPORTS.reduce((acc, item) => {
                const supplierName = item.supplier ? item.supplier.name : 'Outros';
                if (!acc[supplierName]) acc[supplierName] = [];
                acc[supplierName].push(item);
                return acc;
            }, {});

            setReportData(grouped);
            setLoading(false);
            setReady(true);
        }, 1500);
    };

    // --- VALUATION EXPORT LOGIC ---
    const exportValuation = () => {
        setValLoading(true);

        setTimeout(() => {
            try {
                // 1. Prepare Data
                const dataToExport = MOCK_VALUATION.map(item => ({
                    'Referência': item.code,
                    'Descrição': item.description,
                    'Peso Total (kg)': item.totalWeight,
                    'Quantidade (un)': item.totalQuantity,
                    'Preço Médio (€)': item.averagePrice,
                    'Valor Total (€)': item.valuation
                }));

                // 2. Create Sheet
                const ws = XLSX.utils.json_to_sheet(dataToExport);

                // 3. Create Workbook
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Valorização de Stock");

                // 4. Download
                XLSX.writeFile(wb, `Valorizacao_Stock_${new Date().toISOString().split('T')[0]}.xlsx`);

            } catch (error) {
                console.error("Export failed", error);
                alert("Erro ao exportar Excel");
            } finally {
                setValLoading(false);
            }
        }, 1500);
    };

    // --- PROJECT REPORT LOGIC ---
    const searchProject = (e) => {
        e.preventDefault();
        if (!projectRef) return;

        setProjLoading(true);
        setProjectStats(null);

        // Simulate API
        setTimeout(() => {
            setProjectStats({
                ...MOCK_PROJECT_STATS,
                projectRef: projectRef.toUpperCase() // Reflect user input
            });
            setProjLoading(false);
        }, 1000);
    }

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-20">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-xl">
                    <FileText size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Relatórios de Gestão</h1>
                    <p className="text-slate-500 dark:text-slate-400">Compras, Valorização e Auditoria de Obras</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. SHOPPING LIST */}
                <Card className="border-slate-200 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all dark:bg-slate-900 overflow-hidden">
                    <CardHeader className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 p-5">
                        <CardTitle className="flex items-center gap-3 dark:text-slate-200">
                            <ShoppingCart size={20} className="text-blue-500" />
                            <span>Relatório de Compras</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Geral uma lista de materiais com stock abaixo do nível crítico ou de segurança, agrupados por fornecedor.
                        </p>

                        <div className="bg-slate-50 dark:bg-slate-950/50 p-4 rounded-lg border border-slate-100 dark:border-slate-800 text-sm">
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                    Inclui artigos Críticos
                                </li>
                                <li className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                    Inclui sugestões de Encomenda
                                </li>
                            </ul>
                        </div>

                        {!ready ? (
                            <Button
                                onClick={generateData}
                                disabled={loading}
                                className="w-full h-12 text-lg font-bold bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processando...
                                    </>
                                ) : (
                                    <>
                                        <RefreshCw className="mr-2 h-5 w-5" /> Preparar Relatório
                                    </>
                                )}
                            </Button>
                        ) : (
                            <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
                                <PDFDownloadLink
                                    document={<ShoppingListPDF data={reportData} />}
                                    fileName={`Relatorio_Compras_${new Date().toISOString().split('T')[0]}.pdf`}
                                    className="w-full block"
                                >
                                    {({ blob, url, loading: pdfLoading, error }) => (
                                        <Button
                                            disabled={pdfLoading}
                                            variant="default"
                                            className="w-full h-14 text-lg font-bold bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-900/20"
                                        >
                                            {pdfLoading ? 'Gerando PDF...' : (
                                                <>
                                                    <Download className="mr-2 h-6 w-6" />
                                                    Baixar PDF
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </PDFDownloadLink>
                                <Button
                                    variant="outline"
                                    onClick={() => setReady(false)}
                                    className="w-full border-slate-200 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    Gerar Novo
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 2. INVENTORY VALUATION */}
                <Card className="border-slate-200 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all dark:bg-slate-900 overflow-hidden">
                    <CardHeader className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 p-5">
                        <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-200">
                            <Coins size={20} className="text-amber-500" />
                            <span>Valorização de Stock</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                            Exportação contabilística (Excel) do valor total do inventário atual, baseado no Preço Médio Ponderado.
                        </p>

                        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-100 dark:border-slate-800 text-sm mb-4">
                            <div className="text-xs font-bold text-slate-400 uppercase mb-1">Total Estimado</div>
                            <div className="text-3xl font-bold text-slate-900 dark:text-white">€ 7.449,25</div>
                        </div>

                        <Button
                            onClick={exportValuation}
                            disabled={valLoading}
                            variant="outline"
                            className="w-full h-12 text-lg font-bold border-green-600 text-green-700 hover:bg-green-50 dark:text-green-400 dark:border-green-800 dark:hover:bg-green-900/20"
                        >
                            {valLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Gerando Excel...
                                </>
                            ) : (
                                <>
                                    <FileSpreadsheet className="mr-2 h-5 w-5" /> Baixar Excel (.xlsx)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* 3. PROJECT REPORT (NEW) */}
                <Card className="border-slate-200 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all lg:col-span-2 dark:bg-slate-900 overflow-hidden">
                    <CardHeader className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 p-5">
                        <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-200">
                            <HardHat size={20} className="text-orange-500" />
                            <span>Ficha de Obra (Resumo de Custos)</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={searchProject} className="flex gap-4 mb-6">
                            <Input
                                placeholder="Referência da Obra (ex: OBRA-2024-001)"
                                value={projectRef}
                                onChange={e => setProjectRef(e.target.value)}
                                className="flex-1 text-lg h-12 bg-white dark:bg-slate-950/50 dark:border-slate-800 dark:text-slate-100 focus:ring-blue-500 dark:focus:ring-blue-500"
                            />
                            <Button type="submit" className="h-12 px-6 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600" disabled={projLoading}>
                                {projLoading ? <Loader2 className="animate-spin" /> : <Search />}
                            </Button>
                        </form>

                        {projectStats && (
                            <div className="bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in slide-in-from-bottom-2">
                                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Obra: {projectStats.projectRef}</h3>
                                        <p className="text-slate-500 text-sm">{projectStats.movementsCount} movimentos registados</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs uppercase font-bold text-slate-400">Custo Total</p>
                                        <p className="text-3xl font-black text-slate-900 dark:text-white">€ {projectStats.totalCost.toFixed(2)}</p>
                                    </div>
                                </div>
                                <div className="p-0">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase text-xs">
                                            <tr>
                                                <th className="px-6 py-3 font-bold">Artigo</th>
                                                <th className="px-6 py-3 font-bold text-right">Qtd Consumida</th>
                                                <th className="px-6 py-3 font-bold text-right">Custo</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {projectStats.materials.map((mat, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                                    <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300">
                                                        <div className="font-bold">{mat.code}</div>
                                                        <div className="text-xs text-slate-400">{mat.desc}</div>
                                                    </td>
                                                    <td className="px-6 py-3 text-right text-slate-600 dark:text-slate-400">{mat.qtd}</td>
                                                    <td className="px-6 py-3 text-right font-bold text-slate-900 dark:text-slate-100">€ {mat.cost.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default ReportsPage;
