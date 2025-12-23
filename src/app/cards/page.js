'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PokemonCard from '@/components/PokemonCard';

export default function CardsPage() {
  const [cards, setCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = () => {
    const savedCards = JSON.parse(localStorage.getItem('pokemonCards') || '[]');
    setCards(savedCards);
    setFilteredCards(savedCards);
  };

  // Filtros e ordenação
  useEffect(() => {
    let result = [...cards];

    // Filtro por nome/nickname
    if (searchTerm) {
      result = result.filter(card => 
        card.pokemon?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.nickname?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por tipo
    if (typeFilter) {
      result = result.filter(card => 
        card.pokemon?.types?.some(type => 
          type.type.name.toLowerCase() === typeFilter.toLowerCase()
        )
      );
    }

    // Ordenação
    result.sort((a, b) => {
      switch(sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'favorite':
          // Favoritos primeiro, depois por data mais recente
          if (a.favorite && !b.favorite) return -1;
          if (!a.favorite && b.favorite) return 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'level-high':
          return b.level - a.level;
        case 'level-low':
          return a.level - b.level;
        case 'name':
          return (a.nickname || a.pokemon.name).localeCompare(b.nickname || b.pokemon.name);
        default:
          return 0;
      }
    });

    setFilteredCards(result);
  }, [cards, searchTerm, typeFilter, sortBy]);

  const deleteCard = (id) => {
    if (confirm('Tem certeza que deseja excluir este card?')) {
      const updatedCards = cards.filter(card => card.id !== id);
      setCards(updatedCards);
      localStorage.setItem('pokemonCards', JSON.stringify(updatedCards));
    }
  };

  const updateCardImage = (cardId, imageUrl) => {
    const updatedCards = cards.map(card => {
      if (card.id === cardId) {
        return { ...card, customImage: imageUrl };
      }
      return card;
    });
    
    setCards(updatedCards);
    localStorage.setItem('pokemonCards', JSON.stringify(updatedCards));
  };

  const toggleFavorite = (cardId) => {
    const updatedCards = cards.map(card => {
      if (card.id === cardId) {
        return { ...card, favorite: !card.favorite };
      }
      return card;
    });
    
    setCards(updatedCards);
    localStorage.setItem('pokemonCards', JSON.stringify(updatedCards));
  };

  const exportCards = () => {
    const dataStr = JSON.stringify(cards, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `pokemon-cards-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importCards = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedCards = JSON.parse(e.target.result);
        const currentCards = JSON.parse(localStorage.getItem('pokemonCards') || '[]');
        const mergedCards = [...currentCards, ...importedCards];
        
        // Evitar duplicatas baseado no ID
        const uniqueCards = mergedCards.filter((card, index, self) =>
          index === self.findIndex(c => c.id === card.id)
        );
        
        localStorage.setItem('pokemonCards', JSON.stringify(uniqueCards));
        loadCards();
        alert('Cards importados com sucesso!');
        
        // Reset input
        event.target.value = '';
      } catch (error) {
        alert('Erro ao importar arquivo. Verifique se é um JSON válido.');
      }
    };
    reader.readAsText(file);
  };

  const clearAllCards = () => {
    if (confirm('Tem certeza que deseja apagar TODOS os cards? Esta ação não pode ser desfeita.')) {
      localStorage.removeItem('pokemonCards');
      setCards([]);
      setFilteredCards([]);
    }
  };

  // Extrair todos os tipos únicos dos cards
  const allTypes = Array.from(new Set(
    cards.flatMap(card => 
      card.pokemon?.types?.map(type => type.type.name) || []
    )
  )).sort();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto">
          {/* Header da página */}
          <div className="text-center mb-12">
            <div className="inline-block p-2 bg-gradient-to-r from-red-500 via-blue-500 to-purple-500 rounded-full mb-6">
              <div className="bg-white dark:bg-gray-900 p-2 rounded-full">
                <div className="w-20 h-20 bg-gradient-to-br from-red-400 via-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                  <span className="text-4xl">🎴</span>
                </div>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 dark:text-white mb-4">
              Minha Coleção Pokémon
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
              Gerencie sua coleção de cards Pokémon personalizados. Troque imagens, visualize detalhes e organize seus Pokémon favoritos.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-8">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {cards.length}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Total de Cards</div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                  {cards.filter(c => c.isShiny).length}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Shinies</div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {cards.filter(c => c.isMega || c.isGmax).length}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Formas Especiais</div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {cards.filter(c => c.favorite).length}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Favoritos</div>
              </div>
            </div>

            {/* Botões de ação */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <a
                href="/criar-card"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
              >
                <span className="text-xl">+</span> Criar Novo Card
              </a>
              
              <button
                onClick={exportCards}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
                disabled={cards.length === 0}
              >
                📥 Exportar Cards
              </button>

              <label className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                📤 Importar Cards
                <input
                  type="file"
                  accept=".json"
                  onChange={importCards}
                  className="hidden"
                />
              </label>

              <button
                onClick={clearAllCards}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
                disabled={cards.length === 0}
              >
                🗑️ Limpar Todos
              </button>
            </div>
          </div>

          {/* Filtros e busca */}
          <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold mb-4 text-gray-700 dark:text-gray-300">🔍 Filtros e Ordenação</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Busca */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Buscar Pokémon
                </label>
                <input
                  type="text"
                  placeholder="Nome ou apelido..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Filtro por tipo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Filtrar por Tipo
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Todos os tipos</option>
                  {allTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ordenação */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Ordenar por
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="newest">Mais Recentes</option>
                  <option value="oldest">Mais Antigos</option>
                  <option value="favorite">Favoritos</option>
                  <option value="level-high">Level (Alto → Baixo)</option>
                  <option value="level-low">Level (Baixo → Alto)</option>
                  <option value="name">Nome (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cards */}
          {filteredCards.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
              <div className="text-6xl mb-6 opacity-50">🎴</div>
              <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-4">
                {cards.length === 0 ? 'Nenhum card criado ainda' : 'Nenhum card corresponde aos filtros'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
                {cards.length === 0 
                  ? 'Crie seu primeiro card Pokémon personalizado para começar sua coleção!'
                  : 'Tente alterar os filtros de busca ou limpar os filtros atuais.'
                }
              </p>
              {searchTerm || typeFilter ? (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setTypeFilter('');
                  }}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:opacity-90 transition-all"
                >
                  Limpar Filtros
                </button>
              ) : cards.length === 0 && (
                <a
                  href="/criar-card"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold py-3 px-6 rounded-lg hover:opacity-90 transition-all"
                >
                  + Criar Primeiro Card
                </a>
              )}
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center">
                <p className="text-gray-600 dark:text-gray-300">
                  Exibindo <span className="font-bold">{filteredCards.length}</span> de <span className="font-bold">{cards.length}</span> cards
                </p>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
                >
                  🖨️ Imprimir Coleção
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCards.map(card => (
                  <PokemonCard 
                    key={card.id} 
                    card={card}
                    onDelete={deleteCard}
                    onImageChange={updateCardImage}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            </>
          )}

          {/* Footer da página de cards */}
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p className="mb-2">🎴 Coleção Pokémon Personalizada • Clique no botão 🔄 para trocar a imagem do Pokémon</p>
              <p className="text-sm">
                As imagens customizadas são salvas localmente no seu navegador.
                Exporte seus cards para não perder sua coleção!
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}