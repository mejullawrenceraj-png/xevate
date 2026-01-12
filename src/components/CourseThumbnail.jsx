import React from 'react';

const CourseThumbnail = ({ title, skill, className = '' }) => {
  // Generate a gradient based on the skill/title
  const getGradient = (text) => {
    const hash = text.split('').reduce((acc, char) => {
      return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);
    
    // Use Xebia purple as base and generate variations
    const hue = (Math.abs(hash) % 60) + 270; // Purple range (270-330)
    const saturation = 60 + (Math.abs(hash) % 20);
    const lightness = 40 + (Math.abs(hash) % 15);
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  };

  const gradientColor = getGradient(skill || title);
  
  // Get initials from title
  const getInitials = (text) => {
    const words = text.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return text.substring(0, 2).toUpperCase();
  };

  const initials = getInitials(title);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, ${gradientColor}, #7C2D8B)`,
      }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-4xl font-bold mb-2 drop-shadow-lg">
            {initials}
          </div>
          {skill && (
            <div className="text-white text-sm font-medium opacity-90 drop-shadow">
              {skill}
            </div>
          )}
        </div>
      </div>
      {/* Decorative circles */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>
    </div>
  );
};

export default CourseThumbnail;
