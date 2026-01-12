import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Video, VideoOff } from 'lucide-react';
import { motion } from 'framer-motion';

const ProctoringMonitor = ({ onWarning, onVideoRecorded, warnings }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [mediaStream, setMediaStream] = useState(null);
  const [faceDetected, setFaceDetected] = useState(true);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const warningCheckInterval = useRef(null);
  const lastWarningTime = useRef(0);

  useEffect(() => {
    startRecording();
    return () => {
      stopRecording();
    };
  }, []);

  const startRecording = async () => {
    try {
      // Request camera and microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true
      });

      setMediaStream(stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Start MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('video/webm') 
        ? 'video/webm' 
        : MediaRecorder.isTypeSupported('video/mp4') 
        ? 'video/mp4' 
        : '';

      if (mimeType) {
        const recorder = new MediaRecorder(stream, { mimeType });
        chunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          if (onVideoRecorded) {
            onVideoRecorded(blob);
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start(1000); // Record in 1-second chunks
        setIsRecording(true);
      }

      // Start monitoring for violations
      startMonitoring();
    } catch (error) {
      console.error('Error accessing camera:', error);
      if (onWarning) {
        onWarning('Camera access denied or unavailable');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
    }
    
    if (warningCheckInterval.current) {
      clearInterval(warningCheckInterval.current);
    }
    
    setIsRecording(false);
  };

  const startMonitoring = () => {
    // Monitor for violations periodically
    warningCheckInterval.current = setInterval(() => {
      // Basic face detection check (simplified - in production, use TensorFlow.js or similar)
      checkFaceDetection();
      
      // Check if camera is still active
      if (mediaStream) {
        const videoTrack = mediaStream.getVideoTracks()[0];
        if (!videoTrack || videoTrack.readyState !== 'live') {
          if (onWarning && Date.now() - lastWarningTime.current > 5000) {
            onWarning('Camera disconnected');
            lastWarningTime.current = Date.now();
          }
        }
      }
    }, 2000); // Check every 2 seconds
  };

  const checkFaceDetection = () => {
    // Simplified face detection - in production, use TensorFlow.js BlazeFace or similar
    // For now, we'll use a basic check
    if (videoRef.current && mediaStream) {
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack && videoTrack.readyState === 'live') {
        // Basic check: video is active
        // In production, implement actual face detection using ML models
        setFaceDetected(true);
      } else {
        setFaceDetected(false);
        if (onWarning && Date.now() - lastWarningTime.current > 5000) {
          onWarning('Face not detected');
          lastWarningTime.current = Date.now();
        }
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-4 right-4 z-50"
    >
      <div className="bg-white rounded-lg shadow-2xl p-4 border-2 border-red-200">
        <div className="flex items-center space-x-3 mb-3">
          <div className={`p-2 rounded-full ${isRecording ? 'bg-red-100' : 'bg-gray-100'}`}>
            {isRecording ? (
              <Video className="text-red-600" size={20} />
            ) : (
              <VideoOff className="text-gray-600" size={20} />
            )}
          </div>
          <div>
            <p className="font-semibold text-gray-800">Proctoring Active</p>
            <p className="text-xs text-gray-500">AI Monitoring Enabled</p>
          </div>
        </div>
        
        {/* Hidden video element for processing */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="hidden"
        />
        
        <div className="flex items-center space-x-2 text-xs">
          <div className={`w-2 h-2 rounded-full ${faceDetected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className={faceDetected ? 'text-green-700' : 'text-red-700'}>
            {faceDetected ? 'Face Detected' : 'No Face Detected'}
          </span>
        </div>
        
        {warnings > 0 && (
          <div className="mt-2 flex items-center space-x-2 text-xs text-yellow-700">
            <AlertTriangle size={14} />
            <span>{warnings} warning{warnings !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ProctoringMonitor;
