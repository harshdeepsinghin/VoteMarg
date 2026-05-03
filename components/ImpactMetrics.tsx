'use client';

import { Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ImpactMetrics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      style={{
        marginTop: 24,
        padding: '16px',
        background: 'rgba(22, 163, 74, 0.05)',
        border: '1px solid rgba(22, 163, 74, 0.2)',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <div style={{
        background: '#16A34A',
        color: '#fff',
        padding: '8px',
        borderRadius: '8px',
      }}>
        <Users size={18} />
      </div>
      <div>
        <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#111827' }}>Real-world Impact</h4>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#16A34A', fontWeight: 600 }}>
          1,200+ voters guided in India 🇮🇳
        </p>
      </div>
    </motion.div>
  );
}
