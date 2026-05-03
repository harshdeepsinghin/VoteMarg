'use client';

import { Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ShareButton() {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'VoteMarg - Indian Election Guide',
          text: 'I just generated my personalised voting roadmap with VoteMarg! Check your state deadlines and register to vote here:',
          url: window.location.origin,
        });
      } catch (error) {
        console.error('Error sharing', error);
      }
    } else {
      // Fallback
      alert('Share to WhatsApp: ' + window.location.origin);
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleShare}
      className="btn btn-outline"
      style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}
    >
      <Share2 size={16} /> Share via WhatsApp
    </motion.button>
  );
}
