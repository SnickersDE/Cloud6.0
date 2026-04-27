import { useState } from 'react';
import { Plus, CheckCircle, Circle, Save, ChevronRight } from 'lucide-react';

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState([
    {
      id: 1,
      question: 'Welches ist das größte Organ des menschlichen Körpers?',
      options: ['Herz', 'Leber', 'Haut', 'Gehirn'],
      correctAnswer: 2,
    },
    {
      id: 2,
      question: 'In welchem Jahr fiel die Berliner Mauer?',
      options: ['1988', '1989', '1990', '1991'],
      correctAnswer: 1,
    }
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '', '', '']);
  const [newCorrectAnswer, setNewCorrectAnswer] = useState(0);

  const currentQuiz = quizzes[currentIndex];

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (index === currentQuiz.correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < quizzes.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  const handleAddQuiz = () => {
    if (newQuestion.trim() && newOptions.every(opt => opt.trim() !== '')) {
      setQuizzes([...quizzes, {
        id: Date.now(),
        question: newQuestion,
        options: newOptions,
        correctAnswer: newCorrectAnswer
      }]);
      setIsCreating(false);
      setNewQuestion('');
      setNewOptions(['', '', '', '']);
      setNewCorrectAnswer(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold tracking-tighter mb-2">Quiz-Modus</h2>
          <p className="text-gray-500">{quizzes.length} Fragen verfügbar</p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors"
        >
          {isCreating ? 'Abbrechen' : <><Plus size={20} /> Neues Quiz</>}
        </button>
      </div>

      {isCreating ? (
        <div className="border-2 border-black p-8 space-y-6">
          <h3 className="text-2xl font-bold">Neue Quiz-Frage erstellen</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">Frage</label>
              <input 
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full border-2 border-black p-4 focus:outline-none"
                placeholder="Deine Frage hier..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-4">Antwortmöglichkeiten</label>
              <div className="space-y-4">
                {newOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <button 
                      onClick={() => setNewCorrectAnswer(idx)}
                      className={`p-2 border-2 rounded-full transition-colors ${newCorrectAnswer === idx ? 'border-black bg-black text-white' : 'border-gray-300 hover:border-black'}`}
                    >
                      {newCorrectAnswer === idx ? <CheckCircle size={24} /> : <Circle size={24} />}
                    </button>
                    <input 
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...newOptions];
                        newOpts[idx] = e.target.value;
                        setNewOptions(newOpts);
                      }}
                      className="flex-1 border-2 border-black p-3 focus:outline-none"
                      placeholder={`Option ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button 
            onClick={handleAddQuiz}
            className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors mt-8"
          >
            <Save size={20} /> Speichern
          </button>
        </div>
      ) : isFinished ? (
        <div className="border-2 border-black p-12 text-center space-y-8">
          <h3 className="text-4xl font-bold">Quiz beendet!</h3>
          <p className="text-2xl">Dein Ergebnis: <span className="font-bold">{score}</span> von <span className="font-bold">{quizzes.length}</span></p>
          <button 
            onClick={handleRestart}
            className="px-8 py-4 bg-black text-white font-bold text-lg hover:bg-gray-800 transition-colors inline-block"
          >
            Neu starten
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Progress */}
          <div className="text-sm font-bold text-gray-500">
            Frage {currentIndex + 1} von {quizzes.length}
          </div>

          {/* Question Box */}
          <div className="border-2 border-black p-8 min-h-[200px] flex items-center justify-center text-center">
            <h3 className="text-3xl font-bold">{currentQuiz?.question}</h3>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuiz?.options.map((opt, idx) => {
              let btnClass = "p-6 border-2 border-black text-left text-lg font-medium transition-colors hover:bg-gray-100 flex items-center justify-between";
              if (isAnswered) {
                if (idx === currentQuiz.correctAnswer) {
                  btnClass = "p-6 border-2 border-black bg-black text-white text-left text-lg font-medium flex items-center justify-between";
                } else if (idx === selectedOption) {
                  btnClass = "p-6 border-2 border-red-500 bg-red-50 text-red-700 text-left text-lg font-medium flex items-center justify-between";
                } else {
                  btnClass = "p-6 border-2 border-gray-200 text-gray-400 text-left text-lg font-medium flex items-center justify-between cursor-not-allowed";
                }
              }

              return (
                <button 
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswered}
                  className={btnClass}
                >
                  {opt}
                  {isAnswered && idx === currentQuiz.correctAnswer && <CheckCircle size={24} />}
                </button>
              );
            })}
          </div>

          {/* Next Button */}
          {isAnswered && (
            <div className="flex justify-end pt-8">
              <button 
                onClick={handleNext}
                className="flex items-center gap-2 px-8 py-4 bg-black text-white font-bold text-lg hover:bg-gray-800 transition-colors"
              >
                {currentIndex < quizzes.length - 1 ? 'Nächste Frage' : 'Ergebnis anzeigen'}
                <ChevronRight size={24} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}