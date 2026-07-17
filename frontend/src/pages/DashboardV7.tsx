import { useState, useMemo, useEffect } from 'react';
import { useGoldPrices, ProductPrice } from '@/hooks/useGoldPrices';
import { useSettings } from '@/hooks/useSettings';
import { useBranding } from '@/context/BrandingContext';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { MarketClosedBanner } from '@/components/MarketClosedBanner';
import { DashboardLockOverlay } from '@/components/DashboardLockOverlay';
import goldsyncLogo from '@/assets/goldsync.png';
import spmLogo from '@/assets/logo.png';

const TROY_OZ_GRAMS = 31.1035;

function applyMargin(products: ProductPrice[], margin: number, type: 'fixed' | 'percent', currencyRate: number): ProductPrice[] {
    if (margin === 0) return products;
    return products.map(p => {
        let marginAmount = 0;
        if (type === 'fixed') {
            const weightInOz = p.weight / TROY_OZ_GRAMS;
            marginAmount = margin * weightInOz;
        } else {
            marginAmount = p.usd * (margin / 100);
        }
        return {
            ...p,
            usd: p.usd + marginAmount,
            qar: (p.usd + marginAmount) * currencyRate,
        };
    });
}

const DashboardV7 = () => {
    const { showBranding } = useBranding();
    const prices = useGoldPrices();
    const { margin, marginType, isLocked, currencyRate } = useSettings();
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const data = useMemo(() => ({
        jewelry: prices.jewelry,
        goldBars: applyMargin(prices.goldBars, margin, marginType, currencyRate),
        goldCoins: applyMargin(prices.goldCoins, margin, marginType, currencyRate),
        silverBars: applyMargin(prices.silverBars, margin, marginType, currencyRate),
    }), [prices, margin, marginType, currencyRate]);

    return (
        <div className="min-h-screen bg-[#faf9f6] text-[#1c1c1c] font-serif selection:bg-[#ab8c56]/20">
            {isLocked && <DashboardLockOverlay />}
            
            {/* Elegant Header */}
            <header className="max-w-7xl mx-auto px-6 py-12 flex flex-col items-center">
                <img 
                    src={showBranding ? spmLogo : goldsyncLogo} 
                    alt="Logo" 
                    className="h-20 w-auto object-contain mb-8 opacity-90 transition-opacity hover:opacity-100" 
                />
                <div className="flex flex-col items-center gap-2">
                    <h1 className="text-sm uppercase tracking-[0.6em] text-[#ab8c56] font-medium">
                        {showBranding ? "Swiss Precious Metals" : "GoldSync Excellence"}
                    </h1>
                    <div className="w-12 h-[1px] bg-[#ab8c56]/30 my-4" />
                    <p className="text-xs uppercase tracking-[0.2em] text-[#888] font-light">
                        {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </header>

            {/* Hero Spot Prices */}
            <section className="max-w-5xl mx-auto px-6 mb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-px md:bg-[#ab8c56]/10 py-12 rounded-3xl overflow-hidden">
                    <div className="bg-[#faf9f6] flex flex-col items-center px-12">
                        <span className="text-[10px] uppercase tracking-[0.4em] text-[#888] mb-4">Spot Gold</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl lg:text-6xl font-light tracking-tighter text-[#1c1c1c]">$</span>
                            <AnimatedNumber 
                                value={prices.spot?.goldSpotUSD || 0} 
                                decimals={2} 
                                className="text-4xl lg:text-6xl font-light tracking-tighter text-[#1c1c1c]" 
                            />
                        </div>
                        <div className={`mt-4 text-[10px] uppercase tracking-widest font-bold ${prices.lastGoldTrend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {prices.lastGoldTrend === 'up' ? '+' : ''}{prices.lastGoldDiff?.toFixed(2)} USD
                        </div>
                    </div>
                    <div className="bg-[#faf9f6] flex flex-col items-center px-12">
                        <span className="text-[10px] uppercase tracking-[0.4em] text-[#888] mb-4">Spot Silver</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl lg:text-6xl font-light tracking-tighter text-[#1c1c1c]">$</span>
                            <AnimatedNumber 
                                value={prices.spot?.silverSpotUSD || 0} 
                                decimals={3} 
                                className="text-4xl lg:text-6xl font-light tracking-tighter text-[#1c1c1c]" 
                            />
                        </div>
                        <div className={`mt-4 text-[10px] uppercase tracking-widest font-bold ${prices.lastSilverTrend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {prices.lastSilverTrend === 'up' ? '+' : ''}{prices.lastSilverDiff?.toFixed(2)} USD
                        </div>
                    </div>
                </div>
            </section>

            {/* Product Collections */}
            <main className="max-w-7xl mx-auto px-6 pb-32">
                <div className="space-y-32">
                    {/* Collection Wrapper */}
                    {[
                        { title: 'Gold Bullion Bars', items: data.goldBars },
                        { title: 'Sovereign Gold Coins', items: data.goldCoins },
                        { title: 'Investment Silver', items: data.silverBars }
                    ].map((section) => (
                        <div key={section.title}>
                            <div className="flex items-center gap-8 mb-12">
                                <h2 className="text-2xl font-light tracking-tight text-[#1c1c1c] whitespace-nowrap italic">{section.title}</h2>
                                <div className="h-[1px] w-full bg-[#ab8c56]/20" />
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16">
                                {section.items.map((item) => (
                                    <div key={item.name} className="group cursor-default">
                                        <div className="flex justify-between items-baseline mb-3">
                                            <h3 className="text-sm font-medium text-[#1c1c1c] group-hover:text-[#ab8c56] transition-colors duration-500">
                                                {item.name}
                                            </h3>
                                            <span className="text-[9px] uppercase tracking-widest text-[#ab8c56] font-bold">
                                                {item.weight}g
                                            </span>
                                        </div>
                                        <div className="h-[1px] w-full bg-[#1c1c1c]/5 mb-4 overflow-hidden">
                                            <div className="h-full w-0 group-hover:w-full bg-[#ab8c56]/40 transition-all duration-700 ease-out" />
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <span className="text-[9px] uppercase tracking-widest text-[#888] font-medium block mb-1">QAR</span>
                                                <div className="text-xl font-light text-[#1c1c1c]">
                                                    <AnimatedNumber value={item.qar} decimals={0} />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[9px] uppercase tracking-widest text-[#888] font-medium block mb-1">USD</span>
                                                <div className="text-sm font-medium text-[#ab8c56]">
                                                    $ <AnimatedNumber value={item.usd} decimals={2} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {/* Quiet Footer */}
            <footer className="border-t border-[#ab8c56]/10 py-16 bg-white">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex flex-col items-center md:items-start gap-4">
                        <img src={showBranding ? spmLogo : goldsyncLogo} alt="Logo" className="h-10 opacity-40 grayscale hover:grayscale-0 transition-all" />
                        <p className="text-[9px] uppercase tracking-[0.4em] text-[#888]">
                            Precision · Security · Heritage
                        </p>
                    </div>
                    
                    <div className="flex gap-12 text-[10px] uppercase tracking-widest text-[#1c1c1c] font-medium">
                        <span className="hover:text-[#ab8c56] cursor-pointer transition-colors">Catalog</span>
                        <span className="hover:text-[#ab8c56] cursor-pointer transition-colors">History</span>
                        <span className="hover:text-[#ab8c56] cursor-pointer transition-colors">Authentication</span>
                    </div>

                    <div className="text-right text-[10px] text-[#888] tracking-widest">
                        © {now.getFullYear()} {showBranding ? 'Swiss Precious Metals' : 'GoldSync'}
                    </div>
                </div>
            </footer>

            {prices.isWeekend && (
                <div className="fixed top-0 left-0 right-0 z-[110]">
                    <MarketClosedBanner closeDate={prices.closeDate} />
                </div>
            )}
        </div>
    );
};

export default DashboardV7;
