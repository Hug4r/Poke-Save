'use client';

import { useState, useEffect, useRef } from 'react';

export default function MoveSelector({ pokemon, selectedMoves, onMovesChange }) {
  const [showModal, setShowModal] = useState(false);
  const [moves, setMoves] = useState([]);
  const [filteredMoves, setFilteredMoves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMoveSlot, setSelectedMoveSlot] = useState(0);
  const [moveDetails, setMoveDetails] = useState(null);
  const [selectionFeedback, setSelectionFeedback] = useState(null);
  const searchRef = useRef(null);

  // Carregar movimentos do Pokémon
  useEffect(() => {
    const loadMoves = async () => {
      if (!pokemon) return;
      
      setLoading(true);
      try {
        // Buscar todos os movimentos que o Pokémon pode aprender
        const allMoves = pokemon.moves.map(move => ({
          name: move.move.name,
          url: move.move.url,
          // Incluir informações sobre como aprende
          version_group_details: move.version_group_details
        }));
        
        // Ordenar por métodos de aprendizado (level-up primeiro)
        allMoves.sort((a, b) => {
          const aLevel = a.version_group_details.find(d => d.level_learned_at > 0)?.level_learned_at || 999;
          const bLevel = b.version_group_details.find(d => d.level_learned_at > 0)?.level_learned_at || 999;
          return aLevel - bLevel;
        });
        
        // Carregar detalhes dos movimentos (limitado para performance, mas tentar carregar mais)
        const movesToLoad = allMoves.slice(0, 80); // Aumentar para 80
        const movesWithDetails = await Promise.all(
          movesToLoad.map(async (move) => {
            try {
              const moveResponse = await fetch(move.url);
              const moveData = await moveResponse.json();
              
              return {
                name: moveData.name,
                displayName: moveData.names?.find(n => n.language.name === 'en')?.name || moveData.name,
                power: moveData.power || 0,
                accuracy: moveData.accuracy,
                pp: moveData.pp,
                type: moveData.type.name,
                damageClass: moveData.damage_class.name,
                description: moveData.effect_entries?.find(e => e.language.name === 'en')?.short_effect || '',
                // Adicionar informações sobre como aprende
                learnMethods: move.version_group_details.map(d => ({
                  method: d.move_learn_method.name,
                  level: d.level_learned_at,
                  version: d.version_group.name
                }))
              };
            } catch (error) {
              console.error(`Erro ao carregar movimento ${move.name}:`, error);
              return null;
            }
          })
        );
        
        // Filtrar movimentos nulos e remover duplicados
        const validMoves = movesWithDetails
          .filter(move => move !== null)
          .filter((move, index, self) => 
            index === self.findIndex(m => m.name === move.name)
          );
        
        setMoves(validMoves);
        setFilteredMoves(validMoves);
        
        // Tentar carregar Shadow Ball específicamente se não estiver na lista
        if (!validMoves.some(m => m.name === 'shadow-ball')) {
          try {
            const shadowBallResponse = await fetch('https://pokeapi.co/api/v2/move/shadow-ball/');
            const shadowBallData = await shadowBallResponse.json();
            
            const shadowBallMove = {
              name: shadowBallData.name,
              displayName: shadowBallData.names?.find(n => n.language.name === 'en')?.name || shadowBallData.name,
              power: shadowBallData.power || 0,
              accuracy: shadowBallData.accuracy,
              pp: shadowBallData.pp,
              type: shadowBallData.type.name,
              damageClass: shadowBallData.damage_class.name,
              description: shadowBallData.effect_entries?.find(e => e.language.name === 'en')?.short_effect || '',
              learnMethods: []
            };
            
            setMoves(prev => [...prev, shadowBallMove]);
            setFilteredMoves(prev => [...prev, shadowBallMove]);
          } catch (error) {
            console.log('Não foi possível carregar Shadow Ball');
          }
        }
        
      } catch (error) {
        console.error('Erro ao carregar movimentos:', error);
      }
      setLoading(false);
    };

    loadMoves();
  }, [pokemon]);

  // Filtrar movimentos
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredMoves(moves);
      return;
    }
    
    const filtered = moves.filter(move =>
      move.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      move.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      move.damageClass.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredMoves(filtered);
  }, [searchTerm, moves]);

  // Fechar feedback após timeout
  useEffect(() => {
    if (selectionFeedback) {
      const timer = setTimeout(() => {
        setSelectionFeedback(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [selectionFeedback]);

  const handleMoveSelect = (move) => {
    const newMoves = [...selectedMoves];
    newMoves[selectedMoveSlot] = move.displayName;
    onMovesChange(newMoves);
    setMoveDetails(move);
    
    // Mostrar feedback
    setSelectionFeedback({
      move: move.displayName,
      slot: selectedMoveSlot
    });
  };

  const handleRemoveMove = (index) => {
    const newMoves = [...selectedMoves];
    newMoves[index] = '';
    onMovesChange(newMoves);
    
    // Se estava mostrando detalhes do movimento removido, limpar
    if (moveDetails && selectedMoves[index] === moveDetails.displayName) {
      setMoveDetails(null);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      normal: '#A8A878', fire: '#F08030', water: '#6890F0',
      electric: '#F8D030', grass: '#78C850', ice: '#98D8D8',
      fighting: '#C03028', poison: '#A040A0', ground: '#E0C068',
      flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
      rock: '#B8A038', ghost: '#705898', dragon: '#7038F8',
      dark: '#705848', steel: '#B8B8D0', fairy: '#EE99AC'
    };
    return colors[type] || '#777';
  };

  const getDamageClassIcon = (damageClass) => {
    switch(damageClass) {
      case 'physical': return '💥';
      case 'special': return '✨';
      case 'status': return '📊';
      default: return '❓';
    }
  };

  const getDamageClassColor = (damageClass) => {
    switch(damageClass) {
      case 'physical': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200';
      case 'special': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200';
      case 'status': return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200';
      default: return 'bg-gray-100 dark:bg-gray-800';
    }
  };

  if (!pokemon) {
    return (
      <div className="mb-6">
        <label className="block text-lg font-medium mb-4">7. Moves (4 ataques)</label>
        <div className="text-center p-8 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
          <p className="text-gray-500 dark:text-gray-400">
            Selecione um Pokémon primeiro para escolher seus movimentos
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <label className="block text-lg font-medium">7. Moves (4 ataques)</label>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            Buscar Movimentos
          </button>
        </div>
        
        {/* Slots de movimentos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map(index => (
            <div key={index} className="relative">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <input
                    type="text"
                    value={selectedMoves[index] || ''}
                    readOnly
                    placeholder={`Move ${index + 1}`}
                    className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 cursor-pointer hover:border-blue-400 transition-colors"
                    onClick={() => {
                      setSelectedMoveSlot(index);
                      setShowModal(true);
                    }}
                  />
                </div>
                {selectedMoves[index] && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMove(index)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Remover movimento"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                {index + 1}.
              </div>
            </div>
          ))}
        </div>
        
        {/* Resumo dos movimentos selecionados */}
        {selectedMoves.filter(move => move).length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <h4 className="font-bold mb-2">Movimentos Selecionados:</h4>
            <div className="flex flex-wrap gap-2">
              {selectedMoves.map((move, index) => (
                move && (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm flex items-center gap-1"
                  >
                    <span className="text-xs text-blue-600 dark:text-blue-300">[{index + 1}]</span>
                    {move}
                  </span>
                )
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Seleção de Movimentos */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2 md:p-4">
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden"
            ref={searchRef}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header do Modal - FIXO */}
            <div className="p-4 md:p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold">Selecionar Movimento</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
                    Slot {selectedMoveSlot + 1} - {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-lg"
                >
                  ✕
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar movimento por nome, tipo ou categoria..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 md:p-4 pl-10 text-sm md:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                    🔍
                  </div>
                </div>
                
                {/* Slot selecionado */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-3 md:p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm md:text-base">Slot selecionado:</span>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3].map(index => (
                        <button
                          type="button"
                          key={index}
                          onClick={() => setSelectedMoveSlot(index)}
                          className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center transition-all text-sm md:text-base ${
                            selectedMoveSlot === index
                              ? 'bg-blue-500 text-white scale-110'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600'
                          }`}
                          title={`Slot ${index + 1}`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedMoves[selectedMoveSlot] && (
                    <p className="text-sm text-green-600 dark:text-green-400 mt-1 truncate">
                      Atual: {selectedMoves[selectedMoveSlot]}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Feedback de seleção */}
            {selectionFeedback && (
              <div className="absolute top-20 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg animate-fade-in z-50">
                ✓ {selectionFeedback.move} selecionado para slot {selectionFeedback.slot + 1}
              </div>
            )}

            {/* Corpo do Modal - SCROLLÁVEL */}
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              {/* Lista de Movimentos - 60% da tela */}
              <div className="flex-1 overflow-y-auto p-3 md:p-4 border-r border-gray-200 dark:border-gray-700">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-2 text-gray-500">Carregando movimentos...</p>
                  </div>
                ) : filteredMoves.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {searchTerm ? 'Nenhum movimento encontrado' : 'Nenhum movimento disponível'}
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        className="mt-2 text-blue-500 hover:text-blue-700 block mx-auto"
                      >
                        Limpar busca
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {filteredMoves.map((move, index) => (
                      <button
                        type="button"
                        key={`${move.name}-${index}`}
                        onClick={() => handleMoveSelect(move)}
                        className={`w-full p-3 md:p-4 text-left rounded-lg border transition-all hover:scale-[1.01] text-sm md:text-base ${
                          selectedMoves[selectedMoveSlot] === move.displayName
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-200 dark:ring-blue-800'
                            : 'border-gray-200 dark:border-gray-700 hover:border-blue-400'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold truncate">{move.displayName}</h4>
                              {selectedMoves.includes(move.displayName) && (
                                <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded flex-shrink-0">
                                  SELECIONADO
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className="px-2 py-1 rounded text-white text-xs font-bold"
                                style={{ backgroundColor: getTypeColor(move.type) }}
                              >
                                {move.type.toUpperCase()}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getDamageClassColor(move.damageClass)}`}>
                                {getDamageClassIcon(move.damageClass)} {move.damageClass}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-4 md:gap-6 text-right">
                            {move.power > 0 && (
                              <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">PWR</div>
                                <div className="font-bold">{move.power}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">PP</div>
                              <div className="font-bold">{move.pp}</div>
                            </div>
                            {move.accuracy && (
                              <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">ACC</div>
                                <div className="font-bold text-sm">{move.accuracy}%</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Detalhes do Movimento - 40% da tela */}
              <div className="md:w-2/5 p-3 md:p-4 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
                <h4 className="font-bold text-lg mb-4">Detalhes do Movimento</h4>
                {moveDetails ? (
                  <div className="space-y-4 md:space-y-6">
                    <div className="text-center">
                      <h3 className="text-xl md:text-2xl font-bold mb-2">{moveDetails.displayName}</h3>
                      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                        <span
                          className="px-3 py-1 md:px-4 md:py-2 rounded-full text-white font-bold text-sm"
                          style={{ backgroundColor: getTypeColor(moveDetails.type) }}
                        >
                          {moveDetails.type.toUpperCase()}
                        </span>
                        <span className={`px-3 py-1 md:px-4 md:py-2 rounded-full font-bold text-sm ${getDamageClassColor(moveDetails.damageClass)}`}>
                          {getDamageClassIcon(moveDetails.damageClass)} {moveDetails.damageClass.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-lg text-center shadow">
                        <div className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-1">Poder</div>
                        <div className="text-2xl md:text-3xl font-bold">{moveDetails.power || '-'}</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-lg text-center shadow">
                        <div className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-1">Precisão</div>
                        <div className="text-2xl md:text-3xl font-bold">{moveDetails.accuracy ? `${moveDetails.accuracy}%` : '-'}</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-lg text-center shadow">
                        <div className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-1">PP</div>
                        <div className="text-2xl md:text-3xl font-bold">{moveDetails.pp}</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-lg text-center shadow">
                        <div className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mb-1">Categoria</div>
                        <div className="text-sm md:text-lg font-bold capitalize">{moveDetails.damageClass}</div>
                      </div>
                    </div>
                    
                    {moveDetails.description && (
                      <div className="bg-white dark:bg-gray-800 p-3 md:p-4 rounded-lg shadow">
                        <h5 className="font-bold mb-2 text-gray-700 dark:text-gray-300">Descrição</h5>
                        <p className="text-sm md:text-base text-gray-700 dark:text-gray-300">{moveDetails.description}</p>
                      </div>
                    )}
                    
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => handleMoveSelect(moveDetails)}
                        className={`w-full py-3 text-white rounded-lg transition-all text-sm md:text-base ${
                          selectedMoves[selectedMoveSlot] === moveDetails.displayName
                            ? 'bg-green-500 hover:bg-green-600'
                            : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90'
                        }`}
                      >
                        {selectedMoves[selectedMoveSlot] === moveDetails.displayName
                          ? '✓ Já Selecionado'
                          : `Selecionar para Slot ${selectedMoveSlot + 1}`}
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="w-full py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors text-sm md:text-base"
                      >
                        Fechar e Continuar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-3xl md:text-4xl mb-4">🎯</div>
                    <p className="text-sm md:text-base">Selecione um movimento para ver os detalhes</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer do Modal - FIXO */}
            <div className="p-3 md:p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex-shrink-0">
              <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-0">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {filteredMoves.length} movimentos encontrados
                  </span>
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="ml-3 text-sm text-blue-500 hover:text-blue-700"
                    >
                      Limpar busca
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      // Limpar slot atual
                      const newMoves = [...selectedMoves];
                      newMoves[selectedMoveSlot] = '';
                      onMovesChange(newMoves);
                      setMoveDetails(null);
                    }}
                    className="px-3 md:px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800/50 rounded-lg transition-colors text-sm"
                  >
                    Limpar Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 md:px-6 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors text-sm"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}