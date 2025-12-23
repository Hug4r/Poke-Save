'use client';

import { useState, useEffect, useMemo } from 'react';
import PokemonSelector from './PokemonSelector';
import ItemSelector from './ItemSelector';
import MoveSelector from './MoveSelector';

export default function PokemonForm() {
  const [formData, setFormData] = useState({
    pokemon: null,
    nickname: '',
    level: 50,
    ability: '',
    nature: 'Hardy',
    item: null,
    moves: ['', '', '', ''],
    isShiny: false,
    isMega: false,
    isGmax: false,
    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 }
  });

  const [availableAbilities, setAvailableAbilities] = useState([]);
  const [hasMega, setHasMega] = useState(false);
  const [hasGmax, setHasGmax] = useState(false);
  const [calculatedStats, setCalculatedStats] = useState(null);

  const natures = [
    'Hardy', 'Lonely', 'Brave', 'Adamant', 'Naughty',
    'Bold', 'Docile', 'Relaxed', 'Impish', 'Lax',
    'Timid', 'Hasty', 'Serious', 'Jolly', 'Naive',
    'Modest', 'Mild', 'Quiet', 'Bashful', 'Rash',
    'Calm', 'Gentle', 'Sassy', 'Careful', 'Quirky'
  ];

  const natureModifiers = {
    Hardy: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 },
    Lonely: { atk: 1.1, def: 0.9, spa: 1, spd: 1, spe: 1 },
    Brave: { atk: 1.1, def: 1, spa: 1, spd: 1, spe: 0.9 },
    Adamant: { atk: 1.1, def: 1, spa: 0.9, spd: 1, spe: 1 },
    Naughty: { atk: 1.1, def: 1, spa: 1, spd: 0.9, spe: 1 },
    Bold: { atk: 0.9, def: 1.1, spa: 1, spd: 1, spe: 1 },
    Docile: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 },
    Relaxed: { atk: 1, def: 1.1, spa: 1, spd: 1, spe: 0.9 },
    Impish: { atk: 1, def: 1.1, spa: 0.9, spd: 1, spe: 1 },
    Lax: { atk: 1, def: 1.1, spa: 1, spd: 0.9, spe: 1 },
    Timid: { atk: 0.9, def: 1, spa: 1, spd: 1, spe: 1.1 },
    Hasty: { atk: 1, def: 0.9, spa: 1, spd: 1, spe: 1.1 },
    Serious: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 },
    Jolly: { atk: 1, def: 1, spa: 0.9, spd: 1, spe: 1.1 },
    Naive: { atk: 1, def: 1, spa: 1, spd: 0.9, spe: 1.1 },
    Modest: { atk: 0.9, def: 1, spa: 1.1, spd: 1, spe: 1 },
    Mild: { atk: 1, def: 0.9, spa: 1.1, spd: 1, spe: 1 },
    Quiet: { atk: 1, def: 1, spa: 1.1, spd: 1, spe: 0.9 },
    Bashful: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 },
    Rash: { atk: 1, def: 1, spa: 1.1, spd: 0.9, spe: 1 },
    Calm: { atk: 0.9, def: 1, spa: 1, spd: 1.1, spe: 1 },
    Gentle: { atk: 1, def: 0.9, spa: 1, spd: 1.1, spe: 1 },
    Sassy: { atk: 1, def: 1, spa: 1, spd: 1.1, spe: 0.9 },
    Careful: { atk: 1, def: 1, spa: 0.9, spd: 1.1, spe: 1 },
    Quirky: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 }
  };

  // Atualizar habilidades quando Pokémon mudar
  // Atualizar habilidades e formas quando Pokémon mudar
