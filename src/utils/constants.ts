// Device presets
export const DEVICES = [
  { label: 'iPhone SE', width: 375, height: 667 },
  { label: 'iPhone 12-16', width: 390, height: 844 },
  { label: 'iPhone 16 Pro', width: 402, height: 874 },
  { label: 'iPhone 16 Pro Max', width: 430, height: 932 },
  { label: 'Android Compacto', width: 360, height: 800 },
  { label: 'Android Médio', width: 412, height: 915 },
  { label: 'Tablet', width: 768, height: 1024 },
  { label: 'Desktop', width: 1280, height: 800 },
  { label: 'Personalizado', width: 0, height: 0 },
];

// AI Providers
export const AI_PROVIDERS = [
  { id: 'claude', name: 'Claude (Anthropic)', icon: '🧠' },
  { id: 'gpt4', name: 'GPT-4 (OpenAI)', icon: '🤖' },
  { id: 'gemini', name: 'Gemini (Google)', icon: '✨' },
  { id: 'llama', name: 'Llama (Meta)', icon: '🦙' },
];

// Code Examples
export const EXAMPLES = [
  {
    name: 'Dashboard Cripto (Interativo)',
    code: `import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Activity, Wallet, Bell, Menu, User, ChevronLeft } from 'lucide-react';

// Dados Fictícios
const COINS = [
  { id: 1, name: 'Bitcoin', symbol: 'BTC', price: 215450.20, change: 2.4, desc: 'O ouro digital. A primeira criptomoeda descentralizada.' },
  { id: 2, name: 'Ethereum', symbol: 'ETH', price: 12280.50, change: -1.2, desc: 'Plataforma descentralizada para contratos inteligentes.' },
  { id: 3, name: 'Solana', symbol: 'SOL', price: 498.40, change: 5.6, desc: 'Blockchain de alto desempenho e baixas taxas.' },
  { id: 4, name: 'Cardano', symbol: 'ADA', price: 2.55, change: 0.8, desc: 'Plataforma blockchain orientada por pesquisa científica.' },
];

export default function CryptoApp() {
  const [screen, setScreen] = useState('home'); // home, detail
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [balance, setBalance] = useState(74520.50);

  const openCoin = (coin) => {
    setSelectedCoin(coin);
    setScreen('detail');
  };

  const goBack = () => {
    setScreen('home');
    setSelectedCoin(null);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans overflow-hidden flex flex-col relative">
      
      {/* TELA: HOME */}
      <div className={\`flex-1 flex flex-col transition-transform duration-300 \${screen === 'home' ? 'translate-x-0' : '-translate-x-full absolute inset-0'}\`}>
        {/* Header */}
        <nav className="flex items-center justify-between p-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold">T</div>
             <div>
               <h1 className="font-bold text-lg">TsX Crypto</h1>
               <p className="text-xs text-gray-400">Olá, Investidor!</p>
             </div>
          </div>
          <div className="flex gap-4">
            <button className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"><Bell className="w-5 h-5" /></button>
          </div>
        </nav>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto pb-24 px-6 no-scrollbar">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-6 shadow-2xl mb-8 active:scale-95 transition-transform">
             <div className="absolute top-0 right-0 p-4 opacity-20"><Wallet className="w-32 h-32" /></div>
             <p className="text-blue-100 font-medium mb-1">Saldo Total</p>
             <h2 className="text-4xl font-bold mb-4">R$ {balance.toLocaleString()}</h2>
             <div className="flex gap-3">
               <button className="flex-1 py-3 bg-white/20 backdrop-blur rounded-xl font-semibold hover:bg-white/30 transition">Depositar</button>
             </div>
          </div>

          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-bold text-xl">Mercado Hoje</h3>
            <span className="text-sm text-blue-400 font-medium cursor-pointer">Ver Tudo</span>
          </div>

          <div className="space-y-4">
            {COINS.map((coin) => (
               <button key={coin.id} onClick={() => openCoin(coin)} className="w-full bg-gray-800/50 p-4 rounded-2xl flex items-center justify-between border border-gray-700/50 backdrop-blur-sm hover:bg-gray-800 transition text-left group">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-full bg-gray-700 group-hover:bg-blue-600 transition-colors flex items-center justify-center text-xl font-bold">
                        {coin.symbol[0]}
                     </div>
                     <div>
                        <h4 className="font-bold">{coin.name}</h4>
                        <p className="text-xs text-gray-400">{coin.symbol}</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <h4 className="font-bold">R$ {coin.price.toLocaleString()}</h4>
                     <div className={\`flex items-center justify-end gap-1 text-xs font-semibold \${coin.change >= 0 ? 'text-green-400' : 'text-red-400'}\`}>
                        {coin.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {Math.abs(coin.change)}%
                     </div>
                  </div>
               </button>
            ))}
          </div>
        </div>

        {/* Bottom Nav */}
        <div className="absolute bottom-6 left-6 right-6 h-16 bg-gray-800/90 backdrop-blur-md rounded-2xl border border-gray-700/50 flex items-center justify-around px-2 shadow-2xl z-20">
           {['home', 'market', 'trade', 'wallet'].map((tab) => (
             <button key={tab} onClick={() => setActiveTab(tab)} className={\`p-3 rounded-xl transition-all duration-300 \${activeTab === tab ? 'bg-blue-600 text-white shadow-lg -translate-y-2' : 'text-gray-400 hover:text-white'}\`}>
               {tab === 'home' && <Activity className="w-6 h-6" />}
               {tab === 'market' && <ArrowUpRight className="w-6 h-6" />}
               {tab === 'trade' && <Wallet className="w-6 h-6" />}
               {tab === 'wallet' && <User className="w-6 h-6" />}
             </button>
           ))}
        </div>
      </div>

      {/* TELA: DETALHES */}
      <div className={\`absolute inset-0 bg-gray-900 flex flex-col transition-transform duration-300 \${screen === 'detail' ? 'translate-x-0' : 'translate-x-full'}\`}>
         {selectedCoin && (
           <>
             <div className="p-6 pb-2 flex items-center gap-4">
                <button onClick={goBack} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700"><ChevronLeft className="w-6 h-6" /></button>
                <h2 className="text-xl font-bold">{selectedCoin.name}</h2>
             </div>
             
             <div className="flex-1 p-6 overflow-y-auto">
                <div className="flex justify-center my-8 relative">
                   <div className="absolute inset-0 bg-blue-500 blur-[80px] opacity-20 rounded-full"></div>
                   <div className="w-32 h-32 bg-gray-800 rounded-full flex items-center justify-center text-4xl border-4 border-gray-700 z-10 font-bold shadow-2xl">
                      {selectedCoin.symbol}
                   </div>
                </div>

                <div className="text-center mb-8">
                   <h1 className="text-4xl font-bold mb-2">R$ {selectedCoin.price.toLocaleString()}</h1>
                   <span className={\`px-3 py-1 rounded-full text-sm font-bold \${selectedCoin.change >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}\`}>
                      {selectedCoin.change >= 0 ? '+' : ''}{selectedCoin.change}% (24h)
                   </span>
                </div>

                <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50 mb-6">
                   <h3 className="font-bold mb-2 text-gray-300">Sobre</h3>
                   <p className="text-gray-400 leading-relaxed">{selectedCoin.desc}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <button className="py-4 bg-green-500 hover:bg-green-600 rounded-xl font-bold text-lg shadow-lg shadow-green-500/20 transition">Comprar</button>
                   <button className="py-4 bg-red-500 hover:bg-red-600 rounded-xl font-bold text-lg shadow-lg shadow-red-500/20 transition">Vender</button>
                </div>
             </div>
           </>
         )}
      </div>

    </div>
  );
}`
  },
  {
    name: 'Delivery App (Navegável)',
    code: `import React, { useState } from 'react';
import { ShoppingBag, Star, Clock, Minus, Plus, Search, ChevronLeft, MapPin } from 'lucide-react';

const BURGERS = [
  { id: 1, name: 'TsX Supremo', price: 28.50, rating: 4.8, time: '25-30', img: '🍔', desc: 'Duas carnes suculentas, cheddar derretido, bacon crocante salada fresca e molho especial da casa.' },
  { id: 2, name: 'Bacon Master', price: 32.90, rating: 4.9, time: '30-45', img: '🥓', desc: 'Para os amantes de bacon! Caminha de bacon no pão brioche com queijo gouda.' },
  { id: 3, name: 'Veggie Green', price: 24.00, rating: 4.5, time: '20-25', img: '🥗', desc: 'Hambúrguer de grão de bico, rúcula, tomate seco e molho de iogurte.' },
];

export default function FoodApp() {
  const [screen, setScreen] = useState('home'); // home, detail, cart
  const [activeItem, setActiveItem] = useState(null);
  const [cart, setCart] = useState([]);

  const addToCart = (id) => {
    setCart(prev => {
      const exist = prev.find(i => i.id === id);
      if (exist) return prev.map(i => i.id === id ? {...i, qty: i.qty + 1} : i);
      return [...prev, { id, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.map(i => i.id === id ? {...i, qty: Math.max(0, i.qty - 1)} : i).filter(i => i.qty > 0));
  };

  const getQty = (id) => cart.find(i => i.id === id)?.qty || 0;
  const total = cart.reduce((acc, item) => {
    const burger = BURGERS.find(b => b.id === item.id);
    return acc + (burger ? burger.price * item.qty : 0);
  }, 0);

  const openDetail = (item) => {
    setActiveItem(item);
    setScreen('detail');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans relative overflow-hidden">
      
      {/* TELA: HOME */}
      <div className={\`flex-1 flex flex-col transition-transform duration-300 \${screen === 'home' ? 'translate-x-0' : '-translate-x-20 opacity-0 pointer-events-none absolute inset-0'}\`}>
         <div className="p-6 pb-2">
            <div className="flex justify-between items-center mb-6">
               <div className="flex items-center gap-2 text-gray-800">
                  <MapPin className="w-5 h-5 text-orange-500" /> 
                  <span className="font-bold text-sm">Av. Paulista, 1000</span>
               </div>
               <div className="flex gap-4">
                  <button onClick={() => setScreen('cart')} className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center shadow-lg relative">
                    <ShoppingBag className="w-5 h-5" />
                    {cart.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center">{cart.reduce((a,b)=>a+b.qty,0)}</span>}
                  </button>
               </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 w-3/4 leading-tight mb-6">Você está com <span className="text-orange-500">Fome</span> de quê?</h1>
            
            <div className="relative">
               <input className="w-full bg-white p-4 rounded-xl shadow-sm text-sm border-none outline-none pl-12" placeholder="Buscar lanches..." />
               <Search className="absolute left-4 top-4 text-gray-400 w-5 h-5" />
            </div>
         </div>

         <div className="flex gap-4 overflow-x-auto px-6 py-4 no-scrollbar">
            {['Tudo', 'Lanches', 'Pizza', 'Bebidas'].map((cat, i) => (
              <button key={cat} className={\`px-6 py-3 rounded-full text-sm font-semibold whitespace-nowrap \${i === 1 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'bg-white text-gray-500'}\`}>
                {cat}
              </button>
            ))}
         </div>

         <div className="flex-1 overflow-y-auto px-6 pb-2">
            <h2 className="font-bold text-xl mb-4">Populares</h2>
            <div className="grid grid-cols-1 gap-6 pb-8">
               {BURGERS.map(item => (
                 <button key={item.id} onClick={() => openDetail(item)} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex gap-4 text-left group hover:scale-[1.02] transition-transform">
                    <div className="w-24 h-24 bg-orange-100 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0 group-hover:rotate-12 transition-transform">
                       {item.img}
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                       <div>
                         <h3 className="font-bold text-lg text-gray-800">{item.name}</h3>
                         <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-500 fill-yellow-500" /> {item.rating}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {item.time} min</span>
                         </div>
                       </div>
                       <div className="flex justify-between items-end">
                          <span className="font-bold text-lg">R$ {item.price.toFixed(2)}</span>
                          <div className="w-8 h-8 bg-black text-white rounded-lg flex items-center justify-center font-bold text-lg">+</div>
                       </div>
                    </div>
                 </button>
               ))}
            </div>
         </div>
      </div>

      {/* TELA: DETALHES DO PRODUTO */}
      <div className={\`absolute inset-0 bg-white flex flex-col transition-all duration-300 \${screen === 'detail' ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}\`}>
         {activeItem && (
            <>
              <div className="h-1/2 bg-orange-100 rounded-b-[50px] relative flex items-center justify-center overflow-visible">
                 <button onClick={() => setScreen('home')} className="absolute top-6 left-6 p-3 bg-white rounded-full shadow-lg z-20"><ChevronLeft/></button>
                 {/* ANIMATION FIX: Added animate-bounce and style for duration */}
                 <div className="text-[12rem] animate-bounce filter drop-shadow-2xl" style={{ animationDuration: '3s' }}>{activeItem.img}</div>
              </div>
              <div className="flex-1 p-8 flex flex-col">
                 <div className="flex justify-between items-start mb-2">
                    <h1 className="text-3xl font-bold text-gray-800">{activeItem.name}</h1>
                    <span className="px-3 py-1 bg-green-100 text-green-700 font-bold rounded-lg text-sm">R$ {activeItem.price.toFixed(2)}</span>
                 </div>
                 <div className="flex gap-4 text-sm text-gray-500 mb-6 font-medium">
                     <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> {activeItem.rating}</span>
                     <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {activeItem.time} min</span>
                 </div>
                 <p className="text-gray-500 text-sm leading-relaxed mb-8 flex-1">
                    {activeItem.desc}
                 </p>
                 
                 <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 bg-gray-100 rounded-2xl p-2 px-4">
                       <button onClick={() => removeFromCart(activeItem.id)} className="w-8 h-8 flex items-center justify-center font-bold text-xl hover:bg-gray-200 rounded-lg transition">-</button>
                       <span className="font-bold text-lg">{getQty(activeItem.id)}</span>
                       <button onClick={() => addToCart(activeItem.id)} className="w-8 h-8 flex items-center justify-center font-bold text-xl hover:bg-gray-200 rounded-lg transition">+</button>
                    </div>
                    <button onClick={() => setScreen('home')} className="flex-1 py-4 bg-black text-white rounded-2xl font-bold shadow-xl hover:bg-gray-800 transition">
                       Adicionar
                    </button>
                 </div>
              </div>
            </>
         )}
      </div>

      {/* TELA: CARRINHO */}
      <div className={\`absolute inset-0 bg-white flex flex-col transition-all duration-300 \${screen === 'cart' ? 'translate-x-0' : 'translate-x-full'}\`}>
         <div className="p-6 border-b border-gray-100 flex items-center gap-4">
            <button onClick={() => setScreen('home')} className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft/></button>
            <h1 className="text-xl font-bold">Seu Pedido</h1>
         </div>
         <div className="flex-1 overflow-y-auto p-6">
            {cart.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
                  <p>Seu carrinho está vazio</p>
               </div>
            ) : (
                <div className="space-y-6">
                   {cart.map(item => {
                      const product = BURGERS.find(b => b.id === item.id);
                      return (
                         <div key={item.id} className="flex gap-4 items-center">
                            <div className="w-20 h-20 bg-gray-100 rounded-xl flex items-center justify-center text-3xl">{product.img}</div>
                            <div className="flex-1">
                               <h3 className="font-bold">{product.name}</h3>
                               <p className="text-sm font-semibold text-gray-500">R$ {product.price.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-3">
                               <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">-</button>
                               <span className="font-bold">{item.qty}</span>
                               <button onClick={() => addToCart(item.id)} className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center">+</button>
                            </div>
                         </div>
                      );
                   })}
                </div>
            )}
         </div>
         {cart.length > 0 && (
             <div className="p-6 border-t border-gray-100 bg-gray-50">
                <div className="flex justify-between mb-4">
                   <span className="text-gray-500">Total</span>
                   <span className="font-bold text-2xl">R$ {total.toFixed(2)}</span>
                </div>
                <button className="w-full py-4 bg-orange-500 text-white font-bold rounded-2xl shadow-lg hover:bg-orange-600 transition">
                   Finalizar Pedido
                </button>
             </div>
         )}
      </div>

    </div>
  );
}`
  },
  {
    name: 'Perfil Social (Glassmorphism)',
    code: `import React, { useState } from 'react';
import { Camera, MapPin, Grid, Heart, MessageCircle, Settings, Share, Check, X } from 'lucide-react';

export default function SocialApp() {
  const [isFollowing, setIsFollowing] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);

  // Images List
  const photos = [
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80',
    'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&q=80',
    'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=400&q=80',
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&q=80',
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=400&q=80',
    'https://images.unsplash.com/photo-1561736778-92e52a7769ef?w=400&q=80',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80'
  ];

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center text-white font-sans relative">
      <div className="min-h-screen bg-black/40 backdrop-blur-sm flex flex-col">
        {/* Profile Header */}
        <div className="pt-12 px-6 flex justify-between items-center">
           <h2 className="font-bold text-lg cursor-pointer">@amandacodes</h2>
           <button className="p-2 bg-white/20 backdrop-blur rounded-full hover:bg-white/30 transition"><Settings className="w-5 h-5" /></button>
        </div>

        {/* User Info */}
        <div className="px-6 mt-8 flex flex-col items-center animate-fade-in-up">
           <div className="w-28 h-28 rounded-full border-4 border-white/30 p-1 mb-4 shadow-2xl relative group cursor-pointer">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop" className="w-full h-full rounded-full object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-blue-500 rounded-full border-4 border-black/50 flex items-center justify-center text-xs">✓</div>
           </div>
           <h1 className="text-2xl font-bold">Amanda Dev</h1>
           <p className="text-white/70 text-sm mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> São Paulo, Brasil</p>
           
           <p className="text-center mt-4 text-white/90 text-sm leading-relaxed max-w-xs">
              Criando interfaces incríveis com React & Tailwind. 
              Fundadora do TsX Studio. 🎨✨
           </p>

           {/* Stats */}
           <div className="flex justify-between w-full max-w-xs mt-8 px-4 py-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <div className="text-center cursor-pointer hover:bg-white/5 rounded-lg p-1 transition">
                 <div className="font-bold text-lg">1.2k</div>
                 <div className="text-xs text-white/60">Posts</div>
              </div>
              <div className="text-center border-x border-white/10 w-full cursor-pointer hover:bg-white/5 rounded-lg p-1 transition">
                 <div className="font-bold text-lg">45.5k</div>
                 <div className="text-xs text-white/60">Seguidores</div>
              </div>
              <div className="text-center cursor-pointer hover:bg-white/5 rounded-lg p-1 transition">
                 <div className="font-bold text-lg">342</div>
                 <div className="text-xs text-white/60">Seguindo</div>
              </div>
           </div>

           {/* Actions */}
           <div className="flex gap-4 mt-6 w-full max-w-xs">
              <button 
                onClick={() => setIsFollowing(!isFollowing)}
                className={\`flex-1 py-3 rounded-xl font-semibold shadow-lg transition flex items-center justify-center gap-2 \${isFollowing ? 'bg-white text-black hover:bg-gray-100' : 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/30'}\`}
              >
                  {isFollowing ? (
                      <>Seguindo <Check className="w-4 h-4" /></>
                  ) : (
                      'Seguir'
                  )}
              </button>
              <button className="flex-1 py-3 bg-white/10 hover:bg-white/20 backdrop-blur rounded-xl font-semibold border border-white/20 transition">Mensagem</button>
           </div>
        </div>

        {/* Gallery Section */}
        <div className="flex-1 bg-white rounded-t-[40px] mt-8 overflow-hidden animate-slide-up">
           <div className="flex justify-around border-b border-gray-100 p-2">
              <button className="p-3 border-b-2 border-black text-black"><Grid className="w-6 h-6" /></button>
              <button className="p-3 text-gray-400 hover:text-red-500 transition"><Heart className="w-6 h-6" /></button>
           </div>
           
           <div className="grid grid-cols-3 gap-0.5 overflow-y-auto h-full pb-24">
              {photos.map((src, i) => (
                 <button key={i} onClick={() => setActivePhoto(src)} className="aspect-square relative group cursor-pointer overflow-hidden border-none p-0">
                    <img src={src} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white font-bold text-sm">
                       <Heart className="w-4 h-4 fill-white" /> {(Math.random() * 5).toFixed(1)}k
                    </div>
                 </button>
              ))}
           </div>
        </div>
      </div>

      {/* Lightbox / Zoom Modal */}
      {activePhoto && (
         <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur flex items-center justify-center animate-fade-in" onClick={() => setActivePhoto(null)}>
            <img src={activePhoto} className="max-w-[90%] max-h-[80%] rounded-lg shadow-2xl animate-scale-in" />
            <button className="absolute top-4 right-4 p-2 bg-white/20 rounded-full text-white"><X className="w-6 h-6" /></button>
         </div>
      )}
    </div>
  );
}`
  }
];