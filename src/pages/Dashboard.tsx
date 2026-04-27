import { ArrowRight, BookOpen, Layers, BrainCircuit } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const sections = [
    {
      title: 'Zusammenfassungen',
      desc: 'Module verwalten, Texte bearbeiten und PDFs lesen.',
      path: '/summaries',
      icon: <BookOpen size={32} />,
    },
    {
      title: 'Karteikarten',
      desc: 'Lernen mit System. Deinen Fortschritt tracken.',
      path: '/flashcards',
      icon: <Layers size={32} />,
    },
    {
      title: 'Quizze',
      desc: 'Teste dein Wissen interaktiv.',
      path: '/quizzes',
      icon: <BrainCircuit size={32} />,
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } }
  };

  return (
    <div className="space-y-16">
      <header className="space-y-4">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-5xl md:text-7xl font-bold tracking-tighter"
        >
          Willkommen zurück.
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-xl text-gray-500 max-w-2xl leading-relaxed"
        >
          Wähle einen Bereich aus, um mit dem Lernen zu beginnen. Alles ist bereit für dich.
        </motion.p>
      </header>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {sections.map((sec) => (
          <motion.div key={sec.title} variants={item}>
            <Link
              to={sec.path}
              className="group block p-8 border-2 border-black hover:bg-black hover:text-white transition-all duration-300 h-full"
            >
              <div className="mb-6">{sec.icon}</div>
              <h2 className="text-2xl font-bold mb-3">{sec.title}</h2>
              <p className="text-gray-500 group-hover:text-gray-300 transition-colors mb-8">
                {sec.desc}
              </p>
              <div className="flex items-center gap-2 font-medium">
                Öffnen <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}