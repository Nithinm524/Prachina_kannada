import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Bot, Send, Sparkles, User, Loader2, FileText } from 'lucide-react';
import type { SavedDocument, Language } from '../types/inscription';
import { getCopy } from '../data/translations';
import { postDocumentChatApi } from '../services/apiClient';
import {
  CinematicReveal,
  GoldRuleDraw,
  HERITAGE_EASE,
  MUSEUM_SPRING,
} from './motion/HeritageMotion';

interface DocumentChatWorkspaceProps {
  document: SavedDocument;
  language: Language;
  onBack: () => void;
  onNotify?: (text: string, type?: 'success' | 'info' | 'error') => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export function DocumentChatWorkspace({
  document,
  language,
  onBack,
  onNotify,
}: DocumentChatWorkspaceProps) {
  const copy = getCopy(language);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      text:
        language === 'kn'
          ? `ನಮಸ್ಕಾರ! ಶಾಸನ ದಾಖಲೆ "${document.fileName}" ಕುರಿತು ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಲು ನಾನು ಸಿದ್ಧನಿದ್ದೇನೆ. (ಉದಾಹರಣೆಗೆ: "ಈ ಶಾಸನದ ಕಾಲಾವಧಿ ಯಾವುದು?", "ಪಠ್ಯದ 3 ನೇ ಸಾಲಿನ ಅರ್ಥವೇನು?")`
          : `Greetings! I am your Epigraphic Assistant. I am ready to answer your questions about inscription document "${document.fileName}". (e.g., "What is the script period estimate?", "Explain the meaning of line 3.")`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);

  const docId = document.backendDocId || document.id;

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const query = inputQuery.trim();
    if (!query || isSending) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsSending(true);

    try {
      const data = await postDocumentChatApi(docId, query);
      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      // Fallback local response if backend chat fails or doc is offline
      const fallbackMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text:
          language === 'kn'
            ? 'ಕ್ಷಮಿಸಿ, AI ನೆರವಿಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಪಠ್ಯ ಹಾಗೂ ಅನುವಾದ ನೋಡಿ.'
            : 'Unable to reach backend AI chat service. Please review the extracted transcription and translation panels.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      onNotify?.('Failed to get AI response.', 'error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: HERITAGE_EASE }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#292821]"
    >
      {/* Top Header */}
      <CinematicReveal
        variant="curtain"
        className="flex items-center justify-between border-b border-[#C49A45]/30 pb-4"
      >
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="p-2 rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#713B36] hover:bg-[#E8D7B8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
              {language === 'kn' ? 'ದಾಖಲೆ ಸಂವಾದ ಕಾರ್ಯಸ್ಥಳ' : 'Document Q&A Workspace'}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#292821] mt-0.5 truncate max-w-xl">
              {document.fileName}
            </h2>
            <GoldRuleDraw className="h-0.5 w-16 mt-1 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#496B50] bg-[#496B50]/12 border border-[#496B50]/30 px-3 py-1.5 rounded-lg">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{document.recognition.scriptPeriodEstimate}</span>
        </div>
      </CinematicReveal>

