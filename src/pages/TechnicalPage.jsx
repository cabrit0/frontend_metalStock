import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Search, Gauge, Drill, Zap, Settings2, CircleDot } from 'lucide-react';
import threadsData from '../data/threads.json';
import materialsData from '../data/materials_vc.json';

const TechnicalPage = () => {
    const [activeTab, setActiveTab] = useState('threads');

    // THREADS STATE
    const [searchTerm, setSearchTerm] = useState('');

    // SPEEDS & FEEDS STATE
    const [calcParams, setCalcParams] = useState({
        diameter: '',
        materialIdx: 0,
        toolType: 'hss', // 'hss' | 'carbide'
        operation: 'roughing', // 'roughing' | 'finishing'
        numFlutes: 2
    });

    // --- THREADS LOGIC ---
    const filteredThreads = useMemo(() => {
        if (!searchTerm) return threadsData;
        const lowerTerm = searchTerm.toLowerCase();

        return threadsData.map(group => ({
            ...group,
            data: group.data.filter(t => t.name.toLowerCase().includes(lowerTerm))
        })).filter(group => group.data.length > 0);
    }, [searchTerm]);

    // --- SPEEDS & FEEDS LOGIC ---
    const calculateResults = () => {
        const D = parseFloat(calcParams.diameter);
        if (!D || D <= 0) return { rpm: 0, feedPerTooth: 0, feedRate: 0 };

        const material = materialsData[calcParams.materialIdx];
        const Vc = calcParams.toolType === 'hss' ? material.vc_hss : material.vc_carbide;

        // RPM = (Vc * 1000) / (π * D)
        const rpm = (Vc * 1000) / (Math.PI * D);

        // Feed per tooth (fz) - simplified calculation based on diameter and operation
        // Roughing: ~0.05-0.15mm/tooth, Finishing: ~0.02-0.05mm/tooth
        let fz;
        if (calcParams.operation === 'roughing') {
            fz = Math.max(0.05, Math.min(0.15, D * 0.003)); // Scale with diameter
        } else {
            fz = Math.max(0.02, Math.min(0.05, D * 0.001));
        }

        // Feed rate = RPM * fz * number of flutes
        const feedRate = rpm * fz * calcParams.numFlutes;

        return {
            rpm: Math.round(rpm),
            feedPerTooth: fz.toFixed(3),
            feedRate: Math.round(feedRate)
        };
    };

    const results = calculateResults();
    const currentMaterial = materialsData[calcParams.materialIdx];
    const currentVc = calcParams.toolType === 'hss' ? currentMaterial.vc_hss : currentMaterial.vc_carbide;

    return (
        <div className="space-y-6 pb-24 md:pb-0">
            {/* PREMIUM TAB HEADER */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md border border-slate-100 dark:border-slate-800 p-2 flex gap-2">
                <button
                    onClick={() => setActiveTab('threads')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 rounded-xl font-bold text-sm transition-all active:scale-95 touch-manipulation ${activeTab === 'threads'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                >
                    <Drill size={20} strokeWidth={2.5} />
                    <span>Tabela de Roscas</span>
                </button>
                <button
                    onClick={() => setActiveTab('rpm')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 rounded-xl font-bold text-sm transition-all active:scale-95 touch-manipulation ${activeTab === 'rpm'
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                >
                    <Gauge size={20} strokeWidth={2.5} />
                    <span>Calculadora RPM</span>
                </button>
            </div>

            {/* TAB CONTENT: THREADS */}
            {activeTab === 'threads' && (
                <div className="space-y-5 animate-in fade-in duration-300">
                    {/* Search Card */}
                    <Card className="border-slate-200 dark:border-slate-800 shadow-md overflow-hidden bg-white dark:bg-slate-900">
                        <CardContent className="p-5">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
                                <Input
                                    placeholder="Pesquisar rosca (ex: M6, G 1/4...)"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="h-14 text-lg pl-12 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl font-medium dark:text-slate-100 dark:placeholder:text-slate-500"
                                    autoFocus
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Thread Groups */}
                    {filteredThreads.map((group, idx) => (
                        <Card key={idx} className="border-slate-200 dark:border-slate-800 shadow-md overflow-hidden bg-white dark:bg-slate-900">
                            <div className="bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-800/50 px-5 py-3 font-bold text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                                <CircleDot size={16} className="text-blue-500" />
                                {group.type}
                            </div>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {group.data.map(thread => (
                                    <div key={thread.name} className="flex justify-between items-center p-5 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                        <div>
                                            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{thread.name}</span>
                                            <span className="text-sm text-slate-400 dark:text-slate-500 block mt-0.5">
                                                {thread.pitch ? `Passo: ${thread.pitch} mm` : `${thread.tpi} TPI`}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider block mb-1">Broca Pré-Furo</span>
                                            <span className="text-2xl font-mono font-black text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-4 py-2 rounded-xl inline-block shadow-inner dark:shadow-none dark:border dark:border-blue-900/50">
                                                Ø{thread.drill}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    ))}

                    {filteredThreads.length === 0 && (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Drill size={32} className="text-slate-300 dark:text-slate-500" />
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhuma rosca encontrada</p>
                            <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Experimente outro termo de pesquisa</p>
                        </div>
                    )}
                </div>
            )}

            {/* TAB CONTENT: SPEEDS & FEEDS CALCULATOR */}
            {activeTab === 'rpm' && (
                <div className="space-y-5 animate-in fade-in duration-300">
                    {/* Input Card */}
                    <Card className="border-slate-200 dark:border-slate-800 shadow-md bg-white dark:bg-slate-900">
                        <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
                            <CardTitle className="flex items-center gap-2 text-lg text-slate-800 dark:text-slate-200">
                                <Settings2 size={20} className="text-slate-400" />
                                Parâmetros de Corte
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-5 space-y-5">
                            {/* Diameter Input */}
                            <div>
                                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 block">
                                    Diâmetro da Peça/Fresa (mm)
                                </label>
                                <Input
                                    type="number"
                                    inputMode="decimal"
                                    pattern="[0-9]*"
                                    placeholder="Ex: 10, 20, 50..."
                                    value={calcParams.diameter}
                                    onChange={e => setCalcParams({ ...calcParams, diameter: e.target.value })}
                                    className="h-14 text-2xl font-bold text-center bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl dark:text-white dark:placeholder:text-slate-700"
                                    autoFocus
                                />
                            </div>

                            {/* Material Selection */}
                            <div>
                                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 block">
                                    Material a Maquinar
                                </label>
                                <select
                                    className="w-full h-14 border border-slate-200 dark:border-slate-800 rounded-xl px-4 bg-white dark:bg-slate-950 text-slate-800 dark:text-white font-medium text-lg appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    value={calcParams.materialIdx}
                                    onChange={e => setCalcParams({ ...calcParams, materialIdx: parseInt(e.target.value) })}
                                >
                                    {materialsData.map((m, idx) => (
                                        <option key={m.name} value={idx}>{m.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Tool Type Selection */}
                            <div>
                                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 block">
                                    Tipo de Ferramenta
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        className={`h-14 rounded-xl border-2 font-bold text-sm transition-all active:scale-95 touch-manipulation ${calcParams.toolType === 'hss'
                                            ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20'
                                            : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                            }`}
                                        onClick={() => setCalcParams({ ...calcParams, toolType: 'hss' })}
                                    >
                                        🔩 HSS (Aço Rápido)
                                    </button>
                                    <button
                                        className={`h-14 rounded-xl border-2 font-bold text-sm transition-all active:scale-95 touch-manipulation ${calcParams.toolType === 'carbide'
                                            ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20'
                                            : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                            }`}
                                        onClick={() => setCalcParams({ ...calcParams, toolType: 'carbide' })}
                                    >
                                        💎 Metal Duro
                                    </button>
                                </div>
                            </div>

                            {/* Operation Type */}
                            <div>
                                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 block">
                                    Tipo de Operação
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        className={`h-12 rounded-xl border-2 font-bold text-sm transition-all active:scale-95 touch-manipulation ${calcParams.operation === 'roughing'
                                            ? 'bg-slate-800 dark:bg-slate-700 text-white border-slate-800 dark:border-slate-700 shadow-lg'
                                            : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                            }`}
                                        onClick={() => setCalcParams({ ...calcParams, operation: 'roughing' })}
                                    >
                                        ⚡ Desbaste
                                    </button>
                                    <button
                                        className={`h-12 rounded-xl border-2 font-bold text-sm transition-all active:scale-95 touch-manipulation ${calcParams.operation === 'finishing'
                                            ? 'bg-slate-800 dark:bg-slate-700 text-white border-slate-800 dark:border-slate-700 shadow-lg'
                                            : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                            }`}
                                        onClick={() => setCalcParams({ ...calcParams, operation: 'finishing' })}
                                    >
                                        ✨ Acabamento
                                    </button>
                                </div>
                            </div>

                            {/* Number of Flutes (for Milling) */}
                            <div>
                                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 block">
                                    Nº de Navalhas/Dentes (Fresagem)
                                </label>
                                <div className="flex gap-2">
                                    {[2, 3, 4, 6].map(n => (
                                        <button
                                            key={n}
                                            className={`flex-1 h-12 rounded-xl border-2 font-bold transition-all active:scale-95 touch-manipulation ${calcParams.numFlutes === n
                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                                }`}
                                            onClick={() => setCalcParams({ ...calcParams, numFlutes: n })}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Results Card - Premium Digital Display */}
                    <Card className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-black dark:via-slate-950 dark:to-slate-900 text-white border-0 shadow-2xl overflow-hidden">
                        <CardContent className="p-6">
                            {/* Main RPM Display */}
                            <div className="text-center mb-6">
                                <p className="text-slate-400 text-xs uppercase font-bold tracking-widest mb-3">
                                    Velocidade da Spindle
                                </p>
                                <div className="text-7xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 mb-2 tracking-tight">
                                    {results.rpm > 0 ? results.rpm.toLocaleString('pt-PT') : '---'}
                                </div>
                                <p className="text-2xl text-slate-300 font-bold">RPM</p>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent my-6"></div>

                            {/* Feed Rate Display */}
                            <div className="text-center mb-6">
                                <p className="text-slate-400 text-xs uppercase font-bold tracking-widest mb-3">
                                    Avanço (Fresagem)
                                </p>
                                <div className="text-5xl font-mono font-black text-amber-400 mb-2">
                                    {results.feedRate > 0 ? results.feedRate.toLocaleString('pt-PT') : '---'}
                                </div>
                                <p className="text-lg text-slate-400 font-medium">mm/min</p>
                            </div>

                            {/* Technical Details Grid */}
                            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-700/50">
                                <div className="text-center p-3 bg-slate-800/50 dark:bg-slate-900/50 rounded-xl">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Vc</p>
                                    <p className="text-lg font-bold text-slate-200">{currentVc}</p>
                                    <p className="text-[10px] text-slate-500">m/min</p>
                                </div>
                                <div className="text-center p-3 bg-slate-800/50 dark:bg-slate-900/50 rounded-xl">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">fz</p>
                                    <p className="text-lg font-bold text-slate-200">{results.feedPerTooth}</p>
                                    <p className="text-[10px] text-slate-500">mm/dente</p>
                                </div>
                                <div className="text-center p-3 bg-slate-800/50 dark:bg-slate-900/50 rounded-xl">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Ø</p>
                                    <p className="text-lg font-bold text-slate-200">{calcParams.diameter || '?'}</p>
                                    <p className="text-[10px] text-slate-500">mm</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Disclaimer */}
                    <div className="flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-xl p-3">
                        <Zap size={14} className="text-amber-500" />
                        <span>Valores teóricos. Ajuste conforme rigidez, refrigeração e vibração da máquina.</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TechnicalPage;
