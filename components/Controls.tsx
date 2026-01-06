import React, { useState, useRef } from 'react';
import { DrinkType } from '../types';
import { 
  Coffee, CupSoda, Droplet, Plus, RotateCcw, Citrus, 
  Upload, X, Check, Save, Sparkles, Milk, Wine, Beer, Soup
} from 'lucide-react';

interface ControlsProps {
  onAdd: (amount: number, typeId: string) => void;
  onRemoveLast: () => void;
  customDrinks: DrinkType[];
  onAddCustomDrink: (drink: DrinkType) => void;
}

const DEFAULT_DRINKS: DrinkType[] = [
  { id: 'water', name: 'WATER', amount: 350, color: '#33C2E1', icon: 'droplet' },
  { id: 'green_tea', name: 'GREEN TEA', amount: 250, color: '#81C744', icon: 'cupsoda' },
  { id: 'coffee', name: 'COFFEE', amount: 250, color: '#A0522D', icon: 'coffee' },
  { id: 'juice', name: 'JUICE', amount: 300, color: '#FFA500', icon: 'citrus' },
];

const PRESET_ICONS = [
  { name: 'droplet', icon: Droplet },
  { name: 'coffee', icon: Coffee },
  { name: 'cupsoda', icon: CupSoda },
  { name: 'citrus', icon: Citrus },
  { name: 'milk', icon: Milk },
  { name: 'wine', icon: Wine },
  { name: 'beer', icon: Beer },
  { name: 'soup', icon: Soup },
];

const ICON_MAP: Record<string, React.FC<any>> = {
  'droplet': Droplet,
  'coffee': Coffee,
  'cupsoda': CupSoda,
  'citrus': Citrus,
  'milk': Milk,
  'wine': Wine,
  'beer': Beer,
  'soup': Soup,
};