      {/* Main Split View: Document Preview / Text vs Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Document Reference & OCR / Translation */}
        <CinematicReveal variant="slide-left" className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              {document.imagePreviewDataUrl ? (
                <img
                  src={document.imagePreviewDataUrl}
                  alt={document.fileName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover border border-[#C49A45]/50 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-lg bg-[#E8D7B8] border border-[#C49A45]/40 flex items-center justify-center text-[#713B36]">
                  <FileText className="w-8 h-8" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#A95636]">
                  {new Date(document.timestamp).toLocaleString()}
                </p>
                <p className="font-display text-sm font-bold text-[#292821] truncate mt-0.5">
                  {document.fileName}
                </p>
                <p className="text-xs text-[#594638] mt-1">
                  Provider: {document.recognition.providerName || 'Gemini Vision'}
                </p>
              </div>
            </div>

            {/* Original OCR Text Box */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#A95636]">
                {language === 'kn' ? 'ಮೂಲ OCR ಪಠ್ಯ' : 'Original OCR Transcription'}
              </label>
              <div className="p-3 rounded-lg bg-[#F8F3E8] border border-[#C49A45]/35 font-kannada text-xs text-[#292821] max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                {document.originalOcrText || document.recognition.originalOcrText || document.recognition.recognizedText}
              </div>
            </div>

            {/* Modern Kannada Translation Box */}
            {document.translation && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#496B50]">
                  {language === 'kn' ? 'ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ' : 'Modern Kannada Translation'}
                </label>
                <div className="p-3 rounded-lg bg-[#F8F3E8] border border-[#496B50]/35 font-kannada text-xs text-[#292821] max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {document.translation.modernKannada}
                </div>
              </div>
            )}
          </div>
        </CinematicReveal>

        {/* Right Column: Conversational Q&A Workspace */}
        <CinematicReveal
          variant="slide-right"
          delay={0.08}
          className="lg:col-span-7 flex flex-col h-[640px] rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 overflow-hidden shadow-md"
        >
          {/* Chat Header */}
          <div className="px-5 py-3.5 border-b border-[#C49A45]/30 bg-[#E8D7B8] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#713B36] text-[#F8F3E8] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#292821]">
                  {language === 'kn' ? 'ಐತಿಹಾಸಿಕ ಶಾಸನ ಸಹಾಯಕ' : 'Epigraphic Research Assistant'}
                </p>
                <p className="text-[11px] font-medium text-[#713B36]">
                  {language === 'kn' ? 'ಸಂದರ್ಭ-ಆಧಾರಿತ ಸಂವಾದ' : 'Context-Grounded Q&A'}
                </p>
              </div>
            </div>
            <span className="text-[10px] px-2.5 py-0.5 rounded bg-[#496B50]/15 text-[#496B50] font-bold">
              Scholarly Mode
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#F8F3E8]/55">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={MUSEUM_SPRING}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs ${
                      isUser
                        ? 'bg-[#713B36] text-[#F8F3E8]'
                        : 'bg-[#C49A45] text-[#292821] font-bold'
                    }`}
                  >
                    {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-[#713B36] text-[#F8F3E8] rounded-tr-none shadow-sm'
                        : 'bg-[#F8F3E8] border border-[#C49A45]/40 text-[#292821] rounded-tl-none shadow-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <p
                      className={`text-[10px] mt-1 text-right ${
                        isUser ? 'text-[#E8D7B8]' : 'text-[#A95636]'
                      }`}
                    >
                      {msg.timestamp}
                    </p>
                  </div>
                </motion.div>
              );
            })}

            {isSending && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3"
              >
                <div className="w-7 h-7 rounded-full bg-[#C49A45] text-[#292821] flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="rounded-2xl rounded-tl-none px-4 py-3 bg-[#F8F3E8] border border-[#C49A45]/40 text-xs text-[#713B36] font-medium flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{language === 'kn' ? 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : 'Analyzing inscription context...'}</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-[#C49A45]/30 bg-[#E8D7B8] flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                language === 'kn'
                  ? 'ಈ ಶಾಸನದ ಕುರಿತು ಪ್ರಶ್ನೆ ಕೇಳಿ (ಉದಾ: ಕಾಲಾವಧಿ, ರಾಜರು, ಸಾಲುಗಳು)...'
                  : 'Ask about this inscription (e.g., historical context, line 2 breakdown)...'
              }
              className="heritage-input-focus flex-1 px-4 py-2.5 rounded-xl border border-[#C49A45]/50 bg-[#F8F3E8] text-xs text-[#292821] placeholder-[#594638]/60"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              disabled={!inputQuery.trim() || isSending}
              aria-label="Send message"
              className="p-2.5 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] disabled:opacity-40 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </motion.button>
          </form>
        </CinematicReveal>
      </div>
    </motion.div>
  );
}
