import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2500),
      setTimeout(() => setPhase(4), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex flex-col md:flex-row items-center justify-center gap-12 w-full max-w-6xl px-8">
        
        {/* Phone Mockup */}
        <motion.div 
          className="relative w-[30vh] h-[60vh] md:w-[25vw] md:h-[50vw] max-h-[80vh] bg-[#0F172A] rounded-[3rem] border-4 border-gray-800 shadow-2xl overflow-hidden shrink-0"
          initial={{ y: 100, opacity: 0, rotateY: 20 }}
          animate={{ y: 0, opacity: 1, rotateY: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.2 }}
        >
          {/* Phone Screen Content */}
          <div className="absolute inset-0 bg-[#020617] p-6 flex flex-col pt-16">
            <motion.div 
              className="text-center mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-16 h-16 bg-[#10B981] rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-2xl font-bold font-display">S</span>
              </div>
              <h2 className="text-2xl font-bold text-white font-display">SPIDERdev</h2>
              <p className="text-gray-400 text-sm mt-1">مرحباً بك مجدداً</p>
            </motion.div>

            <div className="space-y-4">
              <motion.div 
                className="h-12 bg-[#1E293B] rounded-xl w-full"
                initial={{ opacity: 0, x: -20 }}
                animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              />
              <motion.div 
                className="h-12 bg-[#1E293B] rounded-xl w-full"
                initial={{ opacity: 0, x: -20 }}
                animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25, delay: 0.1 }}
              />
              <motion.div 
                className="h-12 bg-[#10B981] rounded-xl w-full mt-6 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={phase >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              />
            </div>
          </div>
        </motion.div>

        {/* Text Content */}
        <div className="text-right">
          <motion.h1 
            className="text-[5vw] font-black text-white font-display leading-tight"
            initial={{ opacity: 0, x: 50 }}
            animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            إدارة متجرك<br/>
            <span className="text-[#10B981]">من هاتفك</span>
          </motion.h1>
          <motion.p 
            className="text-[1.5vw] text-gray-400 mt-6 max-w-xl font-body"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
          >
            المنصة الأقوى للتجارة الإلكترونية، الآن بين يديك. تابع مبيعاتك، أدر طلباتك، وتواصل مع عملائك بسهولة تامة.
          </motion.p>
        </div>

      </div>
    </motion.div>
  );
}