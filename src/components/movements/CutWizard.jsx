import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ArrowLeft, Check, AlertTriangle, Ruler, Trash2, Archive } from 'lucide-react';

const CutWizard = ({ isOpen, onClose, product, stockItems = [] }) => {
    if (!isOpen) return null;

    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        quantity: '',
        unit: 'mm', // 'mm' | 'm'
        projectRef: '',
        notes: ''
    });

    const [suggestions, setSuggestions] = useState([]);
    const [selectedSource, setSelectedSource] = useState(null); // 'OFFCUT' | 'NEW_BAR'
    const [selectedItem, setSelectedItem] = useState(null); // The specific offcut ID
    const [remainderAction, setRemainderAction] = useState('KEEP'); // 'KEEP' | 'SCRAP'

    const handleNext = () => {
        if (step === 1) {
            // Validate input
            if (!formData.quantity || parseFloat(formData.quantity) <= 0) return;

            // Simple logic: Find offcuts >= quantity
            const qtyMM = formData.unit === 'm' ? parseFloat(formData.quantity) * 1000 : parseFloat(formData.quantity);

            // Filter offcuts from stockItems
            const usefulOffcuts = stockItems
                .filter(item => item.type === 'OFFCUT' && item.lengthMM >= qtyMM)
                .sort((a, b) => a.lengthMM - b.lengthMM); // Best fit first

            if (usefulOffcuts.length > 0) {
                setSuggestions(usefulOffcuts);
                setStep(2);
            } else {
                // No offcuts, go to new bar confirmation
                setSelectedSource('NEW_BAR');
                setStep(3);
            }
        } else if (step === 2) {
            // Logic handled by selection buttons
        } else if (step === 3) {
            handleFinish();
        }
    };

    const handleUseOffcut = (offcut) => {
        setSelectedSource('OFFCUT');
        setSelectedItem(offcut._id);
        // Skip step 3 (since we use whole offcut or part of it? For simplicity assume we cut FROM offcut)
        // If cutting FROM offcut, we might have remainder too. But let's simplify for MVP.
        handleFinish();
    };

    const handleUseNewBar = () => {
        setSelectedSource('NEW_BAR');
        setStep(3);
    };

    const handleFinish = () => {
        console.log("Processing Cut:", {
            productCode: product.code,
            ...formData,
            source: selectedSource,
            sourceId: selectedItem,
            remainderAction: selectedSource === 'NEW_BAR' ? remainderAction : 'N/A'
        });
        alert("Saída registada com sucesso!");
        onClose();
    };

    // Helper calculate remainder
    const getRemainderDetails = () => {
        const qtyMM = formData.unit === 'm' ? parseFloat(formData.quantity) * 1000 : parseFloat(formData.quantity);
        const barLength = 6000;
        const remainder = barLength - qtyMM;
        return { remainder, isWaste: remainder < 500 }; // Example logic
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg bg-white shadow-2xl border-0 rounded-t-2xl md:rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
                <CardHeader className="bg-slate-50 border-b border-slate-100 py-4 shrink-0">
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <span className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">{step}</span>
                            Registar Corte
                        </CardTitle>
                        <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-200">
                            <ArrowLeft className="h-5 w-5 md:hidden" />
                            <span className="hidden md:inline text-2xl font-light">&times;</span>
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6 overflow-y-auto">
                    {step === 1 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Quantidade a Cortar</label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            type="number"
                                            inputMode="decimal"
                                            pattern="[0-9]*"
                                            placeholder="0.00"
                                            className="h-14 text-2xl font-bold pl-4 dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white"
                                            value={formData.quantity}
                                            onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                                            autoFocus
                                        />
                                    </div>
                                    <div className="flex bg-slate-100 rounded-lg p-1 h-14 w-32 border border-slate-200">
                                        <button
                                            onClick={() => setFormData({ ...formData, unit: 'mm' })}
                                            className={`flex-1 rounded-md font-bold text-sm transition-all ${formData.unit === 'mm' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
                                        >mm</button>
                                        <button
                                            onClick={() => setFormData({ ...formData, unit: 'm' })}
                                            className={`flex-1 rounded-md font-bold text-sm transition-all ${formData.unit === 'm' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
                                        >m</button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Obra / Referência</label>
                                <Input
                                    className="h-12 bg-slate-50"
                                    placeholder="Ex: Obra 1234 - Cliente X"
                                    value={formData.projectRef}
                                    onChange={e => setFormData({ ...formData, projectRef: e.target.value })}
                                />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-3 bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-100">
                                <Archive className="h-6 w-6 shrink-0" />
                                <div>
                                    <p className="font-bold text-sm">Retalhos Disponíveis!</p>
                                    <p className="text-xs text-blue-600/80">Evite cortar uma barra nova.</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Melhores Opções</label>
                                {suggestions.map((offcut, idx) => (
                                    <button
                                        key={offcut.id || idx}
                                        onClick={() => handleUseOffcut(offcut)}
                                        className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 hover:shadow-md transition-all group bg-white text-left"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="bg-slate-100 w-10 h-10 rounded-lg flex items-center justify-center font-bold text-slate-600 group-hover:bg-blue-200 group-hover:text-blue-700">
                                                #{idx + 1}
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg text-slate-800">{offcut.lengthMM} <span className="text-xs text-slate-500 font-normal">mm</span></p>
                                                <p className="text-xs text-slate-400 font-mono">{offcut.location || 'Armazém A'}</p>
                                            </div>
                                        </div>
                                        <span className="text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                            Usar <Ruler size={16} />
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <div className="relative py-4">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-slate-200" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-white px-2 text-slate-400 font-bold tracking-wider">Ou</span>
                                </div>
                            </div>

                            <Button variant="outline" onClick={handleUseNewBar} className="w-full h-12 text-slate-600 border-dashed border-2 hover:border-slate-400 hover:bg-slate-50">
                                Cortar Barra Nova (6000mm)
                            </Button>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6 animate-in slide-in-from-right duration-300">
                            <div className="text-center">
                                <p className="text-sm text-gray-500">A cortar de</p>
                                <p className="font-bold text-lg">Barra Nova (6000mm)</p>
                            </div>

                            <div className="bg-gray-100 p-4 rounded-lg flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-gray-500 uppercase">Vai sobrar</p>
                                    <p className="font-mono text-2xl font-bold text-blue-600">{getRemainderDetails().remainder}mm</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500 uppercase">O que fazer?</p>
                                    <div className="flex bg-white rounded-md shadow-sm mt-1">
                                        <button
                                            onClick={() => setRemainderAction('KEEP')}
                                            className={`px-3 py-1 text-sm font-medium rounded-l-md transition-colors ${remainderAction === 'KEEP' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                                        >
                                            Guardar
                                        </button>
                                        <div className="w-px bg-gray-200"></div>
                                        <button
                                            onClick={() => setRemainderAction('SCRAP')}
                                            className={`px-3 py-1 text-sm font-medium rounded-r-md transition-colors ${remainderAction === 'SCRAP' ? 'bg-red-100 text-red-700' : 'text-gray-600 hover:bg-gray-50'}`}
                                        >
                                            Sucata
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {remainderAction === 'KEEP' && (
                                <div className="bg-green-100 text-green-800 p-3 rounded-lg text-sm flex gap-2 items-center">
                                    <Check size={16} />
                                    Será gerada uma etiqueta para o retalho de {getRemainderDetails().remainder}mm.
                                </div>
                            )}
                            {remainderAction === 'SCRAP' && (
                                <div className="bg-red-50 text-red-800 text-sm p-3 rounded border border-red-100">
                                    O material restante será <strong>eliminado</strong> do sistema.
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>

                <CardFooter className="p-6 bg-slate-50 border-t border-slate-100 shrink-0">
                    <Button
                        className="w-full h-14 text-lg font-bold shadow-lg shadow-blue-900/10 hover:shadow-blue-900/20 transition-all rounded-xl"
                        size="lg"
                        onClick={step === 3 ? handleFinish : handleNext}
                    >
                        {step === 3 ? 'Confirmar Corte' : 'Seguinte'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
};

export default CutWizard;
