import React from 'react';
import { UserRole } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface RoleSelectionProps {
  onSelectRole: (role: UserRole) => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onSelectRole }) => {
  const { t } = useLanguage();

  const RoleCard: React.FC<{
    role: UserRole,
    title: string,
    icon: JSX.Element
  }> = ({ role, title, icon }) => (
    <div
      onClick={() => onSelectRole(role)}
      className="bg-white rounded-lg shadow-lg p-8 flex flex-col items-center justify-center text-center transform hover:scale-105 transition-transform duration-300 cursor-pointer"
    >
      <div className="text-primary mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-800">{title}</h3>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold text-primary mb-2">{t('samadhan')}</h1>
        <p className="text-lg text-gray-600">Unified Community App</p>
      </div>
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
        <RoleCard
          role={UserRole.Citizen}
          title={t('citizenPortal')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0115 15v3h1zM4.75 12.094A5.973 5.973 0 004 15v3H3v-3a3.005 3.005 0 011.25-2.406z" /></svg>}
        />
        <RoleCard
          role={UserRole.Admin}
          title={t('adminPortal')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>}
        />
      </div>
    </div>
  );
};

export default RoleSelection;
