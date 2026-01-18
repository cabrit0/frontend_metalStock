import React from 'react';

const TrafficLightBadge = ({ currentStock, stockConfig, className = '' }) => {
    const { minStock = 0, safetyStock = 0 } = stockConfig || {};

    // Logic:
    // Red if <= minStock (Crítico)
    // Yellow if <= safetyStock (Encomendar)
    // Green otherwise (Stock OK)

    let statusClass = 'bg-emerald-500';
    let label = 'Stock OK';
    let dotClass = 'bg-emerald-300';
    let shadowClass = 'shadow-emerald-500/30';

    if (currentStock <= minStock) {
        statusClass = 'bg-red-500';
        dotClass = 'bg-red-300 animate-pulse';
        shadowClass = 'shadow-red-500/40';
        label = 'Crítico';
    } else if (currentStock <= safetyStock) {
        statusClass = 'bg-amber-500';
        dotClass = 'bg-amber-300';
        shadowClass = 'shadow-amber-500/30';
        label = 'Encomendar';
    }

    return (
        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-lg ${statusClass} ${shadowClass} ${className}`}>
            <span className={`w-2 h-2 rounded-full ${dotClass}`}></span>
            {label}
        </div>
    );
};

export default TrafficLightBadge;
