import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card'; // Adjusted path based on structure
import { weightToMeters, getWeight, DENSITIES } from '../../utils/metalMath';

const ProductCard = ({ product, totalStock = 0 }) => {
    const {
        code,
        description,
        shape,
        dimensions,
        density,
        materialType,
        stockConfig,
    } = product;

    const unit = stockConfig?.unit || 'kg';

    // Calculate Dual Display values
    let displayKg = 0;
    let displayMeters = 0;

    // Helper to ensure valid numeric display
    const formatNumber = (num) => {
        return num ? num.toLocaleString('pt-PT', { maximumFractionDigits: 2 }) : '0';
    };

    if (unit === 'kg') {
        displayKg = totalStock;
        // Calculate meters if possible
        if (shape === 'round' && dimensions?.d) {
            // weightToMeters expects density. If product.density is missing, try DENSITIES table
            const effDensity = density || DENSITIES[materialType] || DENSITIES.steel;
            displayMeters = weightToMeters(totalStock, dimensions.d, effDensity);
        } else {
            // Fallback or other shapes logic could go here. 
            // For now, if we can't easily convert, we might show '-' or user implementation
            // But let's try to reverse getWeight for other shapes if needed?
            // Simpler to stick to round bars for the specific helper, or expand helper later.
            displayMeters = 0;
        }
    } else if (unit === 'm') {
        displayMeters = totalStock;
        // Calculate Kg
        try {
            const weight = getWeight({
                shape,
                dimensions,
                lengthMm: totalStock * 1000,
                density,
                materialType
            });
            displayKg = weight;
        } catch (e) {
            console.warn("Calculation error", e);
        }
    } else {
        // 'un' or other
        displayKg = 0;// Meaningless for 'un'? Or maybe multiply by weight per unit?
        // If we knew weight per unit, we could show total Kg. 
        // Assuming 'un' implies discrete items that might have fixed weight.
        // But for now, we leave 0 if not logical.
    }

    return (
        <Card className="w-full shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-xl font-bold">{code}</CardTitle>
                        <CardDescription className="text-sm text-gray-500 mt-1">{description}</CardDescription>
                    </div>
                    {/* Placeholder for Traffic Light Badge (Phase 2.2) */}
                    <div className={`h-4 w-4 rounded-full ${totalStock > (stockConfig?.minStock || 0) ? 'bg-green-500' : 'bg-red-500'}`}></div>
                </div>
            </CardHeader>

            <CardContent>
                <div className="flex flex-row justify-between items-center mt-4 p-4 bg-gray-50 rounded-lg dark:bg-gray-800">
                    <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase font-semibold">Stock (Kg)</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatNumber(displayKg)} <span className="text-sm font-normal">kg</span></p>
                    </div>

                    <div className="h-10 w-px bg-gray-300 mx-4"></div>

                    <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase font-semibold">Stock (m)</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatNumber(displayMeters)} <span className="text-sm font-normal">m</span></p>
                    </div>
                </div>

                {/* Additional Info / dimensions could go here */}
                <div className="mt-4 text-xs text-gray-400">
                    {shape && <span className="capitalize">{shape}</span>}
                    {dimensions?.d && <span> | Ø{dimensions.d}mm</span>}
                </div>
            </CardContent>
        </Card>
    );
};

export default ProductCard;
