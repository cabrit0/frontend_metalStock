import React from 'react';

const TrafficLightBadge = ({ currentStock, stockConfig, className = '' }) => {
    const { minStock = 0, safetyStock = 0 } = stockConfig || {};

    // Logic:
    // Red if <= minStock
    // Yellow if <= safetyStock (and > minStock implied by else-if order)
    // Green otherwise (if defined safetyStock) - wait, if stock > safetyStock it is green.

    let statusClass = 'bg-green-500 hover:bg-green-600';
    let label = 'Stock OK';

    if (currentStock <= minStock) {
        statusClass = 'bg-red-500 hover:bg-red-600';
        label = 'Crítico';
    } else if (currentStock <= safetyStock) {
        statusClass = 'bg-yellow-500 hover:bg-yellow-600';
        label = 'Encomendar';
    }

    return (
        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white shadow-sm ${statusClass} ${className}`}>
            <span className="w-2 h-2 mr-1.5 rounded-full bg-white opacity-75"></span>
            {label}
        </div>
    );
};

export default TrafficLightBadge;
