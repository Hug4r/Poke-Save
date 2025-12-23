import ThemeToggle from './ThemeToggle';

export default function Header() {
  return (
    <header className="w-full border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm">
      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 md:space-x-4">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full shadow-lg flex items-center justify-center">
              <span className="text-white text-xs md:text-sm font-bold">P</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
              Bem vindo ao Poke-save
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}