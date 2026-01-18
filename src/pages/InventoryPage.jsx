import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/inventory/ProductCard';
import { Package, AlertTriangle, Wrench, Layers } from 'lucide-react';

// Temporary Mock Data for development/validation
const MOCK_PRODUCTS = [
    {
        _id: '1',
        code: 'AC4R050',
        description: 'Aço C45 Redondo 50mm',
        category: 'raw_material',
        materialType: 'steel',
        shape: 'round',
        dimensions: { d: 50 },
        density: 7.85,
        stockConfig: { minStock: 100, safetyStock: 300, unit: 'kg' },
        totalStock: 50, // Critical (Red)
    },
    {
        _id: '2',
        code: 'INOX304R020',
        description: 'Inox 304 Redondo 20mm',
        category: 'raw_material',
        materialType: 'stainless',
        shape: 'round',
        dimensions: { d: 20 },
        density: 7.90,
        stockConfig: { minStock: 20, safetyStock: 50, unit: 'kg' },
        totalStock: 40, // Warning (Yellow)
    },
    {
        _id: '3',
        code: 'ALU6060R100',
        description: 'Alumínio 6060 Redondo 100mm',
        category: 'raw_material',
        materialType: 'aluminum',
        shape: 'round',
        dimensions: { d: 100 },
        density: 2.70,
        stockConfig: { minStock: 50, safetyStock: 100, unit: 'kg' },
        totalStock: 200, // OK (Green)
    },
    {
        _id: '4',
        code: 'BROCA12',
        description: 'Broca HSS 12mm',
        category: 'tool',
        materialType: 'hss',
        shape: 'box',
        dimensions: { w: 1, h: 1 },
        density: 1,
        stockConfig: { minStock: 2, safetyStock: 5, unit: 'un' },
        totalStock: 10,
    }
];

const FILTERS = [
    { id: 'all', label: 'Todos', icon: Layers, color: 'blue' },
    { id: 'critical', label: 'Críticos', icon: AlertTriangle, color: 'red' },
    { id: 'steel', label: 'Aços', icon: Package, color: 'slate' },
    { id: 'tools', label: 'Ferramentas', icon: Wrench, color: 'amber' },
];

const InventoryPage = () => {
    const [activeFilter, setActiveFilter] = useState('all');

    const filteredProducts = MOCK_PRODUCTS.filter(product => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'critical') {
            const { minStock = 0 } = product.stockConfig || {};
            return product.totalStock <= minStock;
        }
        if (activeFilter === 'steel') return product.materialType === 'steel';
        if (activeFilter === 'tools') return product.category === 'tool';
        return true;
    });

    const getFilterClasses = (filter) => {
        const isActive = activeFilter === filter.id;
        const baseClasses = "flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap border-2 touch-manipulation";

        if (isActive) {
            switch (filter.color) {
                case 'red':
                    return `${baseClasses} bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/30`;
                case 'amber':
                    return `${baseClasses} bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/30`;
                case 'slate':
                    return `${baseClasses} bg-slate-700 text-white border-slate-700 shadow-lg shadow-slate-700/30`;
                default:
                    return `${baseClasses} bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/30`;
            }
        }
        return `${baseClasses} bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95`;
    };

    return (
        <div className="space-y-6 pb-20 md:pb-0">
            {/* Premium Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-md border border-slate-100 dark:border-slate-800">
                <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
                    {FILTERS.map((filter) => {
                        const Icon = filter.icon;
                        return (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                className={getFilterClasses(filter)}
                            >
                                <Icon size={18} strokeWidth={2.5} />
                                <span>{filter.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                    <Link key={p.code} to={`/product/${p._id}`} className="block">
                        <ProductCard
                            product={p}
                            totalStock={p.totalStock}
                        />
                    </Link>
                ))}

                {filteredProducts.length === 0 && (
                    <div className="text-center py-16 col-span-full">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Package size={32} className="text-slate-400 dark:text-slate-500" />
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum item encontrado</p>
                        <p className="text-slate-400 dark:text-slate-600 text-sm mt-1">Experimente outro filtro</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InventoryPage;
