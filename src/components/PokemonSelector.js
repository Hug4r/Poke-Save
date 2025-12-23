'use client';

import { useState, useEffect, useRef } from 'react';

export default function PokemonSelector({ onPokemonSelect, selectedForms = {} }) {
  const [allPokemons, setAllPokemons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPokemons, setFilteredPokemons] = useState([]);
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);

  // Carregar todos os 1025 Pokémon
  useEffect(() => {
    const loadAllPokemons = async () => {
      try {
        // Primeiro busca a lista com todos os Pokémon
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025');
        const data = await response.json();
        setAllPokemons(data.results);
      } catch (error) {
        console.error('Erro ao carregar Pokémon:', error);
      }
    };
    loadAllPokemons();
  }, []);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Função para obter o sprite correto baseado nas formas selecionadas
  const getPokemonSprite = (pokemonData) => {
    if (!pokemonData) return null;
    
    const { isShiny = false, isMega = false, isGmax = false } = selectedForms;
    
    // Ordem de prioridade: Gmax > Mega > Shiny > Normal
    if (isGmax && pokemonData.sprites.other?.['official-artwork']?.front_default) {
      return pokemonData.sprites.other['official-artwork'].front_default;
    }
    
    if (isMega) {
      // Tentar encontrar sprite mega (simplificado)
      if (isShiny && pokemonData.sprites.front_shiny) {
        return pokemonData.sprites.front_shiny;
      }
      return pokemonData.sprites.front_default;
    }
    
    if (isShiny && pokemonData.sprites.front_shiny) {
      return pokemonData.sprites.front_shiny;
    }
    
    return pokemonData.sprites.front_default;
  };

  // Buscar Pokémon na PokeAPI quando o termo mudar
  useEffect(() => {
    const searchPokemon = async () => {
      if (!searchTerm.trim()) {
        setFilteredPokemons([]);
        return;
      }

      setLoading(true);
      
      // Filtrar localmente primeiro
      const localResults = allPokemons.filter(pokemon => 
        pokemon.name.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 5);

      // Se não encontrou localmente, buscar na API
      if (localResults.length === 0) {
        try {
          const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${searchTerm.toLowerCase()}`);
          if (response.ok) {
            const pokemonData = await response.json();
            setFilteredPokemons([{
              name: pokemonData.name,
              url: `https://pokeapi.co/api/v2/pokemon/${pokemonData.id}/`
            }]);
          } else {
            setFilteredPokemons([]);
          }
        } catch (error) {
          setFilteredPokemons([]);
        }
      } else {
        setFilteredPokemons(localResults.slice(0, 3));
      }
      
      setLoading(false);
    };

    const delayDebounce = setTimeout(() => {
      searchPokemon();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, allPokemons]);

  const handlePokemonSelect = async (pokemon) => {
    setLoading(true);
    try {
      const pokemonId = pokemon.url.split('/').filter(Boolean).pop();
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`);
      const details = await response.json();
      
      setSelectedPokemon(details);
      onPokemonSelect(details);
      setSearchTerm(details.name.charAt(0).toUpperCase() + details.name.slice(1));
      setShowDropdown(false);
    } catch (error) {
      console.error('Erro ao carregar detalhes do Pokémon:', error);
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setShowDropdown(true);
    if (!value.trim()) {
      setSelectedPokemon(null);
      onPokemonSelect(null);
    }
  };

  return (
    <div className="space-y-4" ref={searchRef}>
      <label className="block text-lg font-medium mb-2">
        1. Selecionar Pokémon
      </label>
      
      {/* Input de busca com dropdown */}
      <div className="relative">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={handleInputChange}
              onFocus={() => setShowDropdown(true)}
              placeholder="Digite o nome do Pokémon..."
              className="w-full p-3 pl-10 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:outline-none transition-all"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              🔍
            </div>
            
            {/* Loading indicator */}
            {loading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>
          
          {selectedPokemon && (
            <div className="w-16 h-16 flex-shrink-0 relative">
              <img
                src={getPokemonSprite(selectedPokemon)}
                alt={selectedPokemon.name}
                className="w-full h-full object-contain bg-gray-100 dark:bg-gray-800 rounded-lg p-1"
              />
              {selectedForms.isShiny && (
                <div className="absolute -top-1 -right-1 bg-yellow-400 text-white text-xs px-1 rounded">
                  ✨
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dropdown de resultados */}
        {showDropdown && filteredPokemons.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filteredPokemons.map((pokemon, index) => (
              <button
                key={index}
                onClick={() => handlePokemonSelect(pokemon)}
                className="w-full p-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
              >
                <div className="w-8 h-8 flex items-center justify-center">
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  ) : (
                    <span className="text-gray-400">#{index + 1}</span>
                  )}
                </div>
                <span className="font-medium">
                  {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Mensagem de nenhum resultado */}
        {showDropdown && searchTerm && !loading && filteredPokemons.length === 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4">
            <p className="text-gray-500 dark:text-gray-400 text-center">
              Nenhum Pokémon encontrado
            </p>
          </div>
        )}
      </div>

      {/* Preview do Pokémon selecionado */}
      {selectedPokemon && (
        <div className="mt-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">
                {selectedPokemon.name.charAt(0).toUpperCase() + selectedPokemon.name.slice(1)}
              </h3>
              <div className="flex gap-2 mt-2">
                {selectedPokemon.types.map(type => (
                  <span
                    key={type.type.name}
                    className="px-3 py-1 rounded-full text-white text-sm font-medium"
                    style={{
                      backgroundColor: getTypeColor(type.type.name)
                    }}
                  >
                    {type.type.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                #{selectedPokemon.id.toString().padStart(3, '0')}
              </p>
              <p className="text-sm">
                {selectedPokemon.height / 10}m • {selectedPokemon.weight / 10}kg
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getTypeColor(type) {
  const colors = {
    normal: '#A8A878', fire: '#F08030', water: '#6890F0',
    electric: '#F8D030', grass: '#78C850', ice: '#98D8D8',
    fighting: '#C03028', poison: '#A040A0', ground: '#E0C068',
    flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
    rock: '#B8A038', ghost: '#705898', dragon: '#7038F8',
    dark: '#705848', steel: '#B8B8D0', fairy: '#EE99AC'
  };
  return colors[type] || '#777';
}