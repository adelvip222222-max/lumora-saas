import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1500),
      setTimeout(() => setPhase(4), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, x: '-100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, y: '-100%', filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex flex-col md:flex-row-reverse items-center justify-center gap-16 w-full max-w-6xl px-8">
        
        {/* Phone Mockup - Dashboard */}
        <motion.div 
          className="relative w-[30vh] h-[60vh] md:w-[25vw] md:h-[50vw] max-h-[80vh] bg-[#0F172A] rounded-[3rem] border-4 border-gray-800 shadow-2xl overflow-hidden shrink-0"
          initial={{ scale: 0.9, rotateZ: -5 }}
          animate={{ scale: 1, rotateZ: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <div className="absolute inset-0 bg-[#020617] p-5 flex flex-col pt-12 overflow-hidden">
            {/* Header */}
            <motion.div 
              className="flex justify-between items-center mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="w-10 h-10 rounded-full bg-gray-800" />
              <div className="text-right">
                <p className="text-gray-400 text-xs">أهلاً بك</p>
                <p className="text-white font-bold font-display">متجر الأناقة</p>
              </div>
            </motion.div>

            {/* Stats Card */}
            <motion.div 
              className="bg-gradient-to-br from-[#10B981] to-[#047857] p-5 rounded-2xl mb-6 shadow-lg shadow-[#10B981]/20 relative overflow-hidden"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={phase >= 1 ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <motion.div 
                className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              />
              <p className="text-emerald-100 text-sm mb-1 relative z-10">إجمالي المبيعات</p>
              <h3 className="text-3xl font-black text-white font-display relative z-10">24,500<span className="text-lg">ر.س</span></h3>
              <div className="flex items-center gap-1 mt-2 relative z-10">
                <div className="bg-white/20 px-2 py-0.5 rounded text-xs text-white">
                  +15%
                </div>
              </div>
            </motion.div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3 mb-6">
               {[1, 2, 3, 4].map((i) => (
                <motion.div 
                  key={i}
                  className="bg-[#1E293B] rounded-xl p-3 flex flex-col items-center justify-center aspect-square"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={phase >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20, delay: i * 0.1 }}
                >
                  <div className={`w-10 h-10 rounded-full mb-2 ${i === 1 ? 'bg-[#F97316]/20' : 'bg-gray-800'}`} />
                  <div className="h-2 w-16 bg-gray-700 rounded" />
                </motion.div>
               ))}
            </div>

          </div>
        </motion.div>

        {/* Text Content */}
        <div className="text-right">
          <motion.h1 
            className="text-[4.5vw] font-black text-white font-display leading-tight"
            initial={{ opacity: 0, y: 40 }}
            animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            لوحة تحكم <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#10B981] to-[#F97316]">شاملة ودقيقة</span>
          </motion.h1>
          <motion.p 
            className="text-[1.3vw] text-gray-400 mt-6 max-w-lg font-body leading-relaxed"
            initial={{ opacity: 0, x: -30 }}
            animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            transition={{ duration: 0.6 }}
          >
            تابع أداء متجرك لحظة بلحظة. إحصائيات مفصلة، تقارير دقيقة، ورؤى تساعدك على اتخاذ القرارات الصحيحة لنمو أعمالك.
          </motion.p>
        </div>

      </div>
    </motion.div>
  );
}