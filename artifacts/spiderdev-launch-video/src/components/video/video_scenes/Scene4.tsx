import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2500),
      setTimeout(() => setPhase(4), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex flex-col md:flex-row-reverse items-center justify-center gap-16 w-full max-w-6xl px-8">
        
        {/* Phone Mockup - Order Detail */}
        <motion.div 
          className="relative w-[30vh] h-[60vh] md:w-[25vw] md:h-[50vw] max-h-[80vh] bg-[#0F172A] rounded-[3rem] border-4 border-gray-800 shadow-2xl overflow-hidden shrink-0"
          initial={{ rotateX: 20, z: -100 }}
          animate={{ rotateX: 0, z: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <div className="absolute inset-0 bg-[#020617] p-5 flex flex-col pt-12 overflow-hidden">
            {/* Header */}
            <motion.div 
              className="flex justify-between items-center mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-right flex-1">
                <p className="text-gray-400 text-xs">تفاصيل الطلب</p>
                <p className="text-white font-bold font-display text-lg">#1042</p>
              </div>
            </motion.div>

            {/* Customer Info */}
            <motion.div 
              className="bg-[#1E293B] p-4 rounded-xl mb-4"
              initial={{ opacity: 0, x: -50 }}
              animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full" />
                <div className="text-right flex-1">
                  <p className="text-white font-bold text-sm">أحمد محمد</p>
                  <p className="text-gray-400 text-xs">050XXXXXXX</p>
                </div>
              </div>
            </motion.div>

            {/* Status Update Flow */}
            <div className="mt-auto space-y-4">
              <motion.div 
                className="text-right"
                initial={{ opacity: 0, y: 20 }}
                animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              >
                <p className="text-white font-bold mb-2">تحديث الحالة</p>
              </motion.div>

              <div className="flex flex-col gap-2 relative">
                {/* Current Status */}
                <motion.div 
                  className="bg-[#10B981]/20 border border-[#10B981] p-3 rounded-xl flex justify-between items-center z-20 relative"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={phase >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <span className="text-[#10B981] font-bold text-sm">قيد التجهيز</span>
                  <div className="w-4 h-4 rounded-full border-2 border-[#10B981]" />
                </motion.div>

                {/* Status Dropdown / Next Status Reveal */}
                {phase >= 3 && (
                  <motion.div 
                    className="absolute top-0 left-0 right-0 bg-[#1E293B] rounded-xl p-2 z-10 pt-14 border border-gray-700 shadow-2xl"
                    initial={{ height: 40, opacity: 0 }}
                    animate={{ height: 110, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <motion.div 
                      className="bg-gray-800 p-3 rounded-lg flex justify-between items-center mt-1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <span className="text-[#F97316] font-bold text-sm">تم الشحن</span>
                      <div className="w-4 h-4 rounded-full border-2 border-[#F97316] flex items-center justify-center">
                        {phase >= 4 && <motion.div className="w-2 h-2 bg-[#F97316] rounded-full" initial={{ scale: 0 }} animate={{ scale: 1 }} />}
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </div>
              
              {/* Confirm Button */}
              {phase >= 4 && (
                <motion.div 
                  className="w-full h-12 bg-[#F97316] rounded-xl flex items-center justify-center mt-12 relative z-30 shadow-[0_0_20px_rgba(249,115,22,0.3)]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <span className="text-white font-bold">تحديث</span>
                </motion.div>
              )}
            </div>

          </div>
        </motion.div>

        {/* Text Content */}
        <div className="text-right">
          <motion.h1 
            className="text-[4.5vw] font-black text-white font-display leading-tight"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={phase >= 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            إدارة فورية <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#10B981] to-white">بضغطة زر</span>
          </motion.h1>
          <motion.p 
            className="text-[1.3vw] text-gray-400 mt-6 max-w-lg font-body leading-relaxed"
            initial={{ opacity: 0, x: -30 }}
            animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            transition={{ duration: 0.6 }}
          >
            تحديث حالات الطلبات، التواصل مع العملاء، وإدارة الشحن. كل ما تحتاجه في شاشة واحدة مبسطة وسريعة الاستجابة.
          </motion.p>
        </div>

      </div>
    </motion.div>
  );
}