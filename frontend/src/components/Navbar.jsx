import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, PlusCircle, LogOut, LayoutDashboard, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 text-white flex items-center justify-center shadow-sm">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">TripMate</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-400">Travel Planner</span>
            </div>
          </Link>

          {/* Navigation Items */}
          <nav className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 hover:text-sky-600 rounded-lg hover:bg-slate-50 transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden md:inline">Dashboard</span>
                </Link>

                <Link
                  to="/trips/new"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Trip</span>
                </Link>

                {/* User Profile Link & Logout */}
                <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-slate-200 ml-1">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-slate-100 transition group"
                    title="View & Edit Profile"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 overflow-hidden flex-shrink-0 group-hover:border-sky-400 transition">
                      {user?.profilePhoto ? (
                        <img
                          src={
                            user.profilePhoto.startsWith('http')
                              ? user.profilePhoto
                              : `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '')}${user.profilePhoto.startsWith('/') ? '' : '/'}${user.profilePhoto}`
                          }
                          alt={user?.name || 'Profile'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-4 h-4 text-slate-500 group-hover:text-sky-600 transition" />
                      )}
                    </div>
                    <div className="hidden lg:block text-left leading-tight">
                      <p className="font-semibold text-xs text-slate-800 group-hover:text-sky-600 transition">
                        {user?.name || 'Traveler'}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[120px]">{user?.email}</p>
                    </div>
                  </Link>

                  <button
                    onClick={handleLogout}
                    title="Log out"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-sky-600 transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold rounded-xl bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
