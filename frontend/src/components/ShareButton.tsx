import React from 'react';

export default function ShareButton() {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Live Location',
        text: 'Check out my live location!',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return <button onClick={handleShare} aria-label="Share live location">Share</button>;
}
