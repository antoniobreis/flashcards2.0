import { useState, useEffect, FormEvent } from 'react';

interface Flashcard {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

function Card({ 
  flashcard, 
  onDeleteRequest, 
  onEditRequest 
}: { 
  flashcard: Flashcard; 
  onDeleteRequest: (card: Flashcard) => void;
  onEditRequest: (card: Flashcard) => void;
}) {
  const [virada, setVirada] = useState(false);

  return (
    <div className="bg-white p-[32px] rounded-[16px] border border-zinc-200 shadow-sm relative min-h-[320px] flex flex-col">
      
      <div className="w-full h-[25px] flex justify-between items-start">
        
        <div className="h-[25px] px-[16px] rounded-[32px] bg-[#f0f4f7] flex items-center justify-center">
          <span className="font-inter font-bold text-[11.2px] leading-[16.8px] tracking-[0.56px] text-[#566166]">
            {flashcard.category}
          </span>
        </div>

        {virada && (
          <div className="flex gap-[8px]">
            <button 
              onClick={(e) => { e.stopPropagation(); onEditRequest(flashcard); }}
              className="w-[29.5px] h-[29.5px] rounded-full bg-[#f0f4f7] hover:bg-[#d9e4ea] flex items-center justify-center transition-colors"
              title="Editar"
            >
              <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="#566166" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDeleteRequest(flashcard); }}
              className="w-[29.5px] h-[29.5px] rounded-full bg-[#ffeaed] hover:bg-[#ff8b9a] flex items-center justify-center transition-colors"
              title="Excluir"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9e3f4e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 mt-[24px] mb-[32px] flex flex-col items-center justify-center text-center">
        {!virada ? (
          <h2 className="font-inter font-bold text-[20px] leading-[28px] text-[#2a3439]">
            {flashcard.question}
          </h2>
        ) : (
          <div className="flex flex-col items-center justify-center gap-[12px] w-full">
            <p className="font-inter font-normal text-[14px] leading-[20px] text-[#566166]">
              {flashcard.question}
            </p>
            <p className="font-sans font-semibold text-[16px] leading-[20px] text-[#7c3aed]">
              {flashcard.answer}
            </p>
          </div>
        )}
      </div>

      <button 
        onClick={() => setVirada(!virada)}
        className="absolute bottom-[24px] right-[24px] w-[32px] h-[32px] rounded-full bg-[#e1e9ee] hover:bg-[#cbd5dd] flex items-center justify-center transition-colors shadow-sm"
        title="Virar Card"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2a3439" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.59-10.02l5.67-5.67"/>
        </svg>
      </button>

    </div>
  );
}

export default function App() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [filtro, setFiltro] = useState('Tudo');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [cardToDelete, setCardToDelete] = useState<Flashcard | null>(null);

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/flashcards`)
      .then(res => res.json())
      .then(setFlashcards);
  }, []);

  function handleOpenEditModal(card: Flashcard) {
    setEditingCard(card);
    setQuestion(card.question);
    setAnswer(card.answer);
    setCategory(card.category);
  }

  function handleCloseModals() {
    setIsCreateModalOpen(false);
    setEditingCard(null);
    setCardToDelete(null); // Fecha o modal de deletar também
    setQuestion('');
    setAnswer('');
    setCategory('');
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const isEditing = !!editingCard;
    const url = isEditing ? `${API_URL}/flashcards/${editingCard.id}` : `${API_URL}/flashcards`;
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer, category }),
    });

    if (res.ok) {
      const data = await res.json();
      if (isEditing) {
        setFlashcards(flashcards.map(c => c.id === data.id ? data : c));
      } else {
        setFlashcards([data, ...flashcards]);
      }
      handleCloseModals();
    }
  }

  async function handleConfirmDelete() {
    if (!cardToDelete) return;
    const res = await fetch(`${API_URL}/flashcards/${cardToDelete.id}`, { method: 'DELETE' });
    if (res.ok) {
      setFlashcards(flashcards.filter(card => card.id !== cardToDelete.id));
      handleCloseModals();
    }
  }

  const cardsFiltrados = filtro === 'Tudo' 
    ? flashcards 
    : flashcards.filter(c => c.category === filtro);

  return (
    <div className="min-h-screen bg-zince font-sans pb-20 relative">
      
      <div className="w-full bg-zinc-50">
        <header className="max-w-[1280px] mx-auto h-[80px] px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-purple-light to-brand-purple-dark flex items-center justify-center shadow-sm">
              <svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9.2 1.5L2 10.5H8.2L7 18.5L14.2 9.5H8L9.2 1.5Z" fill="white" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-[24px] font-extrabold leading-[32px] tracking-[-0.6px] text-brand-dark">
              Flash Flow
            </h1>
          </div>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="h-10 px-6 rounded-full bg-gradient-to-br from-brand-purple-light to-brand-purple-dark text-white font-bold text-[14px] leading-[20px] hover:opacity-90 transition-opacity"
          >
            Novo Flashcard
          </button>
        </header>
      </div>

      <main className="max-w-[1216px] mx-auto px-6 mt-12 space-y-12">
        <section className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-[576px]">
            <span className="font-inter font-bold text-[10.4px] leading-[15.6px] tracking-[1.04px] text-brand-purple-light uppercase">
              Painel de Aprendizado
            </span>
            <h2 className="font-sans font-extrabold text-[36px] leading-[45px] text-brand-dark">
              Domine tecnologia com foco total.
            </h2>
          </div>
          <div className="bg-filter-bg rounded-full p-2 flex items-center gap-1 overflow-x-auto max-w-full">
            {['Tudo', 'JavaScript', 'React', 'Tailwind CSS', 'Node.js'].map(f => {
              const isSelected = filtro === f;
              return (
                <button 
                  key={f} onClick={() => setFiltro(f)}
                  className={`px-4 py-2 rounded-full transition-colors whitespace-nowrap ${isSelected ? 'bg-filter-active-bg text-brand-purple-dark font-inter font-semibold text-[14px] leading-[20px]' : 'text-brand-dark font-inter font-medium text-[14px] leading-[20px] hover:bg-zinc-100'}`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </section>

<section className="w-full">
          {cardsFiltrados.length === 0 ? (
            <div className="w-full h-[468.61px] flex items-center justify-center">
              <div className="w-[293px] h-[152px] flex flex-col items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-empty-icon-bg flex items-center justify-center">
                  <svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.2 1.5L2 10.5H8.2L7 18.5L14.2 9.5H8L9.2 1.5Z" fill="#566166" stroke="#566166" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="w-[229px] text-center font-inter font-regular text-[14px] leading-[20px] text-empty-text">
                  Você ainda não possui flashcards. Que tal criar um para começar?
                </p>
                <button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="h-10 px-6 rounded-full bg-gradient-to-br from-brand-purple-light to-brand-purple-dark text-white font-bold text-[14px] leading-[20px] hover:opacity-90 transition-opacity shadow-md"
                >
                  Novo Flashcard
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              
              {cardsFiltrados.map(card => (
                <Card 
                  key={card.id} 
                  flashcard={card} 
                  onDeleteRequest={setCardToDelete} 
                  onEditRequest={handleOpenEditModal} 
                />
              ))}

              <div 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-[#f0f4f7] rounded-[16px] border-2 border-dashed border-[#a9b4b9]/30 min-h-[320px] flex flex-col items-center justify-center p-[32px] text-center cursor-pointer hover:bg-[#e1e9ee]/60 transition-colors group"
              >
                <div className="w-[64px] h-[64px] rounded-full bg-[#d9e4ea] flex items-center justify-center mb-[24px] group-hover:scale-105 transition-transform">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#566166" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                </div>
                
                <h3 className="font-sans font-bold text-[18px] leading-[28px] text-[#566166] mb-[8px]">
                  Criar novo card
                </h3>
                
                <p className="font-inter font-normal text-[12px] leading-[16px] text-[#717c82] max-w-[316px]">
                  Adicione um novo desafio à sua biblioteca e mantenha o ritmo.
                </p>
              </div>

            </div>
          )}
        </section>
      </main>

      {(isCreateModalOpen || editingCard) && (
        <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] w-full max-w-[520px] p-[32px] shadow-2xl relative">
            <button onClick={handleCloseModals} className="absolute top-[32px] right-[32px] text-brand-subtitle hover:text-brand-dark transition-colors font-bold">✕</button>
            <div className="w-full flex flex-col mb-8 mt-2">
              <h3 className="font-sans font-extrabold text-[24px] leading-[32px] text-[#2a3439] tracking-normal">{editingCard ? 'Editar Flashcard' : 'Criar Flashcard'}</h3>
              <p className="font-inter font-normal text-[16px] leading-[24px] text-[#566166] mt-[8px]">{editingCard ? 'Ajuste os detalhes do seu conhecimento.' : 'Organize seu conhecimento com precisão e clareza.'}</p>
            </div>
            <form onSubmit={handleSave} className="space-y-[16px] w-full">
              <div className="flex flex-col gap-[8px]">
                <label className="font-inter font-bold text-[10.4px] leading-[15.6px] tracking-[1.04px] text-[#566166] uppercase">Categoria</label>
                <div className="relative w-full h-[54px] rounded-xl border border-[#d9e4ea] bg-white shadow-sm flex items-center transition-colors focus-within:border-brand-purple-light">
                  <div className="absolute left-[18.6px] pointer-events-none"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#566166" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg></div>
                  <select required value={category} onChange={e => setCategory(e.target.value)} className="w-full h-full pl-[46px] pr-[40px] appearance-none bg-transparent font-inter font-medium text-[14px] leading-[20px] text-[#2a3439] outline-none cursor-pointer">
                    <option value="" disabled hidden>Selecione a categoria do card</option>
                    <option value="JavaScript">JavaScript</option><option value="React">React</option><option value="Tailwind CSS">Tailwind CSS</option><option value="Node.js">Node.js</option>
                  </select>
                  <div className="absolute right-[18px] pointer-events-none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#566166" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></div>
                </div>
              </div>
              <div className="flex flex-col gap-[8px]">
                <label className="font-inter font-bold text-[10.4px] leading-[15.6px] tracking-[1.04px] text-[#566166] uppercase">Pergunta</label>
                <div className="relative w-full h-[102.25px] rounded-xl border border-[#d9e4ea] bg-white shadow-sm flex transition-colors focus-within:border-brand-purple-light">
                  <div className="absolute left-[18.6px] top-[20px] pointer-events-none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#566166" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
                  <textarea required value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ex: O que é uma Clousure no JavaScript?" className="w-full h-full pl-[46px] pr-[16px] pt-[18px] bg-transparent font-inter font-medium text-[14px] leading-[22.8px] text-[#2a3439] placeholder:text-[#566166]/60 outline-none resize-none"/>
                </div>
              </div>
              <div className="flex flex-col gap-[8px]">
                <label className="font-inter font-bold text-[10.4px] leading-[15.6px] tracking-[1.04px] text-[#566166] uppercase">Resposta</label>
                <div className="relative w-full h-[148px] rounded-xl border border-[#d9e4ea] bg-white shadow-sm flex transition-colors focus-within:border-brand-purple-light">
                  <div className="absolute left-[19.4px] top-[22.75px] pointer-events-none"><svg width="15" height="10" viewBox="0 0 24 24" fill="none" stroke="#566166" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="15" y2="18"></line></svg></div>
                  <textarea required value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Ex: Uma clousure é a combinação de uma função com o ambiente léxico..." className="w-full h-full pl-[46px] pr-[16px] pt-[18px] bg-transparent font-inter font-medium text-[14px] leading-[22.8px] text-[#2a3439] placeholder:text-[#566166]/60 outline-none resize-none"/>
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full h-[56px] bg-brand-purple-light text-white font-bold rounded-lg hover:opacity-90 transition-opacity">{editingCard ? 'Salvar Alterações' : 'Concluir'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cardToDelete && (
        <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          
          <div className="bg-white rounded-[16px] w-full max-w-[448px] p-[32px] shadow-2xl flex flex-col items-center text-center">
            
            <div className="w-[64px] h-[64px] rounded-full bg-[#ff8b9a] flex items-center justify-center mb-6">
              <svg width="20" height="22.5" viewBox="0 0 24 24" fill="none" stroke="#9e3f4e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </div>

            <div className="w-full max-w-[369px] flex flex-col gap-2 mb-8">
              <h3 className="font-sans font-extrabold text-[24px] leading-[32px] text-[#2a3439]">
                Tem certeza que deseja excluir este card?
              </h3>
              <p className="font-inter font-normal text-[14px] leading-[22.8px] text-[#566166]">
                Esta ação não pode ser desfeita e o card será removido permanentemente da sua biblioteca.
              </p>
            </div>

            <div className="w-full max-w-[384px] flex gap-[12px]">
              <button 
                onClick={handleCloseModals}
                className="flex-1 h-[52px] rounded-full bg-[#e1e9ee] text-[#2a3439] font-sans font-bold text-[14px] leading-[20px] hover:bg-[#cbd5dd] transition-colors"
              >
                Cancelar
              </button>
              
              <button 
                onClick={handleConfirmDelete}
                className="flex-1 h-[52px] rounded-full bg-[#9e3f4e] text-white font-sans font-bold text-[14px] leading-[20px] hover:bg-[#863542] transition-colors"
              >
                Excluir
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}