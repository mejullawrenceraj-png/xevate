import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Youtube, Play, CheckCircle } from 'lucide-react';
import { sectionAPI } from '../services/api';
import { useUser } from '../context/UserContext';

const SectionVideoPlayer = ({ section, onVideoWatched }) => {
  const { user } = useUser();
  const [videoWatched, setVideoWatched] = useState(false);
  const [videoId, setVideoId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (section) {
      // Handle both snake_case and camelCase from API
      const progress = section.progress || {};
      setVideoWatched(progress.video_watched || progress.videoWatched || false);
      // Extract YouTube video ID if youtube_video_id exists
      if (section.youtube_video_id) {
        setVideoId(extractVideoId(section.youtube_video_id));
      } else if (section.youtube_keywords) {
        // If only keywords are provided, we'd need to search YouTube API
        // For now, we'll show a placeholder
        setVideoId(null);
      }
    }
  }, [section]);

  const extractVideoId = (url) => {
    if (!url) return null;
    // Handle different YouTube URL formats
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : url; // If no match, assume it's already an ID
  };

  const handleVideoEnd = async () => {
    if (!user || videoWatched) return;
    
    try {
      setLoading(true);
      await sectionAPI.markVideoWatched(section.id);
      setVideoWatched(true);
      if (onVideoWatched) {
        onVideoWatched();
      }
    } catch (error) {
      console.error('Error marking video as watched:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!videoId) {
    return (
      <div className="space-y-4">
        <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
          <div className="text-center text-white">
            <Youtube size={64} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Video Coming Soon</p>
            <p className="text-sm opacity-75">
              {section.youtube_keywords || 'Video content will be available soon'}
            </p>
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> YouTube video integration requires a video ID or URL. 
            For now, you can use the YouTube video embed URL or video ID in the youtube_video_id field.
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <motion.div 
        className="relative aspect-video bg-black rounded-lg overflow-hidden shadow-2xl"
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1`}
          title={section.title}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onEnded={handleVideoEnd}
        />
        {videoWatched && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full flex items-center space-x-2 shadow-lg"
          >
            <CheckCircle size={16} />
            <span className="text-sm font-medium">Watched</span>
          </motion.div>
        )}
      </motion.div>
      
      {videoWatched && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 shadow-sm"
        >
          <p className="text-sm text-green-800 flex items-center space-x-2">
            <CheckCircle size={16} className="text-green-600" />
            <span>Video marked as watched. You can now proceed to the Theory section and Quiz.</span>
          </p>
        </motion.div>
      )}
      
      {!videoWatched && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 shadow-sm"
        >
          <p className="text-sm text-blue-800">
            Watch the video to continue. After watching, proceed to the Theory and Quiz sections.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SectionVideoPlayer;