useEffect(() => {
  const checkPokemonForms = async () => {
    if (!formData.pokemon) {
      setAvailableAbilities([]);
      setHasMega(false);
      setHasGmax(false);
      return;
    }

    // Carregar habilidades
    const abilities = formData.pokemon.abilities.map(ability => ({
      name: ability.ability.name.replace('-', ' '),
      isHidden: ability.is_hidden,
      originalName: ability.ability.name
    }));
    setAvailableAbilities(abilities);

    try {
      // Buscar espécie do Pokémon para verificar formas
      const speciesResponse = await fetch(formData.pokemon.species.url);
      const speciesData = await speciesResponse.json();
      
      // Verificar se tem variações (Mega, Gmax, etc)
      const hasVarieties = speciesData.varieties && speciesData.varieties.length > 1;
      
      // Verificar nomes das variedades
      const varieties = speciesData.varieties || [];
      let megaFound = false;
      let gmaxFound = false;
      
      varieties.forEach(variety => {
        const name = variety.pokemon.name.toLowerCase();
        if (name.includes('mega') || name.includes('-mega')) {
          megaFound = true;
        }
        if (name.includes('gmax') || name.includes('-gmax')) {
          gmaxFound = true;
        }
      });
      
      // Também verificar pela Pokédex (alguns Pokémon tem Gmax mas não como variedade)
      const pokemonName = formData.pokemon.name.toLowerCase();
      
      // Lista expandida de Pokémon com Gmax
      const gmaxPokemon = [
        'charizard', 'pikachu', 'eevee', 'meowth', 'snorlax', 'corviknight',
        'drednaw', 'coalossal', 'flapple', 'appletun', 'sandaconda',
        'toxtricity', 'centiskorch', 'hatterene', 'grimmsnarl', 'alcremie',
        'copperajah', 'duraludon', 'urshifu', 'kingler', 'lapras', 'garbodor',
        'melmetal', 'venusaur', 'blastoise', 'gengar', 'machamp', 'orbeetle',
        'rillaboom', 'cinderace', 'inteleon'
      ];
      
      // Lista expandida de Pokémon com Mega
      const megaPokemon = [
        'charizard', 'blastoise', 'venusaur', 'mewtwo', 'gengar', 'gyarados',
        'tyranitar', 'metagross', 'alakazam', 'scizor', 'heracross', 'houndoom',
        'salamence', 'gardevoir', 'gallade', 'audino', 'sharpedo', 'sceptile',
        'swampert', 'beedrill', 'pidgeot', 'slowbro', 'steelix', 'glalie',
        'absol', 'latias', 'latios', 'rayquaza', 'kyogre', 'groudon',
        'lucario', 'abomasnow', 'manectric', 'banette', 'altaria', 'camerupt',
        'medicham', 'ampharos', 'aerodactyl', 'blaziken', 'lopunny', 'mawile',
        'aggron', 'latios', 'latias'
      ];
      
      setHasMega(megaFound || megaPokemon.some(name => pokemonName.includes(name)));
      setHasGmax(gmaxFound || gmaxPokemon.some(name => pokemonName.includes(name)));
      
    } catch (error) {
      console.error('Erro ao verificar formas do Pokémon:', error);
      // Fallback para listas básicas
      const pokemonName = formData.pokemon.name.toLowerCase();
      const megaPokemon = ['charizard', 'blastoise', 'venusaur', 'mewtwo', 'gengar'];
      const gmaxPokemon = ['charizard', 'pikachu', 'eevee', 'snorlax', 'gengar'];
      
      setHasMega(megaPokemon.some(name => pokemonName.includes(name)));
      setHasGmax(gmaxPokemon.some(name => pokemonName.includes(name)));
    }
  };

  checkPokemonForms();
}, [formData.pokemon]);

  // Calcular stats em tempo real
  useEffect(() => {
    if (formData.pokemon) {
      calculateStats();
    }
  }, [formData.pokemon, formData.level, formData.nature, formData.evs, formData.ivs]);

  const calculateStats = () => {
  if (!formData.pokemon) return;

  const baseStats = {
    hp: formData.pokemon.stats[0].base_stat,
    atk: formData.pokemon.stats[1].base_stat,
    def: formData.pokemon.stats[2].base_stat,
    spa: formData.pokemon.stats[3].base_stat,
    spd: formData.pokemon.stats[4].base_stat,
    spe: formData.pokemon.stats[5].base_stat
  };

  const level = formData.level;
  const nature = formData.nature;
  const evs = formData.evs;
  const ivs = formData.ivs;

  const calculated = {};

  // Fórmula CORRIGIDA para HP: (((2 * Base + IV + (EV/4)) * Level) / 100) + Level + 10
  // Math.floor em cada parte da fórmula
  calculated.hp = Math.floor(
    (Math.floor((2 * baseStats.hp + ivs.hp + Math.floor(evs.hp / 4)) * level) / 100) + level + 10
  );

  // Fórmula CORRETA para outros stats: (((2 * Base + IV + (EV/4)) * Level) / 100 + 5) * Nature
  const otherStats = ['atk', 'def', 'spa', 'spd', 'spe'];
  otherStats.forEach(stat => {
    const base = baseStats[stat];
    const ev = evs[stat];
    const iv = ivs[stat];
    const natureMod = natureModifiers[nature][stat] || 1;
    
    // Primeiro calcula o valor base sem natureza
    const baseValue = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5;
    // Aplica o modificador da natureza
    calculated[stat] = Math.floor(baseValue * natureMod);
  });

  setCalculatedStats(calculated);
};

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Validação para Mega e Gmax
    if (name === 'isMega' && checked) {
      setFormData(prev => ({ ...prev, isMega: true, isGmax: false }));
    } else if (name === 'isGmax' && checked) {
      setFormData(prev => ({ ...prev, isGmax: true, isMega: false }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handlePokemonSelect = (pokemon) => {
    setFormData(prev => ({
      ...prev,
      pokemon,
      nickname: pokemon ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1) : '',
      ability: '', // Reset ability when changing Pokémon
      isMega: false, // Reset forms when changing Pokémon
      isGmax: false
    }));
  };

  const handleItemSelect = (item) => {
    setFormData(prev => ({ ...prev, item }));
  };

  const handleMovesChange = (newMoves) => {
    setFormData(prev => ({ ...prev, moves: newMoves }));
  };

  const handleStatChange = (statType, stat, value) => {
    const max = statType === 'evs' ? (stat === 'total' ? 510 : 252) : 31;
    const numValue = Math.min(Math.max(parseInt(value) || 0, 0), max);
    
    // Verificar limite total de EVs
    if (statType === 'evs') {
      const currentTotal = Object.values(formData.evs).reduce((a, b) => a + b, 0);
      const otherStatsTotal = Object.entries(formData.evs)
        .filter(([key]) => key !== stat)
        .reduce((sum, [, val]) => sum + val, 0);
      
      if (otherStatsTotal + numValue > 510) {
        alert('Total de EVs não pode ultrapassar 510!');
        return;
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [statType]: {
        ...prev[statType],
        [stat]: numValue
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.pokemon) {
      alert('Por favor, selecione um Pokémon!');
      return;
    }

    // Validar EVs
    const totalEVs = Object.values(formData.evs).reduce((a, b) => a + b, 0);
    if (totalEVs > 510) {
      alert('Total de EVs não pode ultrapassar 510!');
      return;
    }

    // Validar moves (pelo menos 1)
    const validMoves = formData.moves.filter(move => move.trim() !== '');
    if (validMoves.length === 0) {
      alert('Adicione pelo menos 1 movimento!');
      return;
    }

    // Salvar no localStorage
    const savedCards = JSON.parse(localStorage.getItem('pokemonCards') || '[]');
    const newCard = {
      ...formData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      calculatedStats // Incluir stats calculados
    };
    
    savedCards.push(newCard);
    localStorage.setItem('pokemonCards', JSON.stringify(savedCards));
    
    // Limpar formulário
    setFormData({
      pokemon: null,
      nickname: '',
      level: 50,
      ability: '',
      nature: 'Hardy',
      item: null,
      moves: ['', '', '', ''],
      isShiny: false,
      isMega: false,
      isGmax: false,
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 }
    });
    
    alert('Card criado com sucesso! Redirecionando para a página de cards...');
    window.location.href = '/cards';
  };

  const totalEVs = Object.values(formData.evs).reduce((a, b) => a + b, 0);

  // Form data para passar ao PokemonSelector
  const selectedForms = useMemo(() => ({
    isShiny: formData.isShiny,
    isMega: formData.isMega,
    isGmax: formData.isGmax
  }), [formData.isShiny, formData.isMega, formData.isGmax]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8">
        <h2 className="text-3xl font-bold mb-2 text-center bg-gradient-to-r from-red-500 to-blue-500 bg-clip-text text-transparent">
          Criar Card Pokémon
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
          Preencha todos os campos para criar seu Pokémon personalizado
        </p>

        <div className="space-y-8">
          {/* 1. Selecionar Pokémon */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <PokemonSelector 
              onPokemonSelect={handlePokemonSelect} 
              selectedForms={selectedForms}
            />
          </div>

          {/* Calculadora de Stats */}
          {calculatedStats && formData.pokemon && (
            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
              <h3 className="text-xl font-bold mb-4 text-blue-800 dark:text-blue-300">
                📊 Stats Calculados (Level {formData.level})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Object.entries(calculatedStats).map(([stat, value]) => (
                  <div key={stat} className="bg-white dark:bg-gray-800 p-4 rounded-lg text-center shadow">
                    <div className="text-sm text-gray-500 dark:text-gray-400 uppercase mb-1">
                      {stat}
                    </div>
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {value}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Base: {formData.pokemon.stats[
                        stat === 'hp' ? 0 : 
                        stat === 'atk' ? 1 :
                        stat === 'def' ? 2 :
                        stat === 'spa' ? 3 :
                        stat === 'spd' ? 4 : 5
                      ].base_stat}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
                Nature: {formData.nature} | EVs: {totalEVs}/510
              </p>
            </div>
          )}

          {/* 2. Apelido */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <label className="block text-lg font-medium mb-4">
              2. Apelido (Opcional)
            </label>
            <input
              type="text"
              name="nickname"
              value={formData.nickname}
              onChange={handleInputChange}
              placeholder="Digite um apelido para seu Pokémon"
              className="w-full p-4 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all"
            />
          </div>

          {/* 3. Level */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <label className="block text-lg font-medium mb-6">
              3. Level: <span className="text-blue-600 dark:text-blue-400 font-bold text-2xl">{formData.level}</span>
            </label>
            
            <div className="relative pt-1">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Lv. 1</span>
                <span>Lv. 100</span>
              </div>
              
              <input
                type="range"
                name="level"
                min="1"
                max="100"
                value={formData.level}
                onChange={handleInputChange}
                className="w-full h-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>
          </div>

          {/* 4. Habilidade */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <label className="block text-lg font-medium mb-4">4. Habilidade</label>
            <select
              name="ability"
              value={formData.ability}
              onChange={handleInputChange}
              className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all"
              disabled={availableAbilities.length === 0}
            >
              <option value="">Selecione uma habilidade</option>
              {availableAbilities.map((ability, index) => (
                <option key={index} value={ability.originalName}>
                  {ability.name} {ability.isHidden && '(Oculta)'}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Nature */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <label className="block text-lg font-medium mb-4">5. Nature</label>
            <select
              name="nature"
              value={formData.nature}
              onChange={handleInputChange}
              className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all"
            >
              {natures.map(nature => (
                <option key={nature} value={nature}>{nature}</option>
              ))}
            </select>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {natureModifiers[formData.nature].atk > 1 && `Ataque ↑ `}
              {natureModifiers[formData.nature].atk < 1 && `Ataque ↓ `}
              {natureModifiers[formData.nature].def > 1 && `Defesa ↑ `}
              {natureModifiers[formData.nature].def < 1 && `Defesa ↓ `}
              {natureModifiers[formData.nature].spa > 1 && `Sp. Ataque ↑ `}
              {natureModifiers[formData.nature].spa < 1 && `Sp. Ataque ↓ `}
              {natureModifiers[formData.nature].spd > 1 && `Sp. Defesa ↑ `}
              {natureModifiers[formData.nature].spd < 1 && `Sp. Defesa ↓ `}
              {natureModifiers[formData.nature].spe > 1 && `Velocidade ↑ `}
              {natureModifiers[formData.nature].spe < 1 && `Velocidade ↓ `}
            </p>
          </div>

          {/* 6. Item */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <ItemSelector 
              selectedItem={formData.item}
              onItemSelect={handleItemSelect}
            />
          </div>

          {/* 7. Moves */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <MoveSelector
              pokemon={formData.pokemon}
              selectedMoves={formData.moves}
              onMovesChange={handleMovesChange}
            />
          </div>

          {/* 8-9. Formas Especiais */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <label className="block text-lg font-medium mb-4">Formas Especiais</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Shiny - sempre disponível */}
              <label className="flex items-center space-x-4 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-yellow-400 cursor-pointer transition-all has-checked:border-yellow-400 has-checked:bg-yellow-50 dark:has-checked:bg-yellow-900/20">
                <div className="relative">
                  <input
                    type="checkbox"
                    name="isShiny"
                    checked={formData.isShiny}
                    onChange={handleInputChange}
                    className="sr-only peer"
                  />
                  <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 rounded peer-checked:bg-yellow-400 peer-checked:border-yellow-400 flex items-center justify-center transition-all">
                    {formData.isShiny && <span className="text-white">✓</span>}
                  </div>
                </div>
                <div className="flex-1">
                  <span className="font-medium">✨ Shiny</span>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Versão colorida alternativa</p>
                </div>
              </label>

              {/* Mega Evolution - condicional */}
              {hasMega && (
                <label className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.isMega 
                    ? 'border-purple-400 bg-purple-50 dark:bg-purple-900/20' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-purple-400'
                } ${formData.isGmax ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="isMega"
                      checked={formData.isMega}
                      onChange={handleInputChange}
                      disabled={formData.isGmax}
                      className="sr-only peer"
                    />
                    <div className={`w-6 h-6 border-2 rounded flex items-center justify-center transition-all ${
                      formData.isMega 
                        ? 'bg-purple-400 border-purple-400' 
                        : 'border-gray-300 dark:border-gray-600'
                    } ${formData.isGmax ? 'opacity-50' : ''}`}>
                      {formData.isMega && <span className="text-white">✓</span>}
                    </div>
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">⚡ Mega</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Evolução Mega</p>
                    {formData.isGmax && (
                      <p className="text-xs text-red-500">Não compatível com Gmax</p>
                    )}
                  </div>
                </label>
              )}

              {/* Gigantamax - condicional */}
              {hasGmax && (
                <label className={`flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.isGmax 
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-red-400'
                } ${formData.isMega ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="isGmax"
                      checked={formData.isGmax}
                      onChange={handleInputChange}
                      disabled={formData.isMega}
                      className="sr-only peer"
                    />
                    <div className={`w-6 h-6 border-2 rounded flex items-center justify-center transition-all ${
                      formData.isGmax 
                        ? 'bg-red-400 border-red-400' 
                        : 'border-gray-300 dark:border-gray-600'
                    } ${formData.isMega ? 'opacity-50' : ''}`}>
                      {formData.isGmax && <span className="text-white">✓</span>}
                    </div>
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">🌟 Gigantamax</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Forma Gigantamax</p>
                    {formData.isMega && (
                      <p className="text-xs text-red-500">Não compatível com Mega</p>
                    )}
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* 10. EVs e IVs */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <label className="block text-lg font-medium mb-6">
              10. EVs & IVs
              <span className="text-sm font-normal text-gray-600 dark:text-gray-400 ml-2">
                (Total EVs: {totalEVs}/510)
              </span>
            </label>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* EVs */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg">EVs (Effort Values)</h3>
                {['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(stat => (
                  <div key={`ev-${stat}`} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium capitalize">{stat.toUpperCase()}</span>
                      <span className="font-bold">{formData.evs[stat]}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="252"
                      value={formData.evs[stat]}
                      onChange={(e) => handleStatChange('evs', stat, e.target.value)}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({
                    ...prev,
                    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }
                  }))}
                  className="w-full py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                >
                  Resetar EVs
                </button>
              </div>

              {/* IVs */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg">IVs (Individual Values)</h3>
                {['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(stat => (
                  <div key={`iv-${stat}`} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium capitalize">{stat.toUpperCase()}</span>
                      <span className={`font-bold ${
                        formData.ivs[stat] === 31 ? 'text-green-600 dark:text-green-400' : ''
                      }`}>
                        {formData.ivs[stat]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="31"
                      value={formData.ivs[stat]}
                      onChange={(e) => handleStatChange('ivs', stat, e.target.value)}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-green-500"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({
                    ...prev,
                    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 }
                  }))}
                  className="w-full py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                  Definir IVs Perfeitos (31)
                </button>
              </div>
            </div>
          </div>

          {/* Botão de Submit */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 text-white font-bold text-lg rounded-xl hover:opacity-90 hover:shadow-2xl transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!formData.pokemon}
            >
              {formData.pokemon ? (
                <>
                  🎴 Criar Card Pokémon - {formData.nickname || formData.pokemon.name.charAt(0).toUpperCase() + formData.pokemon.name.slice(1)}
                </>
              ) : (
                'Selecione um Pokémon primeiro'
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}