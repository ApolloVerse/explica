/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  FileText, 
  Upload, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  MessageSquare, 
  Send, 
  Loader2,
  X,
  FileSearch,
  BookOpen,
  Scale,
  Stethoscope,
  ChevronLeft,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { analyzeDocument, askQuestion } from './services/geminiService';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

type Tab = 'analysis' | 'chat';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('analysis');
  const [isMobile, setIsMobile] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Simple responsive check
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setAnalysis(null);
      setMessages([]);
      setError(null);
      setActiveTab('analysis');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt']
    },
    multiple: false
  });

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        const result = await analyzeDocument(base64, file.type);
        setAnalysis(result || "Não foi possível analisar o documento.");
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setError("Ocorreu um erro ao analisar o documento. Tente novamente.");
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !analysis || chatLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const response = await askQuestion(analysis, userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response || "Desculpe, não consegui processar sua pergunta." }]);
      
      // Auto-scroll after a delay for DOM to update
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Erro ao buscar resposta. Verifique sua conexão." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setAnalysis(null);
    setMessages([]);
    setError(null);
    setActiveTab('analysis');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 md:py-4 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="bg-emerald-600 p-1.5 md:p-2 rounded-lg shrink-0">
              <FileSearch className="text-white w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight leading-tight">ExplicaFácil</h1>
              <p className="hidden md:block text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Simplificador de Documentos</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {file && (
              <button 
                onClick={reset}
                className="text-xs md:text-sm font-semibold text-slate-500 hover:text-red-600 flex items-center gap-1.5 transition-all bg-slate-100 hover:bg-red-50 px-3 py-1.5 rounded-full"
              >
                <X className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="hidden xs:inline">Novo Arquivo</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {!analysis ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-10 max-w-4xl mx-auto w-full">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8 md:mb-12"
            >
              <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight leading-tight">
                Documentos difíceis,<br/>
                <span className="text-emerald-600">explicados em segundos.</span>
              </h2>
              <p className="text-slate-600 max-w-lg mx-auto text-sm md:text-base">Contratos, exames, bulas e jurídicos traduzidos para linguagem simples por inteligência artificial.</p>
            </motion.div>

            <div className="w-full max-w-2xl">
              <div 
                {...getRootProps()} 
                className={`w-full aspect-video md:aspect-[16/9] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 transition-all cursor-pointer shadow-sm
                  ${isDragActive ? 'border-emerald-500 bg-emerald-50 scale-[1.02]' : 'border-slate-300 bg-white hover:border-emerald-400 hover:bg-slate-50/50'}`}
              >
                <input {...getInputProps()} />
                <div className={`p-4 md:p-6 rounded-full transition-colors ${isDragActive ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                  <Upload className={`w-8 h-8 md:w-10 md:h-10 ${isDragActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                </div>
                <div className="text-center px-4">
                  <p className="font-bold text-slate-900 text-sm md:text-base">
                    {file ? file.name : 'Escolha um arquivo ou arraste aqui'}
                  </p>
                  <p className="text-xs text-slate-400 font-medium mt-1">PDF • JPG • PNG • TXT</p>
                </div>
              </div>

              {file && !loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex justify-center mt-8 px-2"
                >
                  <button
                    onClick={handleAnalyze}
                    className="w-full md:w-auto bg-emerald-600 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-200/50 hover:bg-emerald-700 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-3"
                  >
                    Analisar Agora <Search className="w-5 h-5" />
                  </button>
                </motion.div>
              )}

              {loading && (
                <div className="mt-10 flex flex-col items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
                  <div className="text-center">
                    <p className="text-slate-900 font-bold">Processando seu documento</p>
                    <p className="text-xs text-slate-500 mt-1">Nossa IA está lendo e traduzindo o conteúdo...</p>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm font-semibold">{error}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-12 md:mt-16 w-full max-w-3xl">
              {[
                { icon: Scale, label: 'Contratos', color: 'bg-indigo-50 text-indigo-600', desc: 'Cláusulas e multas' },
                { icon: Stethoscope, label: 'Exames', color: 'bg-rose-50 text-rose-600', desc: 'Resultados médicos' },
                { icon: BookOpen, label: 'Bulas', color: 'bg-amber-50 text-amber-600', desc: 'Uso e alertas' },
                { icon: LayoutDashboard, label: 'Docs', color: 'bg-emerald-50 text-emerald-600', desc: 'Contas e termos' },
              ].map((item, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col items-center text-center gap-2 shadow-sm transition-transform hover:scale-[1.03]">
                  <div className={`p-2.5 rounded-xl ${item.color}`}>
                    <item.icon className="w-5 h-5 md:w-6 md:h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-tight">{item.label}</h4>
                    <p className="hidden md:block text-[10px] text-slate-400 mt-0.5 leading-none">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full lg:p-6 gap-6 relative">
            {/* Mobile Tab Switcher */}
            {isMobile && (
              <div className="flex bg-white border-b border-slate-200 sticky top-0 z-10 w-full">
                <button 
                  onClick={() => setActiveTab('analysis')}
                  className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
                    activeTab === 'analysis' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'
                  }`}
                >
                  <FileText className="w-4 h-4" /> Explicação
                </button>
                <button 
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
                    activeTab === 'chat' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" /> Perguntar {messages.length > 0 && <span className="bg-emerald-100 text-emerald-600 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">{messages.length}</span>}
                </button>
              </div>
            )}

            <div className={`flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 ${isMobile ? 'p-4' : ''}`}>
              {/* Analysis Panel - Visible on desktop always, or when active tab on mobile */}
              <motion.div 
                initial={false}
                animate={!isMobile || activeTab === 'analysis' ? { display: 'flex', opacity: 1, scale: 1 } : { display: 'none', opacity: 0, scale: 0.95 }}
                className="lg:col-span-8 flex flex-col gap-6"
              >
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 lg:overflow-y-auto lg:max-h-[calc(100vh-10rem)] custom-scrollbar">
                  <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-6">
                    <div className="bg-emerald-50 p-2 rounded-xl">
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Análise Concluída</h2>
                      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{file?.name}</p>
                    </div>
                  </div>
                  
                  <div className="markdown-body prose prose-slate max-w-none prose-headings:tracking-tight">
                    <Markdown>{analysis}</Markdown>
                  </div>
                </div>
              </motion.div>

              {/* Q&A Panel - Visible on desktop always, or when active tab on mobile */}
              <motion.div 
                initial={false}
                animate={!isMobile || activeTab === 'chat' ? { display: 'flex', opacity: 1, scale: 1 } : { display: 'none', opacity: 0, scale: 0.95 }}
                className="lg:col-span-4 flex flex-col h-full lg:max-h-[calc(100vh-10rem)]"
              >
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-bold text-slate-900">Dúvidas?</h3>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-1 rounded-md">Chat IA</span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar bg-white">
                    {messages.length === 0 && (
                      <div className="my-auto text-center py-8 px-4">
                        <div className="bg-emerald-50 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 rotate-3">
                          <BookOpen className="w-8 h-8 text-emerald-600" />
                        </div>
                        <h4 className="font-bold text-slate-900 mb-2">Alguma dúvida específica?</h4>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-[200px] mx-auto">
                          Pergunte sobre multas, prazos, dosagens ou qualquer termo que ainda pareça difícil.
                        </p>
                      </div>
                    )}
                    
                    <AnimatePresence initial={false}>
                      {messages.map((msg, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[90%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                            msg.role === 'user' 
                              ? 'bg-emerald-600 text-white rounded-tr-none' 
                              : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/50'
                          }`}>
                            {msg.content}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-1.5 shadow-sm border border-slate-100">
                          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Escreva sua pergunta..."
                        className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm placeholder:text-slate-400"
                      />
                      <button
                        type="submit"
                        disabled={!input.trim() || chatLoading}
                        className="p-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 shadow-lg shadow-emerald-200/50 transition-all flex items-center justify-center"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="py-4 text-center px-6 flex flex-col items-center gap-1">
        <p className="text-[10px] md:text-xs text-slate-400 font-medium">As informações são geradas por IA e devem ser conferidas com o documento original.</p>
        <span className="text-[9px] text-slate-300 font-mono tracking-widest uppercase">v1.2.0 stable</span>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
        @media (max-width: 640px) {
          .xs\\:inline { display: inline !important; }
        }
      `}</style>
    </div>
  );
}
