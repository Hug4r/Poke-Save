'use client';

import { useState, useEffect } from 'react';

export default function ItemSelector({ selectedItem, onItemSelect }) {
  const [showModal, setShowModal] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchItems = async () => {
      try {
        // Itens mais comuns em batalha competitiva
        const itemList = [
          'life-orb', 'choice-band', 'choice-scarf', 'choice-specs',
          'leftovers', 'assault-vest', 'focus-sash', 'heavy-duty-boots',
          'rocky-helmet', 'black-sludge', 'expert-belt', 'weakness-policy',
          'lum-berry', 'sitrus-berry', 'figy-berry', 'aguav-berry',
          'toxic-orb', 'flame-orb', 'air-balloon', 'eject-button',
          'red-card', 'safety-goggles', 'terrain-extender', 'light-clay',
          'eviolite', 'quick-claw', 'scope-lens', 'muscle-band',
          'wise-glasses', 'zoom-lens', 'wide-lens', 'bright-powder'
        ];

        const itemsData = await Promise.all(
          itemList.map(async (itemName) => {
            try {
              const response = await fetch(`https://pokeapi.co/api/v2/item/${itemName}/`);
              const data = await response.json();
              return {
                name: data.name,
                displayName: data.names.find(n => n.language.name === 'en')?.name || data.name,
                sprite: data.sprites.default,
                cost: data.cost,
                category: data.category.name
              };
            } catch (error) {
              return null;
            }
          })
        );

        setItems(itemsData.filter(item => item !== null));
        setLoading(false);
      } catch (error) {
        console.error('Erro ao carregar itens:', error);
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  const filteredItems = items.filter(item =>
    item.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="mb-6">
        <label className="block text-lg font-medium mb-2">6. Item</label>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="w-full p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-4">
            {selectedItem ? (
              <>
                <img
                  src={selectedItem.sprite}
                  alt={selectedItem.displayName}
                  className="w-8 h-8 object-contain"
                />
                <span className="font-medium">{selectedItem.displayName}</span>
              </>
            ) : (
              <>
                <div className="w-8 h-8 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded">
                  <span className="text-gray-400">?</span>
                </div>
                <span className="text-gray-500 dark:text-gray-400">Clique para selecionar um item</span>
              </>
            )}
          </div>
          <span className="text-gray-400 group-hover:text-blue-500">▼</span>
        </button>
      </div>

      {/* Modal de Seleção de Itens */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
            {/* Header do Modal */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold">Selecionar Item</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  ✕
                </button>
              </div>
              
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar item..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  🔍
                </div>
              </div>
            </div>

            {/* Lista de Itens */}
            <div className="p-4 overflow-y-auto max-h-[50vh]">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Carregando itens...</p>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum item encontrado
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <button
                    onClick={() => {
                      onItemSelect(null);
                      setShowModal(false);
                    }}
                    className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all flex flex-col items-center justify-center h-full"
                  >
                    <div className="w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full mb-3">
                      <span className="text-2xl">❌</span>
                    </div>
                    <span className="font-medium">Nenhum Item</span>
                  </button>

                  {filteredItems.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => {
                        onItemSelect(item);
                        setShowModal(false);
                      }}
                      className={`p-4 border-2 rounded-xl hover:scale-[1.02] transition-all flex flex-col items-center ${
                        selectedItem?.name === item.name
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-400'
                      }`}
                    >
                      <img
                        src={item.sprite}
                        alt={item.displayName}
                        className="w-12 h-12 object-contain mb-3"
                      />
                      <span className="font-medium text-center text-sm">
                        {item.displayName}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {item.category.replace('-', ' ')}
                      </span>
                      {item.cost > 0 && (
                        <span className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                          ₽{item.cost}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer do Modal */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {filteredItems.length} itens encontrados
                </span>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}