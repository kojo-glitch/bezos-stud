import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn, UserPlus } from 'lucide-react';

interface AuthGateProps {
  title: string;
  description: string;
}

export const AuthGate: React.FC<AuthGateProps> = ({ title, description }) => {
  return (
    <div className="mx-auto max-w-lg py-16 px-4 text-center">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/auth?mode=login"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <LogIn className="h-4 w-4" />
            Log in
          </Link>
          <Link
            to="/auth?mode=signup"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <UserPlus className="h-4 w-4" />
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};
