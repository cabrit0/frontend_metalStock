import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ArrowLeft, Scissors, MapPin, Package, Layers } from 'lucide-react';
import TrafficLightBadge from '../components/inventory/TrafficLightBadge';
import CutWizard from '../components/movements/CutWizard';

// Mock Data - Complete with all fields
const PRODUCT_DATA = {
    _id: '1',
    code: 'AC4R050',
    description: 'Aço C45 Redondo 50mm',
    shape: 'Redondo',
    materialType: 'Aço Carbono C45',
    density: 7.85,
    dimensions: { d: 50 },
    stockConfig: { minStock: 100, safetyStock: 300, unit: 'kg' },
    totalStock: 50,
    priceHistory: [
        { date: 'Jan', price: 2.20 },
        { date: 'Fev', price: 2.25 },
        { date: 'Mar', price: 2.30 },
        { date: 'Abr', price: 2.15 },
        { date: 'Mai', price: 2.40 },
    ]
};

const STOCK_ITEMS = [
    { id: 1, type: 'FULL_BAR', location: 'A-01', quantity: 5, lengthMM: 6000 },
    { id: 2, type: 'OFFCUT', location: 'A-02', quantity: 1, lengthMM: 1540 },
    { id: 3, type: 'OFFCUT', location: 'A-02', quantity: 1, lengthMM: 850 },
    { id: 4, type: 'OFFCUT', location: 'B-05', quantity: 2, lengthMM: 320 },
];

const ProductDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('stock');
    const [showWizard, setShowWizard] = useState(false);

    const product = PRODUCT_DATA;
    const fullBars = STOCK_ITEMS.filter(i => i.type === 'FULL_BAR');
    const offcuts = STOCK_ITEMS.filter(i => i.type === 'OFFCUT');

    return (
        <div className="space-y-6 pb-24 md:pb-0">
            {/* Mobile Back Button - Fixed at Top */}
            <div className="md:hidden">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium bg-white dark:bg-slate-800 px-4 py-3 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 active:scale-95 transition-transform w-full touch-manipulation"
                >
                    <ArrowLeft size={20} strokeWidth={2.5} />
                    <span>Voltar ao Inventário</span>
                </button>
            </div>

            {/* Desktop Back Button */}
            <div className="hidden md:flex items-center">
                <Button variant="ghost" size="sm" asChild className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 -ml-2">
                    <Link to="/">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao Inventário
                    </Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Product Info & Actions */}
                <div className="lg:col-span-1 space-y-5">
                    {/* Main Product Card */}
                    <Card className="border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden bg-white dark:bg-slate-900">
                        <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                            <div className="flex justify-between items-start gap-3">
                                <div>
                                    <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{product.code}</CardTitle>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{product.description}</p>
                                </div>
                                <TrafficLightBadge currentStock={product.totalStock} stockConfig={product.stockConfig} />
                            </div>
                        </CardHeader>
                        <CardContent className="p-5 space-y-4">
                            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Stock Total</span>
                                <span className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                                    {product.totalStock}
                                    <span className="text-base font-medium text-slate-400 dark:text-slate-500 ml-1">{product.stockConfig?.unit}</span>
                                </span>
                            </div>
                            <Button
                                onClick={() => setShowWizard(true)}
                                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-600/20 dark:shadow-blue-900/30 rounded-xl active:scale-[0.98] transition-all touch-manipulation"
                            >
                                <Scissors size={22} className="mr-2" />
                                Registar Saída
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Technical Details Card */}
                    <Card className="border-slate-200 dark:border-slate-800 shadow-md bg-white dark:bg-slate-900">
                        <CardContent className="p-5">
                            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Package size={14} />
                                Detalhes Técnicos
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                                    <span className="text-slate-500 dark:text-slate-400 text-sm">Formato</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{product.shape || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                                    <span className="text-slate-500 dark:text-slate-400 text-sm">Material</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{product.materialType || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                                    <span className="text-slate-500 dark:text-slate-400 text-sm">Diâmetro</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">Ø{product.dimensions?.d || '—'} mm</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-slate-500 dark:text-slate-400 text-sm">Densidade</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{product.density || '—'} g/cm³</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Tabs Content */}
                <div className="lg:col-span-2">
                    <Card className="border-slate-200 dark:border-slate-800 shadow-lg h-full bg-white dark:bg-slate-900">
                        {/* Tab Headers */}
                        <div className="border-b border-slate-100 dark:border-slate-800 px-6 pt-4">
                            <div className="flex gap-1">
                                <button
                                    className={`px-5 py-3 font-semibold text-sm rounded-t-lg transition-all ${activeTab === 'stock'
                                        ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border-b-2 border-blue-600 dark:border-blue-500'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                    onClick={() => setActiveTab('stock')}
                                >
                                    <Layers size={16} className="inline mr-2 mb-0.5" />
                                    Stock Físico
                                </button>
                                <button
                                    className={`px-5 py-3 font-semibold text-sm rounded-t-lg transition-all ${activeTab === 'price'
                                        ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border-b-2 border-blue-600 dark:border-blue-500'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                    onClick={() => setActiveTab('price')}
                                >
                                    📈 Histórico de Preço
                                </button>
                            </div>
                        </div>

                        <CardContent className="p-6">
                            {activeTab === 'stock' && (
                                <div className="space-y-8 animate-in fade-in duration-300">
                                    {/* Full Bars Section */}
                                    <div>
                                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                                            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                                            Barras Inteiras (6m)
                                        </h3>
                                        {fullBars.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {fullBars.map(item => (
                                                    <div key={item.id} className="bg-gradient-to-r from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-800/50 border border-blue-100 dark:border-slate-700 rounded-xl p-4 flex justify-between items-center shadow-sm">
                                                        <div className="flex items-center gap-3">
                                                            <div className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold text-lg shadow">
                                                                {item.quantity}
                                                            </div>
                                                            <span className="font-semibold text-slate-700 dark:text-slate-200">Barra 6000mm</span>
                                                        </div>
                                                        <span className="text-xs bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1 font-medium">
                                                            <MapPin size={12} /> {item.location}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-slate-400 italic text-sm">Sem stock de barras inteiras.</p>
                                        )}
                                    </div>

                                    {/* Offcuts Section */}
                                    <div>
                                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                                            <span className="w-1.5 h-6 bg-amber-500 rounded-full"></span>
                                            Retalhos Disponíveis
                                        </h3>
                                        {offcuts.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {offcuts.map(item => (
                                                    <div key={item.id} className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-800/50 border border-amber-100 dark:border-slate-700 rounded-xl p-4 flex justify-between items-center shadow-sm">
                                                        <div className="flex items-center gap-3">
                                                            <div className="bg-amber-500 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold text-lg shadow">
                                                                {item.quantity}
                                                            </div>
                                                            <span className="font-mono text-lg font-bold text-slate-800 dark:text-slate-200">{item.lengthMM}mm</span>
                                                        </div>
                                                        <span className="text-xs bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1 font-medium">
                                                            <MapPin size={12} /> {item.location}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-slate-400 italic text-sm">Sem retalhos disponíveis.</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'price' && (
                                <div className="animate-in fade-in duration-300">
                                    <div className="h-[350px] w-full min-h-[300px]">
                                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={250}>
                                            <LineChart data={product.priceHistory} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                                                <XAxis
                                                    dataKey="date"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                                    padding={{ left: 10, right: 10 }}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                                    tickFormatter={(value) => `€${value.toFixed(2)}`}
                                                    width={55}
                                                />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: '#1e293b',
                                                        borderRadius: '12px',
                                                        border: '1px solid #334155',
                                                        boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.5)',
                                                        padding: '12px 16px',
                                                        color: '#f8fafc'
                                                    }}
                                                    itemStyle={{ color: '#f8fafc' }}
                                                    formatter={(value) => [`€${value.toFixed(2)}/kg`, 'Preço']}
                                                    labelStyle={{ fontWeight: 'bold', marginBottom: 4, color: '#94a3b8' }}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="price"
                                                    stroke="#3b82f6"
                                                    strokeWidth={3}
                                                    dot={{ r: 5, fill: "#3b82f6", strokeWidth: 3, stroke: "#60a5fa" }}
                                                    activeDot={{ r: 8, stroke: "#3b82f6", strokeWidth: 2, fill: "#eff6ff" }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 text-center mt-4">Evolução do preço por kg nos últimos 5 meses</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Cut Wizard Modal */}
            <CutWizard
                isOpen={showWizard}
                product={product}
                stockItems={STOCK_ITEMS}
                onClose={() => setShowWizard(false)}
            />
        </div>
    );
};

export default ProductDetailPage;
