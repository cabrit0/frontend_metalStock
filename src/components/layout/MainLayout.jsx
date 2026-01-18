import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Wrench,
    FileText,
    Settings,
    Menu,
    X,
    LogOut,
    Search,
    Bell,
    Moon,
    Sun,
    Users,
    Briefcase,
    FileSpreadsheet
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useTheme } from '../theme-provider';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';

const MainLayout = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const { theme, setTheme } = useTheme();
    const { user, logout } = useAuth();

    // Close menu when route changes
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location]);

    const navigation = [
        { name: 'Inventário', href: '/', icon: Package },
        { name: 'Obras', href: '/projects', icon: Briefcase },
        { name: 'Assistente Técnico', href: '/technical', icon: Wrench },
        { name: 'Relatórios', href: '/reports', icon: FileText },
    ];

    if (user?.role === 'admin' || user?.role === 'manager') {
        navigation.push({ name: 'Importar', href: '/import', icon: FileSpreadsheet });
    }

    if (user?.role === 'admin') {
        navigation.push({ name: 'Utilizadores', href: '/admin/users', icon: Users });
    }

    navigation.push({ name: 'Definições', href: '/settings', icon: Settings });

    const isActive = (path) => location.pathname === path;

    // Helper to get initials
    const getInitials = (name) => {
        if (!name) return 'GP';
        const parts = name.split(' ');
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.slice(0, 2).toUpperCase();
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans transition-colors duration-300">
            {/* DESKTOP SIDEBAR */}
            <aside className="hidden md:flex flex-col w-72 bg-[#0f172a] dark:bg-[#020617] text-white fixed h-full z-20 shadow-2xl transition-all duration-300 border-r border-slate-800">
                <div className="p-6 border-b border-slate-800 flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl shadow-lg shadow-blue-900/50 flex items-center justify-center font-bold text-2xl text-white">
                        M
                    </div>
                    <div>
                        <h1 className="font-bold text-xl tracking-tight text-white">MetalStock <span className="text-blue-400">PRO</span></h1>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Factory OS v1.0</p>
                    </div>
                </div>

                <div className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <Input
                            placeholder="Pesquisar..."
                            className="bg-slate-900 border-slate-700 pl-10 text-slate-300 placeholder:text-slate-600 focus-visible:ring-blue-600 focus-visible:ring-offset-0"
                        />
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-2">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.name}
                                to={item.disabled ? '#' : item.href}
                                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden ${active
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                                    : item.disabled
                                        ? 'text-slate-600 cursor-not-allowed opacity-60'
                                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                    }`}
                            >
                                {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-white/20"></div>}
                                <Icon size={22} className={`shrink-0 ${active ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
                                <span className={`font-medium text-sm tracking-wide ${active ? 'font-semibold' : ''}`}>{item.name}</span>
                                {item.disabled && <span className="ml-auto text-[10px] uppercase font-bold bg-slate-800 px-2 py-0.5 rounded-full text-slate-500">Em Breve</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-800 bg-[#0b1120] dark:bg-[#020617]">
                    <div className="flex items-center gap-3 mb-4 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center font-bold text-sm shadow-inner">
                            {getInitials(user?.name)}
                        </div>
                        <div className="overflow-hidden">
                            <p className="font-bold text-sm text-white truncate">{user?.name || 'Utilizador'}</p>
                            <p className="text-xs text-slate-400 truncate capitalize">{user?.role || 'Guest'}</p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        onClick={logout}
                        className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-950/30 gap-3"
                    >
                        <LogOut size={18} />
                        <span className="font-medium">Terminar Sessão</span>
                    </Button>
                </div>
            </aside>

            {/* MOBILE HEADER - INDUSTRIAL STYLE */}
            <div className="md:hidden fixed top-0 left-0 right-0 bg-[#0f172a] dark:bg-[#020617] text-white z-40 px-4 h-16 flex justify-between items-center shadow-md border-b border-slate-800 w-full">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-900/50 shrink-0">M</div>
                    <div>
                        <span className="font-bold text-lg tracking-tight block leading-none">MetalStock</span>
                        <span className="text-[10px] text-blue-400 uppercase tracking-widest font-semibold block leading-none mt-0.5">Mobile PRO</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="p-2 text-slate-400 hover:text-white"
                    >
                        {theme === 'dark' ? <Sun size={24} /> : <Moon size={24} />}
                    </button>
                    <NotificationBell />
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors border border-slate-700 touch-manipulation">
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* MOBILE MENU OVERLAY - FULL SCREEN IMMERSIVE */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-30 bg-[#0f172a] dark:bg-[#020617] pt-16 px-6 animate-in slide-in-from-top-5 duration-200 flex flex-col h-[100dvh]">
                    <nav className="space-y-3 flex-1 overflow-y-auto py-6">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.disabled ? '#' : item.href}
                                    onClick={() => !item.disabled && setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-4 p-5 rounded-2xl text-lg font-medium border transition-all active:scale-95 ${isActive(item.href)
                                        ? 'bg-blue-600 border-blue-500 text-white shadow-xl shadow-blue-900/30'
                                        : 'text-slate-300 bg-slate-800/50 border-slate-700 hover:bg-slate-800'
                                        } ${item.disabled ? 'opacity-50 grayscale' : ''}`}
                                >
                                    <Icon size={28} strokeWidth={2.5} />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="pb-8 border-t border-slate-800 pt-6 shrink-0 safe-pb">
                        <div className="flex items-center gap-4 mb-6 bg-slate-900 p-4 rounded-2xl border border-slate-800">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg">
                                {getInitials(user?.name)}
                            </div>
                            <div>
                                <p className="font-bold text-white text-lg">{user?.name || 'Utilizador'}</p>
                                <p className="text-slate-400 text-sm capitalize">{user?.role || 'Guest'}</p>
                            </div>
                        </div>
                        <Button
                            variant="destructive"
                            onClick={logout}
                            className="w-full h-14 text-lg rounded-xl font-bold shadow-lg shadow-red-900/20 active:scale-95 transition-transform"
                        >
                            <LogOut size={24} className="mr-3" />
                            SAIR
                        </Button>
                    </div>
                </div>
            )}

            {/* MAIN CONTENT WRAPPER */}
            <main className={`flex-1 transition-all duration-300 md:ml-72 bg-slate-50 dark:bg-slate-950 min-h-screen flex flex-col w-full max-w-[100vw] overflow-x-hidden ${isMobileMenuOpen ? 'overflow-hidden h-screen' : ''}`}>
                <div className="h-16 md:hidden shrink-0"></div> {/* Mobile Header Spacer */}

                {/* DESKTOP TOP BAR */}
                <header className="hidden md:flex h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 items-center justify-between px-8 sticky top-0 z-10 shadow-sm transition-colors">
                    <div className="flex items-center">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
                            {navigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
                        </h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="rounded-full w-10 h-10 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </Button>
                        <NotificationBell />
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            {new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </span>
                    </div>
                </header>

                <div className="flex-1 p-4 md:p-8 w-full max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500 safe-pb">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
