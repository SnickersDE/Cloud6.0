import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import IntroScreen from './components/IntroScreen';
import Dashboard from './pages/Dashboard';
import Summaries from './pages/Summaries';
import Flashcards from './pages/Flashcards';
import Quizzes from './pages/Quizzes';

function App() {
  const [introFinished, setIntroFinished] = useState(() => {
    return sessionStorage.getItem('introFinished') === 'true';
  });

  const handleIntroComplete = () => {
    setIntroFinished(true);
    sessionStorage.setItem('introFinished', 'true');
  };

  return (
    <>
      <Toaster position="bottom-right" toastOptions={{ className: 'border-2 border-black rounded-none shadow-none font-bold' }} />
      {!introFinished && <IntroScreen onComplete={handleIntroComplete} />}
      
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="summaries" element={<Summaries />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="quizzes" element={<Quizzes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;