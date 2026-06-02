import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const orders = [
    { id: '#1042', status: 'جديد', color: 'text-blue-400 bg-blue-400/10' },
    { id: '#1041', status: 'قيد التجهيز', color: 'text-orange-400 bg-orange-400/10' },
    { id: '#1040', status: 'مكتمل', color: 'text-emerald-400 bg-emerald-400/10' },
    { id: '#1039', status: 'مكتمل', color: 'text-emerald-400 bg-emerald-400/10' },
  ];

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: '100%', filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex flex-col md:flex-row items-center justify-center gap-16 w-full max-w-6xl px-8">
        
        {/* Phone Mockup - Orders */}
        <motion.div 
          className="relative w-[30vh] h-[60vh] md:w-[25vw] md:h-[50vw] max-h-[80vh] bg-[#0F172A] rounded-[3rem] border-4 border-gray-800 shadow-2xl overflow-hidden shrink-0"
          initial={{ rotateY: -15, z: -100 }}
          animate={{ rotateY: 0, z: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <div className="absolute inset-0 bg-[#020617] p-5 flex flex-col pt-12">
            <motion.h3 
              className="text-xl font-bold text-white mb-6 font-display text-right"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              الطلبات الحديثة
            </motion.h3>

            <div className="space-y-3">
              {orders.map((order, i) => (
                <motion.div 
                  key={i}
                  className="bg-[#1E293B] rounded-xl p-4 flex justify-between items-center"
                  initial={{ opacity: 0, x: 50 }}
                  animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25, delay: i * 0.15 }}
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 bg-gray-800 rounded-lg" />
                    <div>
                      <p className="text-white font-bold">{order.id}</p>
                      <p className="text-gray-400 text-xs">منذ ساعتين</p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${order.color}`}>
                    {order.status}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Text Content */}
        <div className="text-right">
          <motion.h1 
            className="text-[4.5vw] font-black text-white font-display leading-tight"
            initial={{ opacity: 0, rotateX: 45 }}
            animate={phase >= 2 ? { opacity: 1, rotateX: 0 } : { opacity: 0, rotateX: 45 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            تتبع الطلبات <br/>
            <span className="text-[#F97316]">بسهولة فائقة</span>
          </motion.h1>
          <motion.p 
            className="text-[1.3vw] text-gray-400 mt-6 max-w-lg font-body leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            عرض تفصيلي لجميع الطلبات، مع إمكانية الفلترة والبحث المتقدم. ابق على اطلاع دائم بحالة كل طلب لضمان رضا عملائك.
          </motion.p>
        </div>

      </div>
    </motion.div>
  );
}