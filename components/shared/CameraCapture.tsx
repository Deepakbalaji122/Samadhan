import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface CameraCaptureProps {
  onCapture: (imageDataUrl: string) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Prefer rear camera
          audio: false,
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Could not access the camera. Please ensure permissions are granted.");
      }
    };

    startCamera();

    return () => {
      stopStream();
    };
  }, [stopStream]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        onCapture(imageDataUrl);
        handleClose();
      }
    }
  };

  const handleClose = () => {
    stopStream();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 z-[100] flex flex-col justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl relative">
        <h2 className="text-xl font-bold text-gray-800 p-4 border-b">
          {t('takePhoto')}
        </h2>
        {error ? (
          <div className="p-6 text-center text-red-600">{error}</div>
        ) : (
          <div className="relative p-2">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-auto max-h-[60vh] rounded-md bg-gray-900"
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}
        <div className="flex justify-between items-center p-4 border-t">
          <button
            onClick={handleClose}
            className="bg-gray-200 text-gray-800 font-semibold py-2 px-6 rounded-md shadow-sm hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleCapture}
            disabled={!stream || !!error}
            className="bg-primary text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-blue-800 disabled:bg-gray-400 flex items-center justify-center"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraCapture;
