'use client';

import { useState, useRef, useEffect } from 'react';

// Sprites dos tipos Pokémon - URLs corrigidas
const TYPE_SPRITES = {
  normal: 'https://img.pokemondb.net/images/icons/type/normal.png',
  fire: 'https://img.pokemondb.net/images/icons/type/fire.png',
  water: 'https://img.pokemondb.net/images/icons/type/water.png',
  electric: 'https://img.pokemondb.net/images/icons/type/electric.png',
  grass: 'https://img.pokemondb.net/images/icons/type/grass.png',
  ice: 'https://img.pokemondb.net/images/icons/type/ice.png',
  fighting: 'https://img.pokemondb.net/images/icons/type/fighting.png',
  poison: 'https://img.pokemondb.net/images/icons/type/poison.png',
  ground: 'https://img.pokemondb.net/images/icons/type/ground.png',
  flying: 'https://img.pokemondb.net/images/icons/type/flying.png',
  psychic: 'https://img.pokemondb.net/images/icons/type/psychic.png',
  bug: 'https://img.pokemondb.net/images/icons/type/bug.png',
  rock: 'https://img.pokemondb.net/images/icons/type/rock.png',
  ghost: 'https://img.pokemondb.net/images/icons/type/ghost.png',
  dragon: 'https://img.pokemondb.net/images/icons/type/dragon.png',
  dark: 'https://img.pokemondb.net/images/icons/type/dark.png',
  steel: 'https://img.pokemondb.net/images/icons/type/steel.png',
  fairy: 'https://img.pokemondb.net/images/icons/type/fairy.png',
};

// Sprites alternativos caso os principais não carreguem
const TYPE_SPRITES_ALT = {
  normal: 'https://archives.bulbagarden.net/media/upload/0/0f/NormalIC_SV.png',
  fire: 'https://archives.bulbagarden.net/media/upload/9/9f/FireIC_SV.png',
  water: 'https://archives.bulbagarden.net/media/upload/8/80/WaterIC_SV.png',
  electric: 'https://archives.bulbagarden.net/media/upload/e/e3/ElectricIC_SV.png',
  grass: 'https://archives.bulbagarden.net/media/upload/a/a5/GrassIC_SV.png',
  ice: 'https://archives.bulbagarden.net/media/upload/8/83/IceIC_SV.png',
  fighting: 'https://archives.bulbagarden.net/media/upload/9/9b/FightingIC_SV.png',
  poison: 'https://archives.bulbagarden.net/media/upload/8/82/PoisonIC_SV.png',
  ground: 'https://archives.bulbagarden.net/media/upload/8/87/GroundIC_SV.png',
  flying: 'https://archives.bulbagarden.net/media/upload/b/b5/FlyingIC_SV.png',
  psychic: 'https://archives.bulbagarden.net/media/upload/f/f8/PsychicIC_SV.png',
  bug: 'https://archives.bulbagarden.net/media/upload/b/bd/BugIC_SV.png',
  rock: 'https://archives.bulbagarden.net/media/upload/e/e6/RockIC_SV.png',
  ghost: 'https://archives.bulbagarden.net/media/upload/0/01/GhostIC_SV.png',
  dragon: 'https://archives.bulbagarden.net/media/upload/7/70/DragonIC_SV.png',
  dark: 'https://archives.bulbagarden.net/media/upload/0/09/DarkIC_SV.png',
  steel: 'https://archives.bulbagarden.net/media/upload/0/0f/SteelIC_SV.png',
  fairy: 'https://archives.bulbagarden.net/media/upload/3/31/FairyIC_SV.png',
};

