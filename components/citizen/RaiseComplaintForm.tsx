import React, { useState, useEffect, useMemo } from 'react';
import { User, Category, Severity, Complaint } from '../../types';
import Card from '../shared/Card';
import { getSeverityFromDescription } from '../../services/geminiService';
import { useLanguage } from '../../contexts/LanguageContext';
import CameraCapture from '../shared/CameraCapture';

// SpeechRecognition API might not be on the window object type
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface RaiseComplaintFormProps {
  user: User;
  addComplaint: (newComplaint: Omit<Complaint, 'id' | 'status' | 'submittedAt' | 'resolvedAt' | 'department' | 'afterPhoto' | 'rating' | 'feedback'>) => void;
  setActiveView: (view: 'new' | 'my' | 'all' | 'insights') => void;
}

const RaiseComplaintForm: React.FC<RaiseComplaintFormProps> = ({ user, addComplaint, setActiveView }) => {
  const { t, language } = useLanguage();
  const [category, setCategory] = useState<Category>(Category.WasteManagement);
  const [description, setDescription] = useState('');
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState(t('locationGetting'));
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  // Memoize the recognition instance to prevent it from being re-created on every render.
  const recognition = useMemo(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      const instance = new SpeechRecognitionAPI();
      instance.continuous = false;
      instance.interimResults = false;
      instance.maxAlternatives = 1;
      return instance;
    }
    return null;
  }, []);
  
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationStatus(t('locationCaptured'));
        },
        () => {
          setLocationStatus(t('locationError'));
          setLocation({ lat: 28.6139, lng: 77.2090 }); // Fallback location
        }
      );
    } else {
        setLocationStatus(t('locationError'));
        setLocation({ lat: 28.6139, lng: 77.2090 }); // Fallback location
    }
  }, [t]);

  // Set up recognition event listeners and cleanup.
  useEffect(() => {
    if (!recognition) return;

    recognition.lang = { 'en': 'en-US', 'hi': 'hi-IN', 'te': 'te-IN', 'ml': 'ml-IN' }[language];

    const handleResult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setDescription(prev => (prev ? `${prev} ${speechToText}` : speechToText).trim());
    };

    const handleError = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setSpeechError(t('speechRecognitionPermissionDenied'));
      } else if (event.error === 'no-speech') {
        setSpeechError(t('speechRecognitionNoSpeech'));
      } else {
        setSpeechError(t('speechRecognitionGenericError'));
      }
      setIsListening(false);
    };

    const handleStart = () => {
        setIsListening(true);
        setSpeechError(null);
    };

    const handleEnd = () => {
      setIsListening(false);
    };

    recognition.addEventListener('start', handleStart);
    recognition.addEventListener('result', handleResult);
    recognition.addEventListener('error', handleError);
    recognition.addEventListener('end', handleEnd);

    return () => {
      recognition.stop();
      recognition.removeEventListener('start', handleStart);
      recognition.removeEventListener('result', handleResult);
      recognition.removeEventListener('error', handleError);
      recognition.removeEventListener('end', handleEnd);
    };
  }, [recognition, language, t]);


  const handleVoiceInput = () => {
    if (!recognition) {
        setSpeechError(t('speechRecognitionNotSupported'));
        return;
    }
    
    if (isListening) {
      recognition.stop();
    } else {
      setSpeechError(null); // Clear previous errors
      try {
        recognition.start();
      } catch (e) {
        console.error("Error starting speech recognition:", e);
        setSpeechError(t('speechRecognitionGenericError'));
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setBeforePhoto(event.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };
  
  const handlePhotoCapture = (imageDataUrl: string) => {
    setBeforePhoto(imageDataUrl);
    setIsCameraOpen(false);
  };

  const handleDescriptionChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newDescription = e.target.value;
    setDescription(newDescription);
    if (newDescription.length > 20) { // Analyze after a certain length
        setSeverity(null); // Show loading state
        const result = await getSeverityFromDescription(newDescription);
        setSeverity(result);
    } else {
        setSeverity(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beforePhoto || !description || !location) {
      alert('Please provide a description, a photo, and enable location.');
      return;
    }
    setIsSubmitting(true);
    
    const finalSeverity = severity || await getSeverityFromDescription(description);

    const newComplaint = {
      citizenId: user.id,
      citizenName: user.name,
      category,
      description,
      beforePhoto,
      severity: finalSeverity,
      location,
    };

    addComplaint(newComplaint);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setActiveView('my'); // Switch to "My Complaints" view after submission
    }, 1000);
  };
  
  const SeverityPill: React.FC<{severity: Severity | null}> = ({ severity }) => {
    if (!severity) return <span className="text-sm text-gray-500 italic">{t('analyzing')}</span>;
    
    const pillClass = {
        [Severity.High]: 'bg-red-500 text-white',
        [Severity.Medium]: 'bg-yellow-500 text-white',
        [Severity.Low]: 'bg-green-500 text-white',
    }[severity];

    return <span className={`px-3 py-1 text-sm font-bold rounded-full ${pillClass}`}>{t('severity', { severity })}</span>
  }

  const inputStyles = "mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-secondary focus:border-secondary sm:text-sm rounded-md";

  return (
    <Card>
      <h3 className="text-xl font-semibold mb-4">{t('raiseComplaint')}</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">{t('category')}</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className={inputStyles}
          >
            {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">{t('beforePhoto')}</label>
          <div className="mt-1 flex items-center justify-between p-2 border-2 border-dashed border-gray-300 rounded-md">
            <div className="flex items-center space-x-4">
                 {beforePhoto && <img src={beforePhoto} alt="Preview" className="h-20 w-20 object-cover rounded" />}
                <div className="flex flex-col space-y-2">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-blue-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary px-2 py-1 border border-transparent text-sm text-center">
                        <span>{beforePhoto ? t('changePhoto') : t('uploadPhoto')}</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                    </label>
                    <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="relative cursor-pointer bg-white rounded-md font-medium text-secondary hover:text-blue-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-secondary flex items-center justify-center px-2 py-1 border border-transparent text-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>
                        {t('takePhoto')}
                    </button>
                </div>
            </div>
            <p className="text-sm text-gray-500 self-end">{locationStatus}</p>
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">{t('description')}</label>
          <div className="mt-1 relative">
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={handleDescriptionChange}
              className={`${inputStyles} pr-10`}
              placeholder={t('describeIssue')}
            />
            {recognition && 
            <button type="button" onClick={handleVoiceInput} className={`absolute top-2 right-2 p-1 rounded-full ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm-1 5a4 4 0 00-4 4v1a1 1 0 001 1h10a1 1 0 001-1v-1a4 4 0 00-4-4H6z" />
              </svg>
            </button>
            }
          </div>
           {speechError && <p className="text-sm text-red-500 mt-1">{speechError}</p>}
           {!recognition && 
            <p className="text-sm text-gray-500 mt-1">{t('speechRecognitionNotSupported')}</p>
           }
        </div>

        <div className="flex justify-between items-center">
            <div>
                <span className="text-sm font-medium text-gray-700">{t('autoSeverity')}: </span>
                <SeverityPill severity={severity} />
            </div>
            <button
                type="submit"
                disabled={isSubmitting || !location}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-400"
            >
                {isSubmitting ? t('submitting') : t('submitComplaint')}
            </button>
        </div>
      </form>
      {isCameraOpen && <CameraCapture onCapture={handlePhotoCapture} onClose={() => setIsCameraOpen(false)} />}
    </Card>
  );
};

export default RaiseComplaintForm;