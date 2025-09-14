import React from 'react';
import { Complaint, Status } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

const getStatusColor = (status: Status) => {
  switch (status) {
    case Status.Pending: return 'bg-yellow-100 text-yellow-800';
    case Status.InProgress: return 'bg-blue-100 text-blue-800';
    case Status.Resolved: return 'bg-green-100 text-green-800';
    case Status.Escalated: return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getSeverityPill = (severity: string) => {
    switch (severity) {
      case 'High': return 'bg-red-500 text-white';
      case 'Medium': return 'bg-yellow-500 text-white';
      case 'Low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
};

const StarRating: React.FC<{rating: number}> = ({ rating }) => (
    <div className="flex">
        {[...Array(5)].map((_, i) => (
            <svg key={i} className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.16c.969 0 1.371 1.24.588 1.81l-3.363 2.44a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.539 1.118l-3.362-2.44a1 1 0 00-1.176 0l-3.362 2.44c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.064 9.384c-.783-.57-.38-1.81.588-1.81h4.16a1 1 0 00.95-.69L9.049 2.927z" />
            </svg>
        ))}
    </div>
);


const ProgressBar: React.FC<{ status: Status }> = ({ status }) => {
    const steps = [Status.Pending, Status.InProgress, Status.Resolved];
    let currentIndex = steps.indexOf(status);
    if(status === Status.Escalated) currentIndex = 0; // Show escalated at pending state
    
    const progress = currentIndex >= 0 ? ((currentIndex + 1) / steps.length) * 100 : 0;
    
    return (
        <div className="w-full mt-4">
            <div className="relative pt-1">
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-secondary/30">
                    <div style={{ width: `${progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-secondary transition-all duration-500"></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                    {steps.map((step, index) => (
                        <span key={step} className={`font-semibold ${index <= currentIndex ? 'text-primary' : ''}`}>{step}</span>
                    ))}
                </div>
            </div>
        </div>
    );
};

interface ComplaintCardProps {
  complaint: Complaint;
  onCardClick?: (complaint: Complaint) => void;
  onProvideFeedback?: (complaint: Complaint) => void;
  isClickable?: boolean;
}

const ComplaintCard: React.FC<ComplaintCardProps> = ({ complaint, onCardClick, onProvideFeedback, isClickable = false }) => {
  const { t } = useLanguage();
  const { id, category, status, severity, submittedAt, description, beforePhoto, afterPhoto, citizenName, department, rating, feedback } = complaint;

  return (
    <div 
        className={`bg-white rounded-xl shadow-lg overflow-hidden transition-shadow duration-300 flex flex-col ${isClickable ? 'hover:shadow-2xl cursor-pointer' : ''}`}
        onClick={() => isClickable && onCardClick ? onCardClick(complaint) : undefined}
    >
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-sm font-medium text-primary">{category}</p>
                <p className="text-xs text-gray-500">{t('id')}: {id}</p>
            </div>
            <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${getSeverityPill(severity)}`}>{severity}</span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(status)}`}>{status}</span>
            </div>
        </div>
        
        <p className="mt-4 text-gray-600 line-clamp-2">{description}</p>
        
        <div className="mt-4 text-xs text-gray-500 space-y-1">
            <p><strong>{t('raisedBy')}:</strong> {citizenName}</p>
            <p><strong>{t('submitted')}:</strong> {submittedAt.toLocaleString()}</p>
            {department && <p><strong>{t('department')}:</strong> {department}</p>}
        </div>

        { (beforePhoto || afterPhoto) &&
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {beforePhoto && 
                    <div>
                        <p className="text-sm font-semibold mb-2 text-center text-gray-700">{t('before')}</p>
                        <img src={beforePhoto} alt="Before" className="w-full h-40 object-cover rounded-lg"/>
                    </div>
                }
                {afterPhoto && 
                    <div>
                        <p className="text-sm font-semibold mb-2 text-center text-gray-700">{t('after')}</p>
                        <img src={afterPhoto} alt="After" className="w-full h-40 object-cover rounded-lg"/>
                    </div>
                }
            </div>
        }

        { status !== Status.Resolved && <ProgressBar status={status} />}

      </div>
       { (status === Status.Resolved || onProvideFeedback) && 
        <div className="bg-gray-50 p-4 border-t">
          {rating && feedback ? (
            <div>
              <p className="text-sm font-semibold text-gray-700">{t('yourFeedback')}:</p>
              <StarRating rating={rating} />
              <p className="text-sm text-gray-600 mt-1 italic">"{feedback}"</p>
            </div>
          ) : status === Status.Resolved && onProvideFeedback ? (
            <button
              onClick={(e) => { e.stopPropagation(); onProvideFeedback(complaint); }}
              className="w-full bg-accent text-white font-bold py-2 px-4 rounded-lg hover:bg-amber-600 transition-colors"
            >
              {t('provideFeedback')}
            </button>
          ) : null}
        </div>
      }
    </div>
  );
};

export default ComplaintCard;
