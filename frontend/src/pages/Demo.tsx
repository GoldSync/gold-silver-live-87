import { useState, useEffect } from 'react';
import { useBranding } from '@/context/BrandingContext';
import DashboardV4 from './DashboardV4';
import DashboardV5 from './DashboardV5';
import DashboardV6 from './DashboardV6';
import { Palette, Zap, Monitor } from 'lucide-react';

const layouts = [
    { id: 'v6', name: 'Cinematic', component: DashboardV6, icon: <Zap className="w-4 h-4" /> },
    { id: 'v5', name: 'Enterprise', component: DashboardV5, icon: <Monitor className="w-4 h-4" /> },
    { id: 'v4', name: 'Classic', component: DashboardV4, icon: <Palette className="w-4 h-4" /> },
];

const Demo = () => {
    const { setShowBranding } = useBranding();
    const [activeLayout, setActiveLayout] = useState('v6');

    useEffect(() => {
        setShowBranding(false);
        return () => setShowBranding(true);
    }, [setShowBranding]);

    const CurrentDashboard = layouts.find(l => l.id === activeLayout)?.component || DashboardV6;

    return (
        <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col">
            {/* Main Content Area */}
            <div className="flex-1 w-full h-full overflow-auto">
                <CurrentDashboard />
            </div>

            {/* Floating Bottom Bar */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-1">
                    <div className="px-4 py-2 mr-2 border-r border-white/10 hidden sm:block">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-blue-400 font-bold block leading-none mb-1">Variations</span>
                        <span className="text-xs font-bold text-white/90">GoldSync Demo</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        {layouts.map((layout) => {
                            const isActive = activeLayout === layout.id;
                            return (
                                <button
                                    key={layout.id}
                                    onClick={() => setActiveLayout(layout.id)}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 relative group ${isActive
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                        : 'text-white/40 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    {layout.icon}
                                    <span className={isActive ? 'block' : 'hidden md:block'}>{layout.name}</span>
                                    {isActive && (
                                        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_8px_white]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Subtle Gradient Overlay at bottom to ensure bar visibility */}
            <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none z-[90]" />
        </div>
    );
};

export default Demo;
