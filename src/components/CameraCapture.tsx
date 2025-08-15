import React, { useState, useEffect } from 'react';
import { Camera, Square, RotateCcw, Users, Loader, AlertCircle } from 'lucide-react';
import { useCamera } from '../hooks/useCamera';
import { DetectionResult } from '../types';

interface CameraCaptureProps {
  onPhotoCapture: (photoData: string) => Promise<DetectionResult[]>;
  isProcessing: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onPhotoCapture,
  isProcessing
}) => {
  const { 
    videoRef, 
    canvasRef, 
    isStreaming, 
    error, 
    startCamera, 
    stopCamera, 
    capturePhoto 
  } = useCamera();

  const [detectionResults, setDetectionResults] = useState<DetectionResult[]>([]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleCapture = async () => {
    const photoData = capturePhoto();
    if (photoData) {
      console.log('Photo captured, starting AI detection...');
      const results = await onPhotoCapture(photoData);
      console.log('AI detection completed, results:', results);
      setDetectionResults(results);
    }
  };

  const handleRetake = () => {
    setDetectionResults([]);
    startCamera();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">AI Camera Detection</h2>
        <div className="flex gap-3">
          {!isStreaming && detectionResults.length === 0 && (
            <button
              onClick={startCamera}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Camera size={20} />
              Start Camera
            </button>
          )}
          {isStreaming && (
            <button
              onClick={stopCamera}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Stop Camera
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-red-600" />
          <div className="text-red-700">
            <p className="font-medium">{error}</p>
            {error.includes('denied') && (
              <p className="text-sm mt-1">
                To fix this: Click the camera icon in your browser's address bar and select "Allow", 
                or go to browser settings and enable camera access for this site.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="relative">
          {isStreaming && (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-[400px] object-cover bg-gray-900"
            />
          )}
          
          {detectionResults.length > 0 && (
            <div className="w-full h-[400px] bg-gray-100 flex items-center justify-center relative overflow-hidden">
              <canvas ref={canvasRef} className="max-w-full max-h-full" />
              {/* Detection overlays would go here in production */}
              <div className="absolute top-4 right-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                {detectionResults.length} Students Detected
              </div>
            </div>
          )}

          {!isStreaming && detectionResults.length === 0 && (
            <div className="w-full h-[400px] bg-gray-100 flex flex-col items-center justify-center">
              <Camera size={64} className="text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg mb-2">Camera Not Active</p>
              <p className="text-gray-400 text-sm">Click "Start Camera" to begin attendance detection</p>
              <button
                onClick={startCamera}
                className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Camera size={20} />
                Start Camera Now
              </button>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="p-4 bg-gray-50 flex items-center justify-between">
          {isStreaming && detectionResults.length === 0 && (
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-gray-700 font-medium">Live Camera Feed</span>
            </div>
          )}
          
          {detectionResults.length > 0 && (
            <div className="flex items-center gap-3">
              <Users size={20} className="text-green-600" />
              <span className="text-gray-700 font-medium">
                Detected {detectionResults.length} students with average confidence: {
                  Math.round(detectionResults.reduce((acc, r) => acc + r.confidence, 0) / detectionResults.length * 100)
                }%
              </span>
            </div>
          )}

          <div className="flex gap-2">
            {isStreaming && (
              <button
                onClick={handleCapture}
                disabled={isProcessing}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Square size={20} />
                    Capture & Detect
                  </>
                )}
              </button>
            )}
            
            {detectionResults.length > 0 && (
              <button
                onClick={handleRetake}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <RotateCcw size={20} />
                Retake Photo
              </button>
            )}
          </div>
        </div>
      </div>

      {detectionResults.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Detection Results</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {detectionResults.map((result, index) => (
              <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="font-medium text-green-800">Student ID: {result.studentId}</div>
                <div className="text-sm text-green-600">
                  Confidence: {Math.round(result.confidence * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};