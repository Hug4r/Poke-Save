'use client';

import { useState } from 'react';

export default function ButtonGrid() {
  const [hovered, setHovered] = useState(null);

  const buttons = [
    {
      id: 'pokedex',
      title: 'Pokédex',
      icon: '📖',
      color: 'from-red-500 to-pink-500',
      textColor: 'text-gray-800 dark:text-white',
      description: 'Explore todos os Pokémon'
    },
    {
      id: 'equipe',
      title: 'Equipe',
      icon: '👥',
      color: 'from-blue-500 to-cyan-500',
      textColor: 'text-gray-800 dark:text-white',
      description: 'Monte sua equipe Pokémon'
    },
    {
    id: 'cards',
    title: 'Criar Card',
    icon: '🎴',
    color: 'from-purple-500 to-pink-500',
    description: 'Crie cards Pokémon personalizados',
    link: '/criar-card'
  },
  {
    id: 'ver-cards',
    title: 'Ver Cards',
    icon: '📋',
    color: 'from-green-500 to-teal-500',
    description: 'Visualize seus cards criados',
    link: '/cards'
  }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
      {buttons.map((button) => (
        <button
          key={button.id}
          onClick={() => button.link && (window.location.href = button.link)}
          onMouseEnter={() => setHovered(button.id)}
          onMouseLeave={() => setHovered(null)}
          className="group relative overflow-hidden rounded-xl md:rounded-2xl p-6 md:p-8 bg-white dark:bg-gray-800 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 md:hover:-translate-y-2 border border-gray-100 dark:border-gray-700"
        >
          {/* Background gradient effect */}
          <div className={`absolute inset-0 bg-gradient-to-br ${button.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
          
          {/* Content */}
          <div className="relative z-10">
            <div className="flex flex-col items-center">
              <div className={`p-3 md:p-4 rounded-full bg-gradient-to-br ${button.color} mb-4 md:mb-6 shadow-lg`}>
                <span className="text-2xl md:text-3xl">{button.icon}</span>
              </div>
              
              <h3 className={`text-xl md:text-2xl font-bold ${button.textColor} mb-2 md:mb-3`}>
                {button.title}
              </h3>
              
              <p className="text-gray-700 dark:text-gray-300 text-center text-sm md:text-base">
                {button.description}
              </p>
              
              {/* Animated border */}
              <div className="mt-4 md:mt-6 w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-gray-400 dark:via-gray-600 to-transparent transform transition-all duration-300 group-hover:w-28 md:group-hover:w-32"></div>
            </div>
          </div>
          
          {/* Hover effect */}
          {hovered === button.id && (
            <div className="absolute inset-0 border-2 border-transparent bg-gradient-to-br from-white/20 dark:from-gray-800/20 to-transparent"></div>
          )}
        </button>
      ))}
    </div>
  );
}