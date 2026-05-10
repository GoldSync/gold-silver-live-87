import React, { createContext, useContext, useState, ReactNode } from 'react';

interface BrandingContextType {
    showBranding: boolean;
    setShowBranding: (show: boolean) => void;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

export const BrandingProvider = ({ children }: { children: ReactNode }) => {
    const [showBranding, setShowBranding] = useState(true);

    return (
        <BrandingContext.Provider value={{ showBranding, setShowBranding }}>
            {children}
        </BrandingContext.Provider>
    );
};

export const useBranding = () => {
    const context = useContext(BrandingContext);
    if (context === undefined) {
        throw new Error('useBranding must be used within a BrandingProvider');
    }
    return context;
};
