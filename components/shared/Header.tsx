import React, { useState, useRef, useEffect } from 'react';
import { User, Notification } from '../../types';
import { useLanguage, Language } from '../../contexts/LanguageContext';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  notifications: Notification[];
  markAsRead: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, notifications, markAsRead }) => {
  const { language, setLanguage, t } = useLanguage();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationToggle = () => {
      setIsNotificationsOpen(!isNotificationsOpen);
      if(!isNotificationsOpen && unreadCount > 0){
          setTimeout(() => {
              markAsRead();
          }, 2000); // Mark as read after 2 seconds of opening
      }
  }

  return (
    <header className="bg-primary shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h1 className="text-xl sm:text-2xl font-bold text-white ml-3">{t('samadhan')}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div>
                 <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="bg-primary text-white border-white/50 border rounded-md py-1 pl-2 pr-8 text-sm focus:ring-white focus:border-white"
                >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी</option>
                    <option value="te">తెలుగు</option>
                    <option value="ml">മലയാളം</option>
                </select>
            </div>
            <div className="relative" ref={notificationsRef}>
                <button onClick={handleNotificationToggle} className="text-white relative p-2 hover:bg-white/10 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-5-5.917V5a1 1 0 00-2 0v.083A6 6 0 006 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && <span className="absolute top-0 right-0 block h-5 w-5 rounded-full ring-2 ring-primary bg-danger text-white text-xs flex items-center justify-center">{unreadCount}</span>}
                </button>
                {isNotificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-20 max-h-96 overflow-y-auto">
                        <div className="p-4 font-bold border-b">{t('notifications')}</div>
                        <div className="divide-y">
                            {notifications.length > 0 ? (
                                notifications.slice().reverse().map(n => (
                                <div key={n.id} className={`p-3 text-sm ${!n.read ? 'bg-blue-50' : ''}`}>
                                    <p className="text-gray-800">{n.message}</p>
                                    <p className="text-xs text-gray-500 mt-1">{n.timestamp.toLocaleString()}</p>
                                </div>
                                ))
                            ) : (
                                <p className="p-4 text-sm text-gray-500">{t('noNotifications')}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
            <span className="text-white hidden sm:block">{t('welcome')}, {user.name}</span>
            <button
              onClick={onLogout}
              className="bg-white text-primary hover:bg-gray-200 font-semibold py-2 px-4 border border-transparent rounded-md shadow-sm text-sm"
            >
              {t('logout')}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
