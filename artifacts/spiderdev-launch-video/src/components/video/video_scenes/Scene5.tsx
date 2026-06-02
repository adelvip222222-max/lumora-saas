import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10"
      initial={{ opacity: 0, filter: 'blur(20px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 1, ease: "easeOut" }}
    >
      <div className="text-center px-8 relative z-20">
        
        {/* Logo/Icon Reveal */}
        <motion.div 
          className="w-28 h-28 mx-auto mb-8 relative"
          initial={{ scale: 0, rotate: -180 }}
          animate={phase >= 1 ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -180 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#10B981] to-[#047857] rounded-3xl shadow-[0_0_40px_rgba(16,185,129,0.4)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white text-5xl font-bold font-display">S</span>
          </div>
        </motion.div>

        {/* Tagline */}
        <motion.h1 
          className="text-[6vw] font-black text-white font-display leading-none tracking-tight mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          SPIDER<span className="text-[#10B981]">dev</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p 
          className="text-[2vw] text-gray-300 font-body mb-12 max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 1 }}
        >
          مستقبل التجارة الإلكترونية يبدأ من هنا.
        </motion.p>

      </div>
    </motion.div>
  );
}