export default function PokemonCard({ card, onDelete, onImageChange, onToggleFavorite }) {
  const [showDetails, setShowDetails] = useState(false);
  const [isChangingImage, setIsChangingImage] = useState(false);
  const [typeSpriteUrls, setTypeSpriteUrls] = useState({});
  const [moveSpriteUrls, setMoveSpriteUrls] = useState({});
  const fileInputRef = useRef(null);

  if (!card.pokemon) return null;

  const totalEVs = Object.values(card.evs).reduce((a, b) => a + b, 0);
  const totalIVs = Object.values(card.ivs).reduce((a, b) => a + b, 0);

  // Obter cores do tipo primário para o header
  const getPrimaryTypeColor = () => {
    if (card.pokemon.types && card.pokemon.types.length > 0) {
      return getTypeColor(card.pokemon.types[0].type.name);
    }
    return '#777';
  };

  const getSecondaryTypeColor = () => {
    if (card.pokemon.types && card.pokemon.types.length > 1) {
      return getTypeColor(card.pokemon.types[1].type.name);
    }
    return getPrimaryTypeColor();
  };

  // Obter o sprite do Pokémon (com opção de imagem customizada)
  const getPokemonImage = () => {
    if (card.customImage) {
      return card.customImage;
    }
    
    if (card.isShiny && card.pokemon.sprites.front_shiny) {
      return card.pokemon.sprites.front_shiny;
    }
    return card.pokemon.sprites.front_default || '/pokemon-placeholder.png';
  };

  // Obter o sprite do item
  const getItemSprite = () => {
    if (card.item?.sprite) {
      return card.item.sprite;
    }
    return null;
  };

  // Obter sprite do tipo do movimento
  const getMoveTypeSprite = (moveName) => {
    // Tenta primeiro da cache local
    if (moveSpriteUrls[moveName]) {
      return moveSpriteUrls[moveName];
    }
    
    const move = card.moveDetails?.find(m => m.displayName === moveName);
    if (move && move.type) {
      return TYPE_SPRITES[move.type] || TYPE_SPRITES.normal;
    }
    
    // Fallback baseado no nome do movimento
    const moveLower = moveName.toLowerCase();
    if (moveLower.includes('fire') || moveLower.includes('flame') || moveLower.includes('blaze')) return TYPE_SPRITES.fire;
    if (moveLower.includes('water') || moveLower.includes('aqua') || moveLower.includes('surf')) return TYPE_SPRITES.water;
    if (moveLower.includes('electric') || moveLower.includes('thunder') || moveLower.includes('bolt')) return TYPE_SPRITES.electric;
    if (moveLower.includes('grass') || moveLower.includes('leaf') || moveLower.includes('vine')) return TYPE_SPRITES.grass;
    if (moveLower.includes('ice') || moveLower.includes('frost') || moveLower.includes('freeze')) return TYPE_SPRITES.ice;
    if (moveLower.includes('psychic') || moveLower.includes('mind') || moveLower.includes('psy')) return TYPE_SPRITES.psychic;
    if (moveLower.includes('dark') || moveLower.includes('night') || moveLower.includes('shadow')) return TYPE_SPRITES.dark;
    if (moveLower.includes('ghost') || moveLower.includes('spook')) return TYPE_SPRITES.ghost;
    if (moveLower.includes('dragon')) return TYPE_SPRITES.dragon;
    if (moveLower.includes('fairy')) return TYPE_SPRITES.fairy;
    if (moveLower.includes('fighting') || moveLower.includes('punch') || moveLower.includes('kick')) return TYPE_SPRITES.fighting;
    if (moveLower.includes('steel')) return TYPE_SPRITES.steel;
    if (moveLower.includes('bug')) return TYPE_SPRITES.bug;
    if (moveLower.includes('rock') || moveLower.includes('stone')) return TYPE_SPRITES.rock;
    if (moveLower.includes('ground')) return TYPE_SPRITES.ground;
    if (moveLower.includes('poison')) return TYPE_SPRITES.poison;
    if (moveLower.includes('flying')) return TYPE_SPRITES.flying;
    if (moveLower.includes('normal')) return TYPE_SPRITES.normal;
    
    return TYPE_SPRITES.normal;
  };

  // Verificar se sprite carrega
  const testSprite = (url, altUrl, cacheKey, isMove = false) => {
    const img = new Image();
    img.src = url;
    
    img.onload = () => {
      if (isMove) {
        setMoveSpriteUrls(prev => ({ ...prev, [cacheKey]: url }));
      } else {
        setTypeSpriteUrls(prev => ({ ...prev, [cacheKey]: url }));
      }
    };
    
    img.onerror = () => {
      // Tenta alternativa
      if (isMove) {
        setMoveSpriteUrls(prev => ({ ...prev, [cacheKey]: altUrl || TYPE_SPRITES.normal }));
      } else {
        setTypeSpriteUrls(prev => ({ ...prev, [cacheKey]: altUrl || TYPE_SPRITES_ALT.normal }));
      }
    };
  };

  // Carregar sprites
  useEffect(() => {
    // Carregar sprites dos tipos do Pokémon
    if (card.pokemon?.types) {
      card.pokemon.types.forEach(type => {
        const typeName = type.type.name;
        testSprite(TYPE_SPRITES[typeName], TYPE_SPRITES_ALT[typeName], typeName, false);
      });
    }

    // Carregar sprites dos movimentos
    if (card.moves) {
      card.moves.forEach(move => {
        if (move) {
          const spriteUrl = getMoveTypeSprite(move);
          testSprite(spriteUrl, TYPE_SPRITES_ALT.normal, move, true);
        }
      });
    }
  }, [card]);

  // Obter cor suave para fundo baseado no tipo
  const getMoveBgColor = (moveName) => {
    const move = card.moveDetails?.find(m => m.displayName === moveName);
    if (move && move.type) {
      const typeColor = getTypeColor(move.type);
      return `${typeColor}15`;
    }
    
    const moveLower = moveName.toLowerCase();
    if (moveLower.includes('fire') || moveLower.includes('flame') || moveLower.includes('blaze')) return '#F0803015';
    if (moveLower.includes('water') || moveLower.includes('aqua') || moveLower.includes('surf')) return '#6890F015';
    if (moveLower.includes('electric') || moveLower.includes('thunder') || moveLower.includes('bolt')) return '#F8D03015';
    if (moveLower.includes('grass') || moveLower.includes('leaf') || moveLower.includes('vine')) return '#78C85015';
    if (moveLower.includes('ice') || moveLower.includes('frost') || moveLower.includes('freeze')) return '#98D8D815';
    if (moveLower.includes('psychic') || moveLower.includes('mind') || moveLower.includes('psy')) return '#F8588815';
    if (moveLower.includes('dark') || moveLower.includes('night') || moveLower.includes('shadow')) return '#70584815';
    if (moveLower.includes('ghost') || moveLower.includes('spook')) return '#70589815';
    if (moveLower.includes('dragon')) return '#7038F815';
    if (moveLower.includes('fairy')) return '#EE99AC15';
    if (moveLower.includes('fighting') || moveLower.includes('punch') || moveLower.includes('kick')) return '#C0302815';
    if (moveLower.includes('steel')) return '#B8B8D015';
    if (moveLower.includes('bug')) return '#A8B82015';
    if (moveLower.includes('rock') || moveLower.includes('stone')) return '#B8A03815';
    if (moveLower.includes('ground')) return '#E0C06815';
    if (moveLower.includes('poison')) return '#A040A015';
    if (moveLower.includes('flying')) return '#A890F015';
    if (moveLower.includes('normal')) return '#A8A87815';
    
    return '#77777715';
  };

  const statNames = {
    hp: 'HP',
    atk: 'Ataque',
    def: 'Defesa',
    spa: 'Sp. Ataque',
    spd: 'Sp. Defesa',
    spe: 'Velocidade'
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
      alert('Por favor, selecione um arquivo de imagem.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target.result;
      if (onImageChange) {
        onImageChange(card.id, imageUrl);
      }
      setIsChangingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleImageClick = () => {
    if (isChangingImage) {
      fileInputRef.current.click();
    } else {
      setIsChangingImage(true);
    }
  };

  const handleFavoriteClick = () => {
    if (onToggleFavorite) {
      onToggleFavorite(card.id);
    }
  };

  // Obter nome do Pokémon
  const pokemonName = card.pokemon.name.charAt(0).toUpperCase() + card.pokemon.name.slice(1);
  const hasNickname = card.nickname && card.nickname.trim() !== '' && card.nickname !== pokemonName;

  return (
    <div className="relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-2xl">
      {/* Header */}
      <div 
        className="relative h-28 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${getPrimaryTypeColor()}, ${getSecondaryTypeColor()})`
        }}
      >
        {/* Efeito de brilho no header */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-gray-900 to-transparent"></div>
        
        {/* Conteúdo do Header */}
        <div className="relative h-full flex items-center justify-between px-6">
          {/* Lado esquerdo: Favorito e Level/Nature */}
          <div className="flex flex-col items-start space-y-2">
            {/* Botão de Favoritar */}
            <button
              onClick={handleFavoriteClick}
              className={`w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all ${
                card.favorite 
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-white' 
                  : 'bg-white/20 backdrop-blur-sm text-white/80 hover:bg-white/30'
              }`}
              title={card.favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              {card.favorite ? '★' : '☆'}
            </button>
            
            {/* Level e Nature */}
            <div className="text-white drop-shadow">
              <div className="font-bold text-lg">Lv. {card.level}</div>
              <div className="text-sm text-white/80">{card.nature}</div>
            </div>
          </div>

          {/* Lado direito: Nome do Pokémon e Apelido */}
          <div className="text-right max-w-md">
            <h2 className="text-2xl font-bold text-white drop-shadow-lg line-clamp-1">
              {pokemonName}
            </h2>
            {hasNickname && (
              <p className="text-white/90 drop-shadow text-sm mt-1">
                "{card.nickname}"
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Corpo do card */}
      <div className="p-6">
        {/* Pokémon Image com opção de trocar */}
        <div className="relative -mt-16 mb-6 flex justify-center">
          <div className="relative group">
            {/* Container circular com máscara */}
            <div className="w-48 h-48 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 p-4 shadow-2xl overflow-hidden">
              <img
                src={getPokemonImage()}
                alt={pokemonName}
                className="w-full h-full object-cover object-center rounded-full"
              />
            </div>
            
            {/* Overlay para trocar imagem */}
            <div className="absolute inset-0 flex items-center justify-center rounded-full">
              <button
                onClick={handleImageClick}
                className={`${
                  isChangingImage 
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700' 
                    : 'bg-gradient-to-r from-black/70 to-black/50 hover:from-black/80 hover:to-black/60'
                } text-white p-4 rounded-full shadow-xl transition-all duration-300 opacity-0 group-hover:opacity-100 hover:opacity-100 backdrop-blur-sm`}
                title={isChangingImage ? "Clique para selecionar imagem" : "Trocar imagem"}
              >
                {isChangingImage ? (
                  <span className="text-sm font-medium">📷 Selecionar</span>
                ) : (
                  <span className="text-lg">🔄</span>
                )}
              </button>
            </div>

            {/* Input de arquivo oculto */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Se estiver em modo de trocar imagem, mostra mensagem */}
        {isChangingImage && (
          <div className="text-center mb-4 p-3 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl border border-blue-200 dark:border-blue-700">
            <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">
              📸 Clique na imagem ou no botão para selecionar uma nova imagem da sua galeria
            </p>
            <p className="text-xs text-blue-500/80 dark:text-blue-400/80 mt-1">
              A imagem será ajustada automaticamente ao círculo
            </p>
          </div>
        )}

        {/* Tipos do Pokémon (abaixo da imagem como antes) */}
        <div className="flex gap-2 justify-center mb-6">
          {card.pokemon.types.map(type => {
            const typeName = type.type.name;
            const spriteUrl = typeSpriteUrls[typeName] || TYPE_SPRITES[typeName] || TYPE_SPRITES_ALT[typeName];
            
            return (
              <span
                key={typeName}
                className="px-4 py-2 rounded-full text-white text-sm font-bold shadow-lg flex items-center gap-2"
                style={{
                  backgroundColor: getTypeColor(typeName)
                }}
              >
                {spriteUrl && (
                  <img 
                    src={spriteUrl} 
                    alt={typeName}
                    className="w-5 h-5"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                    }}
                  />
                )}
                {typeName.toUpperCase()}
              </span>
            );
          })}
        </div>

        {/* Info Grid - Habilidade e Item */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-gray-500 dark:text-gray-400">Habilidade</span>
            </div>
            <p className="font-bold text-gray-800 dark:text-gray-200 truncate">
              {card.ability || 'Nenhuma'}
            </p>
          </div>
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-gray-500 dark:text-gray-400">Item</span>
            </div>
            <div className="flex items-center gap-2">
              {getItemSprite() && (
                <img
                  src={getItemSprite()}
                  alt={card.item?.displayName}
                  className="w-6 h-6 object-contain"
                />
              )}
              <p className="font-bold text-gray-800 dark:text-gray-200 truncate">
                {card.item?.displayName || 'Nenhum'}
              </p>
            </div>
          </div>
        </div>

        {/* Moves com sprites de tipo */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <span>📜</span>
              <span>Movimentos</span>
            </h4>
            <span className="text-xs bg-gradient-to-r from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded">
              {card.moves.filter(m => m).length}/4
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {card.moves.map((move, index) => {
              if (!move) {
                return (
                  <div 
                    key={index} 
                    className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 p-3 rounded-lg text-center text-sm text-gray-400 border border-gray-200 dark:border-gray-700 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{index + 1}.</span>
                      <span className="text-sm">Vazio</span>
                    </div>
                    <div className="w-6 h-6"></div>
                  </div>
                );
              }

              const spriteUrl = moveSpriteUrls[move] || getMoveTypeSprite(move);
              
              return (
                <div 
                  key={index} 
                  className="p-3 rounded-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-lg cursor-pointer flex items-center justify-between"
                  style={{
                    backgroundColor: getMoveBgColor(move)
                  }}
                  title={move}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 flex-shrink-0">
                      {index + 1}.
                    </span>
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                      {move}
                    </span>
                  </div>
                  <div className="flex-shrink-0 ml-2">
                    {spriteUrl && (
                      <img 
                        src={spriteUrl} 
                        alt="Tipo" 
                        className="w-6 h-6"
                        title={`Tipo: ${move}`}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stats Summary */}
        <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <span>📊</span>
              <span>Status</span>
            </h4>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-sm bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 px-3 py-1 rounded-lg transition-all duration-300 flex items-center gap-1"
            >
              {showDetails ? 'Ver menos ▲' : 'Ver detalhes ▼'}
            </button>
          </div>

          {!showDetails ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm text-gray-500 dark:text-gray-400">EVs</p>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {totalEVs}/510
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min((totalEVs / 510) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm text-gray-500 dark:text-gray-400">IVs</p>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {totalIVs}/186
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${(totalIVs / 186) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-fadeIn">
              {/* Stats calculados */}
              {card.calculatedStats && (
                <div>
                  <h5 className="font-medium mb-2 text-gray-700 dark:text-gray-300">Stats Finais</h5>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(card.calculatedStats).map(([stat, value]) => (
                      <div key={stat} className="flex justify-between items-center bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                        <span className="text-sm text-gray-700 dark:text-gray-300">{statNames[stat]}</span>
                        <span className="font-bold text-gray-800 dark:text-white">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EVs detalhados */}
              <div>
                <h5 className="font-medium mb-2 text-gray-700 dark:text-gray-300">EVs Detalhados</h5>
                <div className="space-y-1">
                  {Object.entries(card.evs).map(([stat, value]) => (
                    <div key={`ev-${stat}`} className="flex items-center">
                      <span className="w-16 text-sm text-gray-500 dark:text-gray-400">
                        {stat.toUpperCase()}
                      </span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mx-2">
                        <div 
                          className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${Math.min((value / 252) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <span className="w-8 text-right font-medium text-gray-700 dark:text-gray-300">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* IVs detalhados */}
              <div>
                <h5 className="font-medium mb-2 text-gray-700 dark:text-gray-300">IVs Detalhados</h5>
                <div className="space-y-1">
                  {Object.entries(card.ivs).map(([stat, value]) => (
                    <div key={`iv-${stat}`} className="flex items-center">
                      <span className="w-16 text-sm text-gray-500 dark:text-gray-400">
                        {stat.toUpperCase()}
                      </span>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mx-2">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${(value / 31) * 100}%` }}
                        ></div>
                      </div>
                      <span className={`w-8 text-right font-medium ${
                        value === 31 
                          ? 'text-gradient bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent' 
                          : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer do card com botões de editar/excluir */}
      <div className="px-6 py-4 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 border-t border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <span className="text-gray-500 dark:text-gray-400 text-sm">
            Criado em {new Date(card.createdAt).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            })}
          </span>
          
          <div className="flex items-center gap-4">
            {/* Ícones de status */}
            <div className="flex gap-2">
              {card.isShiny && (
                <span className="text-yellow-500" title="Shiny">✨</span>
              )}
              {card.isMega && (
                <span className="text-purple-500" title="Mega">⚡</span>
              )}
              {card.isGmax && (
                <span className="text-red-500" title="Gigantamax">🌟</span>
              )}
              {card.favorite && (
                <span className="text-yellow-500" title="Favorito">★</span>
              )}
            </div>
            
            {/* Botões de ação */}
            <div className="flex gap-2 border-l border-gray-300 dark:border-gray-700 pl-4">
              <button
                onClick={() => window.location.href = `/criar-card?edit=${card.id}`}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-2 rounded-lg shadow transition-all w-10 h-10 flex items-center justify-center"
                title="Editar card"
              >
                <span className="text-lg">✏️</span>
              </button>
              <button
                onClick={() => onDelete && onDelete(card.id)}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-2 rounded-lg shadow transition-all w-10 h-10 flex items-center justify-center"
                title="Excluir card"
              >
                <span className="text-lg">🗑️</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getTypeColor(type) {
  const colors = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    electric: '#F8D030',
    grass: '#78C850',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC'
  };
  return colors[type] || '#777';
}