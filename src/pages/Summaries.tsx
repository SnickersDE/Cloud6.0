import { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, Save, FileText, ChevronDown, 
  RefreshCw, Layers, Search, ArrowDownAZ, ArrowUpZA, Clock,
  FolderOpen, Settings, X
} from 'lucide-react';
import { toast } from 'sonner';
import Editor from '../components/Editor';

type Document = {
  id: number;
  title: string;
  date: string;
  timestamp: number;
  content: string;
  type: 'pdf' | 'text';
  pdfUrl?: string;
};

type Module = {
  id: number;
  name: string;
  documents: Document[];
};

export default function Summaries() {
  // 1. Initial State with Mock Data
  const [modules, setModules] = useState<Module[]>([
    {
      id: 1,
      name: 'Biologie 101',
      documents: [
        { id: 1, title: 'Zellaufbau (Text)', date: '19.04.2026', timestamp: 1776620000, type: 'text', content: '<h1>Die Zelle</h1><p>Das Mitochondrium ist das <strong>Kraftwerk</strong> der Zelle.</p>' },
        { id: 2, title: 'Skript Vorlesung 1', date: '18.04.2026', timestamp: 1776610000, type: 'pdf', content: '', pdfUrl: 'mock-pdf-url' }
      ]
    },
    {
      id: 2,
      name: 'Geschichte LK',
      documents: []
    }
  ]);

  // 2. UI State
  const [activeModuleId, setActiveModuleId] = useState<number | null>(null);
  const [activeDocId, setActiveDocId] = useState<number | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // 3. Edit State
  const [isEditingDoc, setIsEditingDoc] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editorContent, setEditorContent] = useState('');
  const [editingTitle, setEditingTitle] = useState('');

  // 4. Module Management State
  const [isCreatingModule, setIsCreatingModule] = useState(false);
  const [newModuleName, setNewModuleName] = useState('');
  const [isEditingModule, setIsEditingModule] = useState(false);
  const [editModuleName, setEditModuleName] = useState('');

  // 5. Search & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'az' | 'za'>('date');

  // Derived State
  const activeModule = modules.find(m => m.id === activeModuleId);
  const activeDoc = activeModule?.documents.find(d => d.id === activeDocId);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's' && isEditingDoc) {
        e.preventDefault();
        handleSaveDoc();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditingDoc, editorContent, editingTitle]); // Re-bind when content changes

  // --- MODULE HANDLERS ---
  const handleCreateModule = () => {
    if (newModuleName.trim()) {
      const newMod = { id: Date.now(), name: newModuleName, documents: [] };
      setModules([...modules, newMod]);
      setNewModuleName('');
      setIsCreatingModule(false);
      setActiveModuleId(newMod.id);
      toast.success('Neues Modul erstellt');
    }
  };

  const handleUpdateModule = () => {
    if (editModuleName.trim() && activeModule) {
      setModules(modules.map(m => m.id === activeModule.id ? { ...m, name: editModuleName } : m));
      setIsEditingModule(false);
      toast.success('Modul umbenannt');
    }
  };

  const handleDeleteModule = () => {
    if (activeModule && window.confirm('Möchtest du dieses Modul wirklich löschen?')) {
      setModules(modules.filter(m => m.id !== activeModule.id));
      setActiveModuleId(null);
      setActiveDocId(null);
      toast.error('Modul gelöscht');
    }
  };

  // --- DOCUMENT HANDLERS ---
  const handleCreateDoc = (type: 'text' | 'pdf') => {
    if (!activeModule) return;
    const newDoc: Document = {
      id: Date.now(),
      title: type === 'text' ? 'Neue Zusammenfassung' : 'Neues PDF Dokument',
      date: new Date().toLocaleDateString('de-DE'),
      timestamp: Date.now(),
      type: type,
      content: type === 'text' ? '<p>Starte hier mit deiner Zusammenfassung...</p>' : ''
    };
    
    const updatedModules = modules.map(m => 
      m.id === activeModule.id ? { ...m, documents: [newDoc, ...m.documents] } : m
    );
    setModules(updatedModules);
    setActiveDocId(newDoc.id);
    setEditorContent(newDoc.content);
    setEditingTitle(newDoc.title);
    setIsEditingDoc(type === 'text');
    setSearchQuery('');
  };

  const handleDeleteDoc = (docId: number) => {
    if (!activeModule || !window.confirm('Dokument wirklich löschen?')) return;
    
    const updatedModules = modules.map(m => {
      if (m.id === activeModule.id) {
        return { ...m, documents: m.documents.filter(d => d.id !== docId) };
      }
      return m;
    });
    setModules(updatedModules);
    if (activeDocId === docId) setActiveDocId(null);
    toast.success('Dokument gelöscht');
  };

  const handleSaveDoc = () => {
    if (!activeModule || !activeDoc) return;
    
    setIsSaving(true);
    
    // API Health Check Mock
    setTimeout(() => {
      const updatedModules = modules.map(m => {
        if (m.id === activeModule.id) {
          return {
            ...m,
            documents: m.documents.map(d => 
              d.id === activeDoc.id ? { ...d, content: editorContent, title: editingTitle, timestamp: Date.now(), date: new Date().toLocaleDateString('de-DE') } : d
            )
          };
        }
        return m;
      });
      
      setModules(updatedModules);
      setIsSaving(false);
      setIsEditingDoc(false);
      toast.success('Erfolgreich gespeichert (Health Check OK)');
    }, 800);
  };

  // --- DERIVED DATA ---
  let filteredDocs = activeModule?.documents || [];
  if (searchQuery) {
    filteredDocs = filteredDocs.filter(d => d.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }
  
  filteredDocs = [...filteredDocs].sort((a, b) => {
    if (sortBy === 'date') return b.timestamp - a.timestamp;
    if (sortBy === 'az') return a.title.localeCompare(b.title);
    if (sortBy === 'za') return b.title.localeCompare(a.title);
    return 0;
  });

  const wordCount = editorContent.replace(/<[^>]*>?/gm, '').split(/\s+/).filter(w => w.length > 0).length;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-24">
      {/* --- HEADER & MODULE SELECTOR --- */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center relative z-30">
        <div className="w-full md:w-1/3 relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full flex items-center justify-between p-4 border-2 border-black bg-white font-bold text-xl hover:bg-gray-50 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center gap-3">
              <FolderOpen size={24} />
              {activeModule ? activeModule.name : 'Modul auswählen...'}
            </div>
            <ChevronDown size={24} className={`transform transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-full border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div className="max-h-[300px] overflow-y-auto">
                {modules.map(m => (
                  <button
                    key={m.id}
                    onClick={() => { setActiveModuleId(m.id); setActiveDocId(null); setIsDropdownOpen(false); setIsEditingDoc(false); }}
                    className="w-full text-left p-4 hover:bg-black hover:text-white transition-colors border-b last:border-b-0 border-gray-200 font-bold flex items-center gap-2"
                  >
                    <Layers size={18} /> {m.name}
                  </button>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t border-gray-200">
                {isCreatingModule ? (
                  <div className="flex gap-2">
                    <input 
                      autoFocus
                      type="text" 
                      value={newModuleName} 
                      onChange={(e) => setNewModuleName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreateModule()}
                      placeholder="Modulname" 
                      className="flex-1 p-2 border-2 border-black"
                    />
                    <button onClick={handleCreateModule} className="p-2 bg-black text-white font-bold hover:bg-gray-800"><Plus size={20}/></button>
                    <button onClick={() => setIsCreatingModule(false)} className="p-2 border-2 border-black font-bold hover:bg-gray-100"><X size={20}/></button>
                  </div>
                ) : (
                  <button onClick={() => setIsCreatingModule(true)} className="flex items-center gap-2 w-full font-bold text-gray-500 hover:text-black transition-colors">
                    <Plus size={20} /> Neues Modul erstellen
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Module Settings */}
        {activeModule && (
          <div className="flex items-center gap-2">
            {isEditingModule ? (
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={editModuleName} 
                  onChange={(e) => setEditModuleName(e.target.value)} 
                  className="p-2 border-2 border-black font-bold"
                  placeholder="Modulname"
                />
                <button onClick={handleUpdateModule} className="p-2 bg-black text-white hover:bg-gray-800 border-2 border-black"><Save size={20}/></button>
                <button onClick={() => setIsEditingModule(false)} className="p-2 hover:bg-gray-100 border-2 border-black"><X size={20}/></button>
              </div>
            ) : (
              <>
                <button onClick={() => { setEditModuleName(activeModule.name); setIsEditingModule(true); }} className="flex items-center gap-2 px-4 py-3 border-2 border-black font-bold hover:bg-gray-100 transition-colors bg-white">
                  <Settings size={18} /> Umbenennen
                </button>
                <button onClick={handleDeleteModule} className="flex items-center gap-2 px-4 py-3 border-2 border-black text-red-600 font-bold hover:bg-red-50 transition-colors bg-white">
                  <Trash2 size={18} /> Löschen
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* --- MAIN CONTENT --- */}
      {activeModule ? (
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* --- SIDEBAR: DOC LIST --- */}
          <div className="w-full lg:w-1/3 space-y-6 flex flex-col h-[calc(100vh-250px)]">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold">Dokumente</h3>
              <div className="flex gap-2">
                <button onClick={() => handleCreateDoc('text')} title="Neues Textdokument" className="p-2 bg-black text-white hover:bg-gray-800 transition-colors rounded-none border-2 border-black"><FileText size={20} /></button>
                <button onClick={() => handleCreateDoc('pdf')} title="Neuer PDF Container" className="p-2 bg-white text-black hover:bg-gray-100 transition-colors rounded-none border-2 border-black"><Plus size={20} /></button>
              </div>
            </div>

            {/* Search & Sort */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Suchen..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-black focus:outline-none focus:ring-0 font-medium"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setSortBy('date')} className={`flex-1 py-2 border-2 border-black flex items-center justify-center gap-2 font-bold text-sm transition-colors ${sortBy === 'date' ? 'bg-black text-white' : 'hover:bg-gray-100'}`}><Clock size={16}/> Neu</button>
                <button onClick={() => setSortBy('az')} className={`flex-1 py-2 border-2 border-black flex items-center justify-center gap-2 font-bold text-sm transition-colors ${sortBy === 'az' ? 'bg-black text-white' : 'hover:bg-gray-100'}`}><ArrowDownAZ size={16}/> A-Z</button>
                <button onClick={() => setSortBy('za')} className={`flex-1 py-2 border-2 border-black flex items-center justify-center gap-2 font-bold text-sm transition-colors ${sortBy === 'za' ? 'bg-black text-white' : 'hover:bg-gray-100'}`}><ArrowUpZA size={16}/> Z-A</button>
              </div>
            </div>
            
            {/* List */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
              {filteredDocs.length === 0 ? (
                <div className="p-8 border-2 border-dashed border-gray-300 text-center text-gray-500 flex flex-col items-center gap-4 mt-4">
                  <Layers size={32} />
                  <p className="font-medium">{searchQuery ? 'Nichts gefunden.' : 'Noch keine Dokumente.'}</p>
                </div>
              ) : (
                filteredDocs.map(doc => (
                  <div 
                    key={doc.id}
                    onClick={() => { setActiveDocId(doc.id); setEditorContent(doc.content); setEditingTitle(doc.title); setIsEditingDoc(false); }}
                    className={`p-4 border-2 cursor-pointer transition-all flex items-start justify-between group relative overflow-hidden
                      ${activeDocId === doc.id ? 'border-black bg-black text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]' : 'border-gray-200 hover:border-black hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white text-black'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${activeDocId === doc.id ? 'bg-white text-black' : 'bg-gray-100 text-gray-500 group-hover:bg-black group-hover:text-white transition-colors'}`}>
                        <FileText size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold line-clamp-1">{doc.title}</h4>
                        <p className={`text-xs mt-1 ${activeDocId === doc.id ? 'text-gray-300' : 'text-gray-500'}`}>{doc.date} • {doc.type.toUpperCase()}</p>
                      </div>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteDoc(doc.id); }}
                      className={`p-2 absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all ${activeDocId === doc.id ? 'text-gray-300 hover:text-red-400' : 'text-gray-400 hover:text-red-600'}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* --- RIGHT AREA: EDITOR / PDF VIEWER --- */}
          <div className="w-full lg:w-2/3 flex flex-col h-[calc(100vh-250px)]">
            {activeDoc ? (
              <div className="flex flex-col h-full bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                
                {/* Header Toolbar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-black p-6 gap-4 bg-gray-50">
                  <div className="flex-1 w-full">
                    {isEditingDoc ? (
                      <input 
                        type="text" 
                        value={editingTitle} 
                        onChange={(e) => setEditingTitle(e.target.value)} 
                        className="text-3xl font-bold w-full bg-transparent border-b-2 border-black focus:outline-none focus:border-blue-500 px-0 py-1"
                        placeholder="Dokumententitel..."
                      />
                    ) : (
                      <h2 className="text-3xl font-bold truncate" title={activeDoc.title}>{activeDoc.title}</h2>
                    )}
                    {activeDoc.type === 'text' && (
                      <p className="text-sm text-gray-500 mt-2 font-medium flex items-center gap-4">
                        <span>{wordCount} Wörter</span>
                        {isEditingDoc && <span className="text-blue-600">Bearbeitungsmodus aktiv (Cmd+S zum Speichern)</span>}
                      </p>
                    )}
                  </div>
                  
                  {activeDoc.type === 'text' && (
                    <div className="flex items-center gap-2 shrink-0">
                      {isEditingDoc ? (
                        <>
                          <button 
                            onClick={() => { setIsEditingDoc(false); setEditorContent(activeDoc.content); setEditingTitle(activeDoc.title); }}
                            disabled={isSaving}
                            className="px-4 py-3 font-bold hover:bg-gray-200 transition-colors border-2 border-black bg-white"
                          >
                            Abbrechen
                          </button>
                          <button 
                            onClick={handleSaveDoc}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors border-2 border-black disabled:opacity-50"
                          >
                            {isSaving ? <RefreshCw size={20} className="animate-spin" /> : <Save size={20} />}
                            {isSaving ? 'Prüfe & Speichere...' : 'Speichern'}
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={() => setIsEditingDoc(true)}
                          className="flex items-center gap-2 px-6 py-3 border-2 border-black bg-white font-bold hover:bg-black hover:text-white transition-colors"
                        >
                          <Edit2 size={20} /> Bearbeiten
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto relative">
                  {activeDoc.type === 'pdf' ? (
                    <div className="absolute inset-0 bg-gray-100 flex flex-col items-center justify-center text-gray-400 font-medium p-8 text-center gap-4">
                      <FileText size={64} className="text-gray-300" />
                      <p className="text-2xl text-black">PDF Viewer Modul</p>
                      <p>Das Dokument <strong>{activeDoc.title}</strong> wird hier gerendert.</p>
                      <button className="px-6 py-3 bg-black text-white font-bold hover:bg-gray-800 transition-colors mt-4">
                        PDF Hochladen / Ändern
                      </button>
                    </div>
                  ) : (
                    <Editor 
                      content={isEditingDoc ? editorContent : activeDoc.content} 
                      onChange={setEditorContent}
                      readOnly={!isEditingDoc}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 text-gray-500 gap-6 bg-gray-50">
                <div className="p-6 bg-white border-2 border-gray-200 rounded-full shadow-sm">
                  <FileText size={48} className="text-gray-300" />
                </div>
                <div className="text-center space-y-2">
                  <p className="text-xl font-bold text-black">Kein Dokument ausgewählt</p>
                  <p>Wähle links ein Dokument aus der Liste oder erstelle ein neues.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-32 flex flex-col items-center justify-center text-center space-y-6 text-gray-500">
          <div className="p-8 bg-gray-50 border-2 border-gray-200 rounded-full">
            <FolderOpen size={64} className="text-gray-300" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-black">Kein Modul aktiv</h2>
            <p className="text-lg">Bitte wähle oben im Dropdown ein Modul aus oder erstelle ein neues.</p>
          </div>
        </div>
      )}
    </div>
  );
}