import React, { useState, useEffect, useCallback } from 'react';
import { User, Complaint, UserRole, Status, Notification } from './types';
import { DEMO_USERS, INITIAL_COMPLAINTS } from './constants';
import LoginComponent from './components/LoginComponent';
import CitizenDashboard from './components/CitizenDashboard';
import AdminDashboard from './components/AdminDashboard';
import Header from './components/shared/Header';
import { useLanguage } from './contexts/LanguageContext';
import RoleSelection from './components/RoleSelection';

const App: React.FC = () => {
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loginRole, setLoginRole] = useState<UserRole | null>(null);

  const addNotification = (userId: number | 'all_admins', message: string, complaintId: number) => {
      const newNotification: Omit<Notification, 'id' | 'userId'> = {
        message,
        complaintId,
        timestamp: new Date(),
        read: false,
      };

      if (userId === 'all_admins') {
          const adminUsers = users.filter(u => u.role === UserRole.Admin);
          const newNotifs = adminUsers.map(admin => ({ ...newNotification, id: Date.now() + Math.random(), userId: admin.id }));
          setNotifications(prev => [...prev, ...newNotifs]);
      } else {
          setNotifications(prev => [...prev, { ...newNotification, id: Date.now() + Math.random(), userId: userId }]);
      }
  }

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginRole(null);
  };

  const addComplaint = (newComplaint: Omit<Complaint, 'id' | 'status' | 'submittedAt' | 'resolvedAt' | 'department' | 'afterPhoto' | 'rating' | 'feedback'>) => {
    const complaint: Complaint = {
      ...newComplaint,
      id: Date.now(),
      status: Status.Pending,
      submittedAt: new Date(),
      resolvedAt: null,
      department: null,
      afterPhoto: null,
      rating: null,
      feedback: null,
    };
    setComplaints(prev => [complaint, ...prev]);
    const message = t('newComplaintNotification', { id: complaint.id, category: complaint.category, name: complaint.citizenName });
    addNotification('all_admins', message, complaint.id);
  };
  
  const updateComplaint = (updatedComplaint: Complaint, oldStatus: Status) => {
    setComplaints(prev => prev.map(c => c.id === updatedComplaint.id ? updatedComplaint : c));
    
    if (updatedComplaint.status !== oldStatus) {
        const message = t('statusUpdateNotification', { id: updatedComplaint.id, status: updatedComplaint.status });
        addNotification(updatedComplaint.citizenId, message, updatedComplaint.id);
    }
  };
  
  const addUser = (userToAdd: Omit<User, 'id'>) => {
    const newUser: User = {
        ...userToAdd,
        id: Date.now(),
    };
    setUsers(prev => [...prev, newUser]);
  };
  
  const addFeedbackToComplaint = (complaintId: number, feedback: { rating: number; comment: string }) => {
    setComplaints(prev => prev.map(c => 
        c.id === complaintId 
        ? { ...c, rating: feedback.rating, feedback: feedback.comment } 
        : c
    ));
  };
  
  const markNotificationsAsRead = () => {
      if (!currentUser) return;
      setNotifications(prev => prev.map(n => n.userId === currentUser.id ? { ...n, read: true } : n));
  };

  const checkEscalation = useCallback(() => {
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 1 * 60 * 1000);
    
    setComplaints(prevComplaints => {
      let complaintsChanged = false;
      const newComplaints = prevComplaints.map(c => {
        if (c.status === Status.Pending && c.submittedAt < oneMinuteAgo) {
          complaintsChanged = true;
          const citizenMessage = t('escalatedToCitizenNotification', { id: c.id });
          addNotification(c.citizenId, citizenMessage, c.id);
          const adminMessage = t('escalatedToAdminNotification', { id: c.id });
          addNotification('all_admins', adminMessage, c.id);
          return { ...c, status: Status.Escalated };
        }
        return c;
      });
      return complaintsChanged ? newComplaints : prevComplaints;
    });
  }, [t]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const interval = setInterval(() => {
      checkEscalation();
    }, 10000); // Check for escalations every 10 seconds
    return () => clearInterval(interval);
  }, [checkEscalation]);

  const renderContent = () => {
    if (!currentUser) {
      if (!loginRole) {
          return <RoleSelection onSelectRole={setLoginRole} />;
      }
      return <LoginComponent users={users} onLogin={handleLogin} addUser={addUser} role={loginRole} onBack={() => setLoginRole(null)} />;
    }

    const userNotifications = notifications.filter(n => n.userId === currentUser.id);

    return (
      <div className="min-h-screen bg-gray-50">
        <Header user={currentUser} onLogout={handleLogout} notifications={userNotifications} markAsRead={markNotificationsAsRead} />
        <main className="p-4 sm:p-6 lg:p-8">
          {currentUser.role === UserRole.Citizen && (
            <CitizenDashboard 
              user={currentUser} 
              complaints={complaints}
              addComplaint={addComplaint}
              addFeedbackToComplaint={addFeedbackToComplaint}
            />
          )}
          {currentUser.role === UserRole.Admin && (
            <AdminDashboard 
              complaints={complaints}
              updateComplaint={updateComplaint}
            />
          )}
        </main>
      </div>
    );
  };

  return <div className="font-sans antialiased text-gray-800">{renderContent()}</div>;
};

export default App;