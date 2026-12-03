// src/components/Toast.jsx
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '../hooks/useToast';

export default function Toast() {
  const { toast } = useToast();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-[3px] bg-fg px-4 py-2.5 text-sm font-semibold text-bg"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