export const Controls: React.FC<ControlsProps> = ({ onAdd, onRemoveLast, customDrinks, onAddCustomDrink }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUndoFeedback, setShowUndoFeedback] = useState(false);
  const [isUndoAnimating, setIsUndoAnimating] = useState(false);
  
  const [newDrinkName, setNewDrinkName] = useState('');
  const [newDrinkAmount, setNewDrinkAmount] = useState(250);
  const [newDrinkColor, setNewDrinkColor] = useState('#22d3ee');
  const [selectedIconName, setSelectedIconName] = useState('droplet');
  const [uploadedIcon, setUploadedIcon] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUndo = () => {
    onRemoveLast();
    setShowUndoFeedback(true);
    setIsUndoAnimating(true);
    setTimeout(() => setShowUndoFeedback(false), 2000);
    setTimeout(() => setIsUndoAnimating(false), 400);
  };

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 200 * 1024) {
        alert("Please use a smaller image (under 200KB) for the icon.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedIcon(reader.result as string);
        setSelectedIconName('uploaded');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCustomDrink = () => {
    if (!newDrinkName.trim()) return;
    const newDrink: DrinkType = {
      id: `custom_${Date.now()}`,
      name: newDrinkName.toUpperCase(),
      amount: newDrinkAmount,
      color: newDrinkColor,
      icon: uploadedIcon || selectedIconName,
      isCustom: true
    };
    onAddCustomDrink(newDrink);
    setShowAddModal(false);
    setNewDrinkName('');
    setUploadedIcon(null);
  };

  const renderIcon = (iconData: string, color: string, size = 36) => {
    if (iconData.startsWith('data:image')) {
      return (
        <img src={iconData} className="w-10 h-10 object-cover rounded-lg" alt="icon" />
      );
    }
    const IconComponent = ICON_MAP[iconData] || Droplet;
    return <IconComponent size={size} style={{ color: color }} className="fill-current" />;
  };

  const allDrinks = [...DEFAULT_DRINKS, ...customDrinks];

  return (
    <div className="w-full max-w-md mx-auto relative px-4">
      {/* Drink Selection Grid */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {allDrinks.map((drink) => (
          <div key={drink.id} className="flex flex-col items-center gap-2 group">
            <div className="relative w-full aspect-square">
              <button
                onClick={() => onAdd(drink.amount, drink.id)}
                className="w-full h-full rounded-[1.8rem] flex items-center justify-center transition-all duration-200 active:scale-95 hover:shadow-md border-none overflow-hidden"
                style={{ backgroundColor: `${drink.color}15` }}
              >
                {renderIcon(drink.icon, drink.color)}
              </button>
              
              {/* Plus Button Overlay - Outside the overflow:hidden container */}
              <div 
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center border-[3px] border-white shadow-sm pointer-events-none transition-transform group-hover:scale-110"
                style={{ backgroundColor: drink.color }}
              >
                <Plus size={16} className="text-white stroke-[3px]" />
              </div>
            </div>
            <span className="text-[10px] font-black text-slate-400 tracking-tight uppercase text-center truncate w-full px-1">
              {drink.name}
            </span>
          </div>
        ))}
        
        {/* Add New Custom Drink Button */}
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full aspect-square bg-slate-100/30 border-2 border-dashed border-slate-200 rounded-[1.8rem] flex items-center justify-center text-slate-300 transition-all hover:bg-white hover:border-cyan-200 hover:text-cyan-300 active:scale-95"
          >
            <Plus size={36} strokeWidth={2.5} />
          </button>
          <span className="text-[10px] font-black text-slate-300 tracking-tight uppercase">New Drink</span>
        </div>
      </div>
      
      {/* Bottom Actions Row */}
      <div className="flex items-center justify-center relative">
        <div className={`absolute -top-16 left-1/2 transform -translate-x-1/2 transition-all duration-500 pointer-events-none z-50 ${showUndoFeedback ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'}`}>
            <div className="bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-full shadow-xl flex items-center gap-3 border border-white/20">
                <RotateCcw size={14} className="text-red-400" />
                <span>Removed last drink</span>
            </div>
        </div>

        <button 
          onClick={handleUndo}
          className={`group flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-100 rounded-full shadow-sm hover:shadow-md active:scale-95 transition-all duration-200 ${isUndoAnimating ? 'ring-2 ring-cyan-200' : ''}`}
        >
          <RotateCcw size={14} className={`text-slate-400 transition-transform duration-500 ${isUndoAnimating ? '-rotate-180' : 'group-hover:-rotate-45'}`} />
          <span className="text-[11px] text-slate-500 font-black uppercase tracking-widest">Undo Last</span>
        </button>
      </div>

      {/* Custom Drink Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-24 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Custom Drink</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 bg-slate-50 rounded-full text-slate-400"><X size={20}/></button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Drink Name</label>
                <input 
                  type="text" 
                  value={newDrinkName}
                  onChange={(e) => setNewDrinkName(e.target.value)}
                  placeholder="E.G. ICED LATTE"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-base font-black text-slate-800 outline-none focus:border-cyan-300 transition-colors uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Amount (ML)</label>
                  <input 
                    type="number" 
                    value={newDrinkAmount}
                    onChange={(e) => setNewDrinkAmount(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-4 text-base font-black text-slate-800 outline-none focus:border-cyan-300 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Drink Color</label>
                  <div className="flex items-center gap-2 h-[58px] bg-slate-50 border-2 border-slate-100 rounded-2xl px-3">
                    <input 
                      type="color" 
                      value={newDrinkColor}
                      onChange={(e) => setNewDrinkColor(e.target.value)}
                      className="w-full h-8 bg-transparent cursor-pointer rounded-lg border-0"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Choose Icon</label>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[9px] font-black text-cyan-500 bg-cyan-50 px-3 py-1.5 rounded-full hover:bg-cyan-100 transition-colors uppercase tracking-widest flex items-center gap-1.5"
                  >
                    <Upload size={10} /> Upload Own
                  </button>
                  <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleIconUpload} />
                </div>
                
                <div className="grid grid-cols-4 gap-2.5 p-3 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                  {PRESET_ICONS.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => { setSelectedIconName(item.name); setUploadedIcon(null); }}
                      className={`aspect-square rounded-xl flex items-center justify-center transition-all ${
                        selectedIconName === item.name && !uploadedIcon 
                          ? 'bg-white shadow-md text-cyan-400 ring-2 ring-cyan-100' 
                          : 'text-slate-300 hover:text-slate-400'
                      }`}
                    >
                      <item.icon size={22} className={selectedIconName === item.name && !uploadedIcon ? 'fill-current' : ''} />
                    </button>
                  ))}
                  {uploadedIcon && (
                    <button
                      onClick={() => setSelectedIconName('uploaded')}
                      className="aspect-square rounded-xl overflow-hidden border-2 border-cyan-400 shadow-md ring-2 ring-cyan-100 p-1"
                    >
                      <img src={uploadedIcon} className="w-full h-full object-cover rounded-lg" alt="custom" />
                    </button>
                  )}
                </div>
              </div>

              <button 
                onClick={handleSaveCustomDrink}
                disabled={!newDrinkName.trim()}
                className="w-full py-4 bg-[#33C2E1] disabled:bg-slate-200 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl shadow-cyan-200 flex items-center justify-center gap-3 active:scale-95 transition-all mt-4"
              >
                <Save size={20} /> Create Custom Drink
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};