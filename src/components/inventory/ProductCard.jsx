import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { weightToMeters, DENSITIES } from '../../utils/metalMath';
import TrafficLightBadge from './TrafficLightBadge';
import { Circle, Square, Hexagon, Package } from 'lucide-react';

const ProductCard = ({ product }) => {
    // Get shape icon component
    const getShapeIcon = (shape) => {
        if (!shape) return Package;
        const s = shape.toLowerCase();
        if (s.includes('round') || s.includes('redondo')) return Circle;
        if (s.includes('square') || s.includes('quadrado')) return Square;
        if (s.includes('hex')) return Hexagon;
        return Package;
    };

    // Calculate meters from kg
    const getMeters = (wt, den, dim) => {
        try {
            return weightToMeters(wt, dim?.d || 0, den || DENSITIES.steel);
        } catch { return 0; }
    };

    // Calculate display values
    const unit = product.stockConfig?.unit || 'kg';
    let displayKg = 0;
    let displayMeters = 0;

    if (unit === 'kg') {
        displayKg = product.totalStock || 0;
        displayMeters = getMeters(product.totalStock, product.density, product.dimensions);
    } else if (unit === 'm') {
        displayMeters = product.totalStock || 0;
        displayKg = 0; // Would need reverse calculation
    } else {
        // 'un' - units
        displayKg = product.totalStock || 0;
        displayMeters = 0;
    }

    const formatNumber = (num) => num ? num.toLocaleString('pt-PT', { maximumFractionDigits: 2 }) : '0';

    const ShapeIcon = getShapeIcon(product.shape);

    return (
        <Card className="hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border-slate-200 dark:border-slate-800 group overflow-hidden relative bg-white dark:bg-slate-900 cursor-pointer">
            {/* Hover Accent Line */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

            <CardHeader className="pb-3 relative z-10">
                <div className="flex justify-between items-start gap-3">
                    <div className="space-y-1 flex-1 min-w-0">
                        <CardTitle className="text-xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                            {product.code}
                        </CardTitle>
                        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{product.description}</p>
                    </div>
                    <TrafficLightBadge
                        currentStock={product.totalStock}
                        stockConfig={product.stockConfig}
                        className="shrink-0"
                    />
                </div>
            </CardHeader>

            <CardContent className="pt-0 relative z-10">
                {/* DUAL STOCK DISPLAY - PREMIUM INDUSTRIAL STYLE */}
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-inner">
                    <div className="flex items-stretch justify-between gap-4">
                        <div className="flex-1 text-center">
                            <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-widest mb-2">Stock (Kg)</p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                                {formatNumber(displayKg)}
                            </p>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">kg</p>
                        </div>

                        <div className="w-px bg-slate-200 dark:bg-slate-700 self-stretch"></div>

                        <div className="flex-1 text-center">
                            <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-widest mb-2">Stock (M)</p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                                {formatNumber(displayMeters)}
                            </p>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">metros</p>
                        </div>
                    </div>
                </div>

                {/* Shape & Dimensions Footer */}
                <div className="mt-4 flex items-center justify-center gap-3 text-xs text-slate-400 dark:text-slate-500 font-medium bg-slate-50 dark:bg-slate-950 rounded-lg py-2 px-3 border border-slate-100 dark:border-slate-800">
                    <ShapeIcon size={16} strokeWidth={2} className="text-slate-300 dark:text-slate-600" />
                    <span className="uppercase tracking-wider text-slate-500 dark:text-slate-400">{product.shape || 'N/A'}</span>
                    <span className="text-slate-200 dark:text-slate-700">•</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300">Ø{product.dimensions?.d || '?'}mm</span>
                </div>
            </CardContent>
        </Card>
    );
};

export default ProductCard;
