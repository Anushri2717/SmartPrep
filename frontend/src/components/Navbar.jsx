import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Brain, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/modes", label: "Start Interview" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/about", label: "About" },
];

const Navbar = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full">
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-none border-x-0 border-t-0 px-6 py-4 md:rounded-b-2xl md:mt-0">
        <Link to="/" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <div className="rounded-lg bg-gradient-to-br from-electric-500 to-violet-500 p-2 shadow-glow-sm float-icon">
            <Brain size={20} className="text-navy-950" />
          </div>
          <span className="font-display text-xl font-bold gradient-text">SmartPrep</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`btn-ghost ${
                location.pathname === link.to ? "text-electric-400 bg-white/5" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link to="/modes" className="hidden md:inline-flex btn-primary !py-2 !px-5 text-sm">
          New Session
        </Link>

        <button
          className="md:hidden text-slate-200"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="glass mx-4 mt-2 flex flex-col gap-1 rounded-2xl p-3 md:hidden animate-fadeIn">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={`btn-ghost justify-start ${
                location.pathname === link.to ? "text-electric-400 bg-white/5" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/modes" onClick={() => setOpen(false)} className="btn-primary mt-1 text-sm">
            New Session
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;