'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Brain } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem('token'));
    };
    
    checkAuth();
    
    // Check auth on every navigation
    const interval = setInterval(checkAuth, 1000);
    return () => clearInterval(interval);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    router.push('/');
  };

  return (
    <nav className="fixed top-0 w-full z-50 glass px-6 py-4 flex justify-between items-center border-b border-border">
      <Link href="/" className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center">
          <Brain className="text-white w-4 h-4" />
        </div>
        <span className="text-xl font-bold tracking-tight text-foreground">ResearchSense</span>
      </Link>
      
      <div className="hidden md:flex space-x-8 items-center text-sm font-medium text-muted-foreground">
        <Link href="/#features" className="hover:text-foreground transition-colors">Features</Link>
        <Link href="/#how-it-works" className="hover:text-foreground transition-colors">How it Works</Link>
      </div>

      <div className="flex space-x-4 items-center">
        <ThemeToggle />
        {isLoggedIn ? (
          <>
            <Link href="/dashboard" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium bg-red-600/15 text-red-500 hover:bg-red-600/20 rounded-full transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="px-4 py-2 text-sm font-medium bg-foreground text-background rounded-full hover:opacity-80 transition-opacity">
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
