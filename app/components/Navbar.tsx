'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 p-4">
      <div className="max-w-4xl mx-auto">
        <div className={`backdrop-blur-md bg-white/90 shadow-lg border border-white/20 rounded-2xl transition-all duration-300 ${
          isScrolled ? 'shadow-xl' : 'shadow-lg'
        }`}>
          <div className="flex items-center justify-between h-20 px-6">
            {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent">
                AIResume
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link
                href="#home"
                className="group relative text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
              >
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                href="#about"
                className="group relative text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
              >
                About
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                href="#how-to"
                className="group relative text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
              >
                How To
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                href="#pricing"
                className="group relative text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
              >
                Pricing
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </div>
          </div>

          {/* Right Side Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="#login"
              className="group relative text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
            >
              Login
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link
              href="/register"
              className="relative inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-lg overflow-hidden group transition-all duration-300"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-orange-500 rounded-lg"></span>
              <span className="absolute inset-[2px] bg-white rounded-[6px] group-hover:bg-transparent transition-all duration-300"></span>
              <span className="relative z-10 bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent group-hover:text-white transition-all duration-300">Get Started</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-700 hover:text-gray-900 focus:outline-none focus:text-gray-900 p-2"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 backdrop-blur-md bg-white/90 shadow-lg border border-white/20 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 space-y-4">
              <Link
                href="#home"
                className="group relative block text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                href="#about"
                className="group relative block text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                About
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                href="#how-to"
                className="group relative block text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                How To
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                href="#pricing"
                className="group relative block text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Pricing
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <div className="border-t border-gray-200 pt-4 space-y-4">
                <Link
                  href="/login"
                  className="group relative block text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors duration-200"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Login
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-orange-500 transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <Link
                  href="/register"
                  className="relative inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-lg overflow-hidden group transition-all duration-300"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-orange-500 rounded-lg"></span>
                  <span className="absolute inset-[2px] bg-white rounded-[6px] group-hover:bg-transparent transition-all duration-300"></span>
                  <span className="relative z-10 bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent group-hover:text-white transition-all duration-300">Get Started</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
