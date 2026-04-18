import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface SplashProps {
  onComplete: () => void;
}

const STEPS = [
  "Mounting CPU/GPU memory space...",
  "Loading Vision Transformer (ViT-B/16)...",
  "Loading MobileNetV3 (CNN)...",
  "Initializing Jaffe-McGradory Physical Model...",
  "Loading Deep Learning Enhancement Network...",
  "Warming up CUDA cores...",
  "System Ready."
];

export const Splash: React.FC<SplashProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 800);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [onComplete]);

  useEffect(() => {
    setCurrentStep(Math.min(Math.floor((progress / 100) * STEPS.length), STEPS.length - 1));
  }, [progress]);

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-extrabold text-[#00F2FF] tracking-tighter mb-2 glow-cyan">
          OCEAN EYE SYSTEM
        </h1>
        <p className="text-[#888] font-mono text-xs mb-12">KERNEL BOOT SEQUENCE INITIATED</p>
        
        <div className="w-[400px] h-1 bg-[#222] rounded-full overflow-hidden mb-4">
          <motion.div 
            className="h-full bg-[#00D1B2]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>

        <div className="h-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p 
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-white font-mono text-sm"
            >
              {STEPS[currentStep]}
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
