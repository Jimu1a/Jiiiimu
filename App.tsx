import React, { useState, useMemo } from 'react';
import { Search, Filter, Camera, Heart, Zap, Image as ImageIcon, Sun, Smile } from 'lucide-react';
import { CATEGORIES, MOCK_IMAGES } from './constants';
import { ImageItem } from './types';
import { ImageModal } from './components/ImageModal';

const App: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filter Logic
  const filteredImages = useMemo(() => {
    return MOCK_IMAGES.filter(img => {
      const matchesSearch = img.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            img.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || img.category === selectedCategory;
      const matchesSubcategory = !selectedSubcategory || img.subcategory === selectedSubcategory;
      
      return matchesSearch && matchesCategory && matchesSubcategory;
    });
  }, [searchQuery, selectedCategory, selectedSubcategory]);

  const activeCategoryData = CATEGORIES.find(c => c.id === selectedCategory);

  const getCategoryIcon = (id: string) => {
      switch(id) {
          case 'expression': return <Smile size={18} />;
          case 'action': return <Zap size={18} />;
          case 'tone': return <Camera size={18} />;
          case 'scene': return <ImageIcon size={18} />;
          case 'environment': return <Sun size={18} />;
          default: return <Filter size={18} />;
      }
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => { setSelectedCategory('all'); setSelectedSubcategory(null); }}>
              <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">
                P
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">PetLens<span className="text-blue-600">AI</span></span>
            </div>

            {/* Desktop Search */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-full leading-5 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all sm:text-sm"
                  placeholder="Search interactions, scenes, moods..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600">
                <Filter size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="border-t border-slate-100 bg-white overflow-x-auto no-scrollbar">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-6 h-12 items-center">
              <button
                onClick={() => { setSelectedCategory('all'); setSelectedSubcategory(null); }}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === 'all' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                All
              </button>
              {CATEGORIES.map(category => (
                <button
                  key={category.id}
                  onClick={() => { setSelectedCategory(category.id); setSelectedSubcategory(null); }}
                  className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === category.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                  {getCategoryIcon(category.id)}
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Search (Conditional) */}
      {mobileMenuOpen && (
        <div className="md:hidden p-4 bg-white border-b border-slate-200">
          <input
            type="text"
            className="block w-full pl-3 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-blue-500"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Subcategories */}
        {activeCategoryData && (
            <div className="mb-8 animate-fade-in-down">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Refine by {activeCategoryData.name}</h2>
                <div className="flex flex-wrap gap-2">
                    {activeCategoryData.subcategories.map(sub => (
                        <button
                            key={sub}
                            onClick={() => setSelectedSubcategory(selectedSubcategory === sub ? null : sub)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${selectedSubcategory === sub ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
                        >
                            {sub}
                        </button>
                    ))}
                </div>
            </div>
        )}

        {/* Gallery Grid */}
        {filteredImages.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            {filteredImages.map((image) => (
              <div 
                key={image.id} 
                className="group relative break-inside-avoid rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                onClick={() => setSelectedImage(image)}
              >
                <img 
                  src={image.url} 
                  alt={image.title} 
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <h3 className="text-white font-medium text-lg truncate">{image.title}</h3>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-white/80 text-xs bg-white/20 backdrop-blur-sm px-2 py-1 rounded-md">{image.subcategory}</span>
                    <div className="flex items-center text-white/90 gap-1 text-xs">
                        <Heart size={14} className="fill-white" />
                        {image.likes}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Search size={48} className="mb-4 opacity-20" />
            <p className="text-lg">No images found matching your criteria.</p>
            <button 
                onClick={() => {setSearchQuery(''); setSelectedCategory('all'); setSelectedSubcategory(null);}} 
                className="mt-4 text-blue-600 hover:underline"
            >
                Clear Filters
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-slate-500 text-sm mb-2">PetLens AI © 2024</p>
            <p className="text-slate-400 text-xs">Powered by Google Gemini 2.5 Flash Image Model</p>
        </div>
      </footer>

      {/* Modal */}
      {selectedImage && (
        <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
      )}
    </div>
  );
};

export default App;