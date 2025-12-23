import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ButtonGrid from '@/components/ButtonGrid';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-12">
        <div>
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-block p-1 bg-gradient-to-r from-red-500 via-blue-500 to-yellow-500 rounded-full mb-6 animate-pulse">
              <div className="bg-white dark:bg-gray-900 rounded-full p-2 transition-colors duration-300">
                <div className="w-24 h-24 bg-gradient-to-br from-red-500 via-blue-400 to-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-4xl">⚡</span>
                </div>
              </div>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 dark:text-white mb-4 transition-colors duration-300">
              Explore o Mundo Pokémon
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors duration-300">
              Selecione uma das opções abaixo para começar sua jornada
            </p>
          </div>

          {/* Main Content */}
          <ButtonGrid />

          {/* Decorative Elements */}
          <div className="mt-20 text-center">
            <div className="inline-flex items-center space-x-4 text-gray-400 dark:text-gray-500 transition-colors duration-300">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
            <p className="mt-4 text-gray-500 dark:text-gray-400 transition-colors duration-300">
              Mais recursos em breve...
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}