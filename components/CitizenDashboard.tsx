import React, { useState } from 'react';
import { User, Complaint } from '../types';
import RaiseComplaintForm from './citizen/RaiseComplaintForm';
import ComplaintCard from './shared/ComplaintCard';
import Card from './shared/Card';
import Modal from './shared/Modal';
import Insights from './admin/Insights';
import { useLanguage } from '../contexts/LanguageContext';

interface CitizenDashboardProps {
  user: User;
  complaints: Complaint[];
  addComplaint: (newComplaint: Omit<Complaint, 'id' | 'status' | 'submittedAt' | 'resolvedAt' | 'department' | 'afterPhoto' | 'rating' | 'feedback'>) => void;
  addFeedbackToComplaint: (complaintId: number, feedback: { rating: number; comment: string }) => void;
}

type ActiveView = 'new' | 'my' | 'all' | 'insights';

const CitizenDashboard: React.FC<CitizenDashboardProps> = ({ user, complaints, addComplaint, addFeedbackToComplaint }) => {
  const { t } = useLanguage();
  const [activeView, setActiveView] = useState<ActiveView>('my');
  const [feedbackComplaint, setFeedbackComplaint] = useState<Complaint | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const myComplaints = complaints.filter(c => c.citizenId === user.id);

  const handleProvideFeedback = (complaint: Complaint) => {
    setFeedbackComplaint(complaint);
    setRating(0);
    setComment('');
  };

  const handleFeedbackSubmit = () => {
    if (feedbackComplaint && rating > 0) {
      addFeedbackToComplaint(feedbackComplaint.id, { rating, comment });
      setFeedbackComplaint(null);
    } else {
      alert('Please provide a rating.');
    }
  };

  const TabButton: React.FC<{view: ActiveView, label: string}> = ({view, label}) => (
     <button
        onClick={() => setActiveView(view)}
        className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
          activeView === view
            ? 'bg-primary text-white shadow'
            : 'text-gray-600 hover:bg-gray-200'
        }`}
      >
        {label}
      </button>
  );

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <h2 className="text-2xl font-bold text-gray-800">{t('citizenDashboard')}</h2>
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <TabButton view="new" label={t('raiseComplaint')} />
            <TabButton view="my" label={t('myComplaints')} />
            <TabButton view="all" label={t('communityComplaints')} />
            <TabButton view="insights" label={t('communityInsights')} />
          </div>
        </div>
      </Card>
      
      <div>
        {activeView === 'new' && <RaiseComplaintForm user={user} addComplaint={addComplaint} setActiveView={setActiveView} />}
        {activeView === 'my' && (
          <div className="space-y-4">
             <h3 className="text-xl font-semibold">{t('myComplaints')} ({myComplaints.length})</h3>
             {myComplaints.length > 0 ? (
                myComplaints.map(c => <ComplaintCard key={c.id} complaint={c} onProvideFeedback={handleProvideFeedback} />)
             ) : (
                <Card><p>You have not raised any complaints yet.</p></Card>
             )}
          </div>
        )}
        {activeView === 'all' && (
          <div className="space-y-4">
             <h3 className="text-xl font-semibold">{t('communityComplaints')} ({complaints.length})</h3>
             {complaints.map(c => <ComplaintCard key={c.id} complaint={c} />)}
          </div>
        )}
        {activeView === 'insights' && <Insights complaints={complaints} />}
      </div>

      {feedbackComplaint && (
        <Modal isOpen={!!feedbackComplaint} onClose={() => setFeedbackComplaint(null)} title={`Feedback for Complaint #${feedbackComplaint.id}`}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Rating</label>
              <div className="flex space-x-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)}>
                    <svg className={`w-8 h-8 ${rating >= star ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.16c.969 0 1.371 1.24.588 1.81l-3.363 2.44a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.539 1.118l-3.362-2.44a1 1 0 00-1.176 0l-3.362 2.44c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.064 9.384c-.783-.57-.38-1.81.588-1.81h4.16a1 1 0 00.95-.69L9.049 2.927z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700">Comment (Optional)</label>
              <textarea
                id="comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="mt-1 block w-full sm:text-sm border-gray-600 rounded-md shadow-sm bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-secondary focus:border-secondary"
                placeholder="Share your experience..."
              />
            </div>
            <div className="flex justify-end">
              <button onClick={handleFeedbackSubmit} className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-800">
                {t('submit')} Feedback
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CitizenDashboard;