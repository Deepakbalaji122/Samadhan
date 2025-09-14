import React, { useState, useMemo } from 'react';
import { Complaint, Status, Department } from '../types';
import ComplaintCard from './shared/ComplaintCard';
import Modal from './shared/Modal';
import Card from './shared/Card';
import Insights from './admin/Insights';
import { useLanguage } from '../contexts/LanguageContext';
import CameraCapture from './shared/CameraCapture';

interface AdminDashboardProps {
  complaints: Complaint[];
  updateComplaint: (complaint: Complaint, oldStatus: Status) => void;
}

type AdminView = 'list' | 'insights';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ complaints, updateComplaint }) => {
  const { t } = useLanguage();
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [view, setView] = useState<AdminView>('list');
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // State for the edit modal
  const [editedStatus, setEditedStatus] = useState<Status>(Status.Pending);
  const [assignedDept, setAssignedDept] = useState<Department | ''>('');
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  
  const filteredComplaints = useMemo(() => {
    let filtered = complaints;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Search term filter
    if (searchTerm.trim() !== '') {
      const lowercasedFilter = searchTerm.toLowerCase();
      filtered = filtered.filter(c => 
        c.citizenName.toLowerCase().includes(lowercasedFilter) ||
        c.id.toString().includes(lowercasedFilter)
      );
    }

    // Date range filter
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    
    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);

    if (start) {
      filtered = filtered.filter(c => c.submittedAt >= start);
    }
    if (end) {
      filtered = filtered.filter(c => c.submittedAt <= end);
    }
    
    return filtered;
  }, [complaints, statusFilter, searchTerm, startDate, endDate]);


  const handleCardClick = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setEditedStatus(complaint.status);
    setAssignedDept(complaint.department || '');
    setAfterPhoto(complaint.afterPhoto);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedComplaint(null);
  };
  
  const handleAfterPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => setAfterPhoto(event.target?.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleAfterPhotoCapture = (imageDataUrl: string) => {
    setAfterPhoto(imageDataUrl);
    setIsCameraOpen(false);
  };

  const handleUpdateComplaint = () => {
    if (selectedComplaint) {
      if(editedStatus === Status.Resolved && !afterPhoto) {
        alert("Please upload an 'After' photo before marking as resolved.");
        return;
      }

      const updated: Complaint = {
        ...selectedComplaint,
        status: editedStatus,
        department: assignedDept as Department,
        afterPhoto: afterPhoto,
        resolvedAt: editedStatus === Status.Resolved && !selectedComplaint.resolvedAt ? new Date() : selectedComplaint.resolvedAt,
      };
      updateComplaint(updated, selectedComplaint.status);
      closeModal();
    }
  };
  
  const TabButton: React.FC<{currentView: AdminView, label: string}> = ({currentView, label}) => (
     <button
        onClick={() => setView(currentView)}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
          view === currentView
            ? 'bg-primary text-white shadow'
            : 'text-gray-600 hover:bg-gray-200'
        }`}
      >
        {label}
      </button>
  );

  const inputStyles = "mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-secondary focus:border-secondary sm:text-sm rounded-md";


  return (
    <div className="space-y-6">
       <Card>
        <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <h2 className="text-2xl font-bold text-gray-800">{t('adminDashboard')}</h2>
          <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
            <TabButton currentView="list" label={t('complaints')} />
            <TabButton currentView="insights" label={t('insights')} />
          </div>
        </div>
      </Card>
      
      {view === 'list' && (
        <>
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
             <div>
                <label htmlFor="search-filter" className="block text-sm font-medium text-gray-700">{t('searchByNameOrId')}</label>
                <input
                    type="text"
                    id="search-filter"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className={inputStyles}
                    placeholder="Ravi Kumar or 3"
                />
            </div>
            <div>
                <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700">{t('status')}</label>
                <select
                    id="status-filter"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as Status | 'all')}
                    className={inputStyles}
                >
                    <option value="all">All</option>
                    {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">{t('filterByDateRange')}</label>
                <div className="flex items-center space-x-2">
                    <input 
                        type="date"
                        aria-label={t('from')}
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className={inputStyles}
                    />
                     <span>-</span>
                     <input 
                        type="date"
                        aria-label={t('to')}
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className={inputStyles}
                    />
                </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComplaints.length > 0 ? filteredComplaints.map(c => (
              <ComplaintCard key={c.id} complaint={c} onCardClick={handleCardClick} isClickable={true} />
            )) : <p className="text-gray-500 col-span-full text-center py-8">{t('noComplaintsMatch')}</p>}
        </div>
        </>
      )}

      {view === 'insights' && <Insights complaints={complaints} />}
      
      {selectedComplaint && (
        <Modal isOpen={isModalOpen} onClose={closeModal} title={`${t('editComplaint')} #${selectedComplaint.id}`}>
            <div className="space-y-4">
                 <div>
                    <h4 className="font-semibold">{t('complaintDetails')}</h4>
                    <p className="text-sm text-gray-600"><strong>{t('category')}:</strong> {selectedComplaint.category}</p>
                    <p className="text-sm text-gray-600"><strong>{t('description')}:</strong> {selectedComplaint.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <p className="text-sm font-semibold mb-2 text-center text-gray-700">{t('beforePhoto')}</p>
                        <img src={selectedComplaint.beforePhoto} alt="Before" className="w-full h-48 object-cover rounded-lg"/>
                    </div>
                    <div>
                        <p className="text-sm font-semibold mb-2 text-center text-gray-700">{t('afterPhoto')}</p>
                         {afterPhoto ? (
                            <img src={afterPhoto} alt="After" className="w-full h-48 object-cover rounded-lg" />
                         ) : (
                            <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                                <span className="text-gray-500">{t('noPhotoUploaded')}</span>
                            </div>
                         )}
                    </div>
                </div>

                <hr/>
                <h4 className="font-semibold">{t('updateStatus')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{t('assignDepartment')}</label>
                        <select value={assignedDept} onChange={e => setAssignedDept(e.target.value as Department)} className={inputStyles}>
                            <option value="">{t('selectDepartment')}</option>
                            {Object.values(Department).map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{t('complaintStatus')}</label>
                        <select value={editedStatus} onChange={e => setEditedStatus(e.target.value as Status)} className={inputStyles}>
                            {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">{t('uploadAfterPhoto')}</label>
                    <div className="flex items-center space-x-2 mt-1">
                        <input type="file" accept="image/*" onChange={handleAfterPhotoUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-primary hover:file:bg-blue-100" />
                        <button
                            type="button"
                            onClick={() => setIsCameraOpen(true)}
                            className="p-2 bg-blue-50 text-primary rounded-full hover:bg-blue-100 flex-shrink-0"
                            aria-label={t('takePhoto')}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="flex justify-end pt-4">
                     <button onClick={handleUpdateComplaint} className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-800">
                        {t('updateComplaint')}
                    </button>
                </div>
            </div>
        </Modal>
      )}
      {isCameraOpen && <CameraCapture onCapture={handleAfterPhotoCapture} onClose={() => setIsCameraOpen(false)} />}
    </div>
  );
};

export default AdminDashboard;