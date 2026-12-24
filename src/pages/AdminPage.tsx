import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  FileText,
  HelpCircle,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AdminDashboardTab } from '../components/admin/AdminDashboardTab';
import { AdminPdfsTab } from '../components/admin/AdminPdfsTab';
import { AdminQuestionsTab } from '../components/admin/AdminQuestionsTab';
import { AdminResultsTab } from '../components/admin/AdminResultsTab';
import { AdminSubjectsTab } from '../components/admin/AdminSubjectsTab';
import { AdminUsersTab } from '../components/admin/AdminUsersTab';

type AdminTabId =
  | 'dashboard'
  | 'users'
  | 'pdfs'
  | 'subjects'
  | 'questions'
  | 'results';

const ADMIN_TABS: {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'pdfs', label: 'PDFs', icon: FileText },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'questions', label: 'Questions', icon: HelpCircle },
  { id: 'results', label: 'Quiz Results', icon: BarChart3 },
];

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTabId>('dashboard');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-3 py-1 text-xs font-bold text-[#F59E0B] mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Bezos Study Administration
          </h1>
        </div>
      </div>

      {/* Responsive Tab Bar */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-[#1E293B] p-2">
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isActive
                  ? 'bg-[#14B8A6] text-[#0F172A]'
                  : 'text-[#94A3B8] hover:bg-[#0F172A] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'dashboard' && <AdminDashboardTab />}
      {activeTab === 'users' && <AdminUsersTab />}
      {activeTab === 'pdfs' && <AdminPdfsTab />}
      {activeTab === 'subjects' && <AdminSubjectsTab />}
      {activeTab === 'questions' && <AdminQuestionsTab />}
      {activeTab === 'results' && <AdminResultsTab />}
    </div>
  );
};
