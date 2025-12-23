import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PokemonForm from '@/components/PokemonForm';

export default function CriarCardPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
              Criar Card Pokémon
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Preencha o formulário abaixo para criar seu card Pokémon personalizado
            </p>
          </div>
          
          <PokemonForm />
        </div>
      </main>
      
      <Footer />
    </div>
  );
}