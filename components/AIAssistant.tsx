
import React, { useState, useRef } from 'react';
import { InventoryItem } from '../types';
import { analyzeInventoryWithAI, analyzeInventoryPhoto } from '../services/geminiService';
import { Sparkles, Send, Bot, User, Camera, Loader2, Image as ImageIcon } from 'lucide-react';

interface AIAssistantProps {
  inventory: InventoryItem[];
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ inventory }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: '¡Hola! Soy tu asistente de repostería inteligente. Puedo ayudarte a predecir qué hornear hoy basándome en tu stock, optimizar tus compras o incluso analizar fotos de tus suministros. ¿En qué puedo ayudarte?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsg = inputValue.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await analyzeInventoryWithAI(inventory, userMsg);
      setMessages(prev => [...prev, { role: 'ai', content: response || 'No pude procesar tu solicitud.' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Hubo un error contactando a la IA.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: 'Analizando foto de inventario...' }]);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result?.toString().split(',')[1];
        if (base64) {
          const result = await analyzeInventoryPhoto(base64);
          const formattedResult = result.items.map((item: any) => `${item.name}: ${item.estimated_quantity}`).join('\n');
          setMessages(prev => [...prev, { 
            role: 'ai', 
            content: `He analizado la imagen y detectado los siguientes artículos:\n\n${formattedResult}\n\n¿Quieres que los agregue al inventario?` 
          }]);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
       setMessages(prev => [...prev, { role: 'ai', content: 'Error procesando la imagen.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] max-w-4xl mx-auto">
      <div className="bg-white rounded-t-3xl p-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 shadow-inner">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="font-bold text-gray-800">IA Repostera</h2>
            <p className="text-xs text-emerald-500 flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
              En línea ahora
            </p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([{ role: 'ai', content: 'Chat reiniciado. ¿En qué puedo ayudarte?' }])}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          Limpiar
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
              msg.role === 'user' 
                ? 'bg-pink-500 text-white rounded-tr-none' 
                : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'
            }`}>
              <div className="flex items-center gap-2 mb-1 opacity-70 text-[10px] uppercase font-bold tracking-widest">
                {msg.role === 'user' ? <User size={12} /> : <Sparkles size={12} />}
                {msg.role === 'user' ? 'Tú' : 'Asistente IA'}
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <Loader2 className="animate-spin text-pink-500" size={18} />
              <span className="text-sm text-gray-500 italic">Analizando el horno...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white rounded-b-3xl border-t border-gray-100 shadow-lg">
        <div className="flex items-center gap-2">
          <input 
            type="file" 
            accept="image/*" 
            hidden 
            ref={fileInputRef} 
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 transition-all hover:text-pink-500"
            title="Analizar Foto"
          >
            <Camera size={20} />
          </button>
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Pregunta a la IA..."
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-pink-200 outline-none transition-all"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
          </div>
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className={`p-3 rounded-xl shadow-md transition-all ${
              !inputValue.trim() || isLoading 
                ? 'bg-gray-100 text-gray-300' 
                : 'bg-pink-500 text-white hover:bg-pink-600 active:scale-95'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setInputValue('¿Qué debería hornear hoy con lo que tengo?')}
            className="px-3 py-1.5 bg-pink-50 text-pink-600 rounded-lg text-xs font-semibold border border-pink-100 whitespace-nowrap"
          >
            💡 ¿Qué hornear hoy?
          </button>
          <button 
            onClick={() => setInputValue('Genera una lista de compras basada en el stock bajo')}
            className="px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-xs font-semibold border border-amber-100 whitespace-nowrap"
          >
            🛒 Lista de compras
          </button>
          <button 
            onClick={() => setInputValue('¿Cómo puedo reducir desperdicios?')}
            className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold border border-blue-100 whitespace-nowrap"
          >
            ♻️ Reducir desperdicios
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
