import { useState } from 'react';
import { Plus, ChevronRight, ChevronLeft, Save, Trash2, ArrowLeft, Play, Layers } from 'lucide-react';

type Card = { id: number; front: string; back: string };
type Deck = { id: number; name: string; author: string; cards: Card[] };

export default function Flashcards() {
  // --- STATE ---
  const [decks, setDecks] = useState<Deck[]>([
    {
      id: 1,
      name: 'Biologie Grundlagen',
      author: 'Flo',
      cards: [
        { id: 1, front: 'Was ist das Mitochondrium?', back: 'Das Kraftwerk der Zelle.' },
        { id: 2, front: 'Was ist die DNA?', back: 'Der Träger der Erbinformation.' }
      ]
    },
    {
      id: 2,
      name: 'Literatur',
      author: 'Anna',
      cards: [
        { id: 1, front: 'Wer schrieb Faust?', back: 'Johann Wolfgang von Goethe.' }
      ]
    }
  ]);

  const [view, setView] = useState<'list' | 'deck' | 'study'>('list');
  const [selectedDeckId, setSelectedDeckId] = useState<number | null>(null);

  // Deck List State
  const [isCreatingDeck, setIsCreatingDeck] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckAuthor, setNewDeckAuthor] = useState('');

  // Deck Detail State
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  // Study View State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const activeDeck = decks.find(d => d.id === selectedDeckId);

  // --- HANDLERS ---
  const handleCreateDeck = () => {
    if (newDeckName.trim() && newDeckAuthor.trim()) {
      setDecks([...decks, { id: Date.now(), name: newDeckName, author: newDeckAuthor, cards: [] }]);
      setNewDeckName('');
      setNewDeckAuthor('');
      setIsCreatingDeck(false);
    }
  };

  const handleDeleteDeck = (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Verhindert, dass das Deck beim Löschen geöffnet wird
    setDecks(decks.filter(d => d.id !== id));
  };

  const handleCreateCard = () => {
    if (newFront.trim() && newBack.trim() && activeDeck) {
      const updatedDeck = {
        ...activeDeck,
        cards: [...activeDeck.cards, { id: Date.now(), front: newFront, back: newBack }]
      };
      setDecks(decks.map(d => d.id === activeDeck.id ? updatedDeck : d));
      setNewFront('');
      setNewBack('');
      setIsCreatingCard(false);
    }
  };

  const handleDeleteCard = (cardId: number) => {
    if (activeDeck) {
      const updatedDeck = {
        ...activeDeck,
        cards: activeDeck.cards.filter(c => c.id !== cardId)
      };
      setDecks(decks.map(d => d.id === activeDeck.id ? updatedDeck : d));
    }
  };

  const startStudy = () => {
    if (activeDeck && activeDeck.cards.length > 0) {
      setCurrentIndex(0);
      setIsFlipped(false);
      setView('study');
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (activeDeck && currentIndex < activeDeck.cards.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  // --- VIEWS ---

  if (view === 'list') {
    return (
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-4xl font-bold tracking-tighter mb-2">Deine Kartendecks</h2>
            <p className="text-gray-500">{decks.length} Decks verfügbar</p>
          </div>
          <button 
            onClick={() => setIsCreatingDeck(!isCreatingDeck)}
            className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors"
          >
            {isCreatingDeck ? 'Abbrechen' : <><Plus size={20} /> Neues Deck</>}
          </button>
        </div>

        {isCreatingDeck && (
          <div className="border-2 border-black p-8 space-y-6">
            <h3 className="text-2xl font-bold">Neues Deck erstellen</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2">Deckname</label>
                <input 
                  type="text"
                  value={newDeckName}
                  onChange={(e) => setNewDeckName(e.target.value)}
                  className="w-full border-2 border-black p-4 focus:outline-none"
                  placeholder="z.B. Anatomie 101"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">Autor</label>
                <input 
                  type="text"
                  value={newDeckAuthor}
                  onChange={(e) => setNewDeckAuthor(e.target.value)}
                  className="w-full border-2 border-black p-4 focus:outline-none"
                  placeholder="Dein Name"
                />
              </div>
            </div>
            <button 
              onClick={handleCreateDeck}
              className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors"
            >
              <Save size={20} /> Speichern
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map(deck => (
            <div 
              key={deck.id}
              onClick={() => { setSelectedDeckId(deck.id); setView('deck'); }}
              className="group relative border-2 border-black p-8 cursor-pointer hover:bg-black hover:text-white transition-colors flex flex-col justify-between min-h-[200px]"
            >
              <button 
                onClick={(e) => handleDeleteDeck(deck.id, e)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={20} />
              </button>
              <div>
                <Layers size={32} className="mb-4" />
                <h3 className="text-2xl font-bold mb-2">{deck.name}</h3>
                <p className="text-sm font-medium text-gray-500 group-hover:text-gray-400">Autor: {deck.author}</p>
              </div>
              <div className="mt-8 font-bold flex items-center justify-between">
                <span>{deck.cards.length} Karten</span>
                <ChevronRight size={20} className="opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all" />
              </div>
            </div>
          ))}
          {decks.length === 0 && (
             <div className="col-span-full py-12 border-2 border-black border-dashed text-center text-gray-500">
               Keine Decks vorhanden. Erstelle eins!
             </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'deck' && activeDeck) {
    return (
      <div className="max-w-4xl mx-auto space-y-12">
        <button 
          onClick={() => setView('list')}
          className="flex items-center gap-2 font-bold hover:opacity-70 transition-opacity"
        >
          <ArrowLeft size={20} /> Zurück zu Decks
        </button>

        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b-2 border-black pb-8">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-2">{activeDeck.name}</h2>
            <p className="text-gray-500 text-lg">Autor: {activeDeck.author} • {activeDeck.cards.length} Karten</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setIsCreatingCard(!isCreatingCard)}
              className="flex items-center gap-2 px-6 py-3 border-2 border-black font-bold hover:bg-gray-100 transition-colors"
            >
              {isCreatingCard ? 'Abbrechen' : <><Plus size={20} /> Karte</>}
            </button>
            <button 
              onClick={startStudy}
              disabled={activeDeck.cards.length === 0}
              className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play size={20} /> Lernen
            </button>
          </div>
        </div>

        {isCreatingCard && (
          <div className="border-2 border-black p-8 space-y-6 bg-gray-50">
            <h3 className="text-2xl font-bold">Neue Karte hinzufügen</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2">Vorderseite (Frage)</label>
                <textarea 
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  className="w-full border-2 border-black p-4 focus:outline-none min-h-[100px] bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">Rückseite (Antwort)</label>
                <textarea 
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  className="w-full border-2 border-black p-4 focus:outline-none min-h-[100px] bg-white"
                />
              </div>
            </div>
            <button 
              onClick={handleCreateCard}
              className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors"
            >
              <Save size={20} /> Speichern
            </button>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-2xl font-bold mb-6">Alle Karten</h3>
          {activeDeck.cards.length > 0 ? (
            activeDeck.cards.map((card, idx) => (
              <div key={card.id} className="group border-2 border-black p-6 flex flex-col md:flex-row gap-6 relative bg-white hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <span className="text-sm font-bold text-gray-400 mb-2 block">Vorderseite</span>
                  <p className="font-medium text-lg">{card.front}</p>
                </div>
                <div className="hidden md:block w-0.5 bg-gray-200"></div>
                <div className="flex-1">
                  <span className="text-sm font-bold text-gray-400 mb-2 block">Rückseite</span>
                  <p className="text-lg">{card.back}</p>
                </div>
                <button 
                  onClick={() => handleDeleteCard(card.id)}
                  className="absolute top-6 right-6 p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity bg-white border-2 border-transparent hover:border-red-500"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          ) : (
            <div className="p-12 border-2 border-black border-dashed text-center text-gray-500 font-medium">
              Dieses Deck ist noch leer. Füge oben neue Karten hinzu!
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'study' && activeDeck) {
    const progress = activeDeck.cards.length > 0 ? ((currentIndex + 1) / activeDeck.cards.length) * 100 : 0;

    return (
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="flex justify-between items-center">
          <button 
            onClick={() => setView('deck')}
            className="flex items-center gap-2 font-bold hover:opacity-70 transition-opacity"
          >
            <ArrowLeft size={20} /> Deck verlassen
          </button>
          <div className="text-xl font-bold tracking-tighter">{activeDeck.name}</div>
        </div>

        <div className="space-y-8">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold">
              <span>Fortschritt</span>
              <span>{currentIndex + 1} / {activeDeck.cards.length}</span>
            </div>
            <div className="w-full h-2 bg-gray-200">
              <div 
                className="h-full bg-black transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Card Container */}
          <div className="relative h-96 perspective-1000">
            <div 
              onClick={() => setIsFlipped(!isFlipped)}
              className={`w-full h-full cursor-pointer transition-all duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden border-2 border-black p-8 flex items-center justify-center text-center text-3xl font-bold bg-white">
                {activeDeck.cards[currentIndex].front}
              </div>
              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 border-2 border-black p-8 flex items-center justify-center text-center text-2xl bg-black text-white">
                {activeDeck.cards[currentIndex].back}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-8">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-4 border-2 border-black hover:bg-black hover:text-white disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-black transition-colors"
            >
              <ChevronLeft size={32} />
            </button>
            <button 
              onClick={handleNext}
              disabled={currentIndex === activeDeck.cards.length - 1}
              className="p-4 border-2 border-black hover:bg-black hover:text-white disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-black transition-colors"
            >
              <ChevronRight size={32} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}