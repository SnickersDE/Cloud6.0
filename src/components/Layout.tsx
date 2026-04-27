import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, User, Home, BookOpen, Layers, BrainCircuit, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: <Home size={32} /> },
    { name: 'Zusammenfassungen', path: '/summaries', icon: <BookOpen size={32} /> },
    { name: 'Karteikarten', path: '/flashcards', icon: <Layers size={32} /> },
    { name: 'Quizze', path: '/quizzes', icon: <BrainCircuit size={32} /> },
  ];

  // Map path to Breadcrumb
  const getBreadcrumb = () => {
    const currentLink = navLinks.find(link => link.path === location.pathname);
    return currentLink ? currentLink.name : 'Studycloud';
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Burger Menu Button */}
            <button
              onClick={() => setIsMenuOpen(true)}
              className="p-2 -ml-2 text-black hover:bg-gray-100 rounded-md transition-colors"
            >
              <Menu size={28} />
            </button>

            {/* Breadcrumb / Title (Center) */}
            <div className="text-2xl font-bold tracking-tight uppercase flex items-center gap-2">
              <Link to="/" className="hover:opacity-70 transition-opacity">Studycloud</Link>
              {location.pathname !== '/' && (
                <>
                  <span className="text-gray-300">/</span>
                  <span className="text-black">{getBreadcrumb()}</span>
                </>
              )}
            </div>

            {/* Login Button (Provisional) */}
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold border-2 border-black rounded-full hover:bg-black hover:text-white transition-all">
              <User size={18} />
              <span className="hidden sm:inline">Log in</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Fullscreen Burger Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black text-white flex flex-col"
          >
            <div className="flex justify-end p-6">
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 hover:bg-gray-800 rounded-full transition-colors"
              >
                <X size={32} />
              </button>
            </div>
            <div className="flex flex-col items-center justify-center flex-1 space-y-8">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-6 text-4xl md:text-6xl font-bold tracking-tighter transition-colors group ${isActive ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    <span className={`transform transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-gray-500'}`}>
                      {link.icon}
                    </span>
                    {link.name}
                  </Link>
                );
              })}
            </div>
            <div className="p-8 text-center text-gray-500 text-sm font-medium">
              &copy; {new Date().getFullYear()} Studycloud von Flo. All rights reserved.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-gray-200 mt-auto py-8 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm font-medium text-gray-500">
          <div>&copy; {new Date().getFullYear()} Studycloud. Made by Flo.</div>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-black transition-colors flex items-center gap-1"><Info size={16}/> Hilfe</Link>
            <Link to="/" className="hover:text-black transition-colors">Datenschutz</Link>
            <Link to="/" className="hover:text-black transition-colors">Impressum</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}