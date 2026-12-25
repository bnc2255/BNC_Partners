import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Plus,
  Building2,
  Briefcase,
  FileText,
  Users,
  Sparkles,
  ArrowRight,
  X
} from 'lucide-react';
import RequirementVoiceModal from './RequirementVoiceModal';
import { submitVoiceRequirement } from '../lib/supabaseData';
import { GUEST_CHAT_LIMIT, clearGuestChat, countGuestMessage, isChatLocked, loadGuestChat, saveGuestChat } from '../lib/guestChat';


const StartChattingSection = ({ embedded = false, compact = false }) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const textAlign = isRtl ? 'text-right' : 'text-left';
  const rowDirection = isRtl ? 'flex-row-reverse' : 'flex-row';
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(loadGuestChat); // after login, carry on the guest conversation
  const [isLocked, setIsLocked] = useState(isChatLocked);
  const [isLoading, setIsLoading] = useState(false);
  const [isRequirementModalOpen, setIsRequirementModalOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const hasUserMessage = messages.some((item) => item.type === 'user');
  const [leftWidth, setLeftWidth] = useState(65);
  const isDraggingRef = useRef(false);
  const containerRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [showVideoPopup, setShowVideoPopup] = useState(false);
  useEffect(() => {
    if (compact) return;
    const hasSeenVideo = localStorage.getItem('hasSeenStartChattingVideo');
    if (!hasSeenVideo) {
      setShowVideoPopup(true);
      localStorage.setItem('hasSeenStartChattingVideo', 'true');
    }
  }, [compact]);

  useEffect(() => { clearGuestChat(); }, []);

  const quickCardsRaw = t('startChatting.quickCards', { returnObjects: true });
  const categoryItemsRaw = t('startChatting.categories.items', { returnObjects: true });
  const insightCardsRaw = t('startChatting.enablement.cards', { returnObjects: true });

  const quickCards = Array.isArray(quickCardsRaw) ? quickCardsRaw : [];
  const categoryItems = Array.isArray(categoryItemsRaw) ? categoryItemsRaw : [];
  const insightCards = Array.isArray(insightCardsRaw) ? insightCardsRaw : [];

  const bncServiceMeta = [
    { icon: Building2, image: '/Photas/001.jpg.jpeg', route: '/partnerships/international' },
    { icon: Users, image: '/Photas/002.jpg.jpeg', route: '/partnerships/sales' },
    { icon: Sparkles, image: '/Photas/003.jpg.jpeg', route: '/partnerships/technology' },
    { icon: Briefcase, image: '/Photas/004.jpg.jpeg', route: '/partnerships/service' }
  ];

  const bncServices = bncServiceMeta.map((meta, index) => ({
    ...meta,
    ...(categoryItems[index] || {})
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const formatTime = (date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    if (isChatLocked()) { setIsLocked(true); return; }
    const giveBack = countGuestMessage();
    setIsLocked(isChatLocked());

    const userMessage = { type: 'user', text, time: formatTime(new Date()) };
    setMessages((prev) => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      if (!response.body) {
        throw new Error('Streaming is not supported by this browser.');
      }

      const botMessageId = `bot_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let replyText = '';

      setMessages((prev) => [
        ...prev,
        { id: botMessageId, type: 'bot', text: '', time: formatTime(new Date()) }
      ]);
      setIsLoading(false);

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        replyText += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((item) =>
            item.id === botMessageId ? { ...item, text: replyText } : item
          )
        );
      }

      const finalText = replyText.trim() || t('startChatting.chat.botFallback');
      setMessages((prev) =>
        prev.map((item) =>
          item.id === botMessageId ? { ...item, text: finalText } : item
        )
      );
    } catch {
      giveBack();
      setIsLocked(isChatLocked());
      setMessages((prev) => [
        ...prev,
        { type: 'bot', text: t('startChatting.chat.errorGeneric'), time: formatTime(new Date()) }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = () => sendMessage(message);

  const handleRequirementSend = async (payload) => {
    const requirementText = typeof payload === 'string' ? payload : payload?.text || '';
    const audioFile = typeof payload === 'string' ? null : payload?.audioFile || null;
    let partnerId = null;
    let partnerEmail = '';
    try {
      const stored = localStorage.getItem('partnerUser');
      if (stored) {
        const parsed = JSON.parse(stored);
        partnerId = parsed?.id || null;
        partnerEmail = parsed?.email || '';
      }
    } catch (error) {
      console.error('Could not parse partner user from localStorage:', error);
    }

    try {
      await submitVoiceRequirement({
        requirement: requirementText,
        audioFile,
        partnerId,
        partnerEmail,
        recipientEmail: 'summit@bncglobal.in',
        source: 'start-chatting'
      });
      sendMessage(requirementText);
    } catch (error) {
      if (error instanceof Error && error.message === 'AUTH_REQUIRED') {
        navigate('/login');
        throw new Error('Please log in to submit your requirement.');
      }
      throw error;
    }
  };

  const handleOpenRequirementModal = () => {
    const stored = localStorage.getItem('partnerUser');
    if (!stored) {
      alert('Please log in first to submit your requirement.');
      navigate('/login');
      return;
    }
    setIsRequirementModalOpen(true);
  };

  const handleQuickCardClick = (title, subtitle) => {
    sendMessage(t('startChatting.quickCardMessage', { title, subtitle }));
  };

  const omitMarkdownNode = (props) => {
    const cleanProps = { ...props };
    delete cleanProps.node;
    return cleanProps;
  };

  const renderBotMarkdown = (text) => {
    return (
      <ReactMarkdown
        components={{
          h2: (props) => <h2 className="mb-2 mt-3 first:mt-0 text-base font-semibold leading-snug" {...omitMarkdownNode(props)} />,
          h3: (props) => <h3 className="mb-2 mt-3 first:mt-0 text-sm font-semibold leading-snug" {...omitMarkdownNode(props)} />,
          p: (props) => <p className="mb-2 last:mb-0 leading-relaxed" {...omitMarkdownNode(props)} />,
          ul: (props) => <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0" {...omitMarkdownNode(props)} />,
          ol: (props) => <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0" {...omitMarkdownNode(props)} />,
          li: (props) => <li className="leading-relaxed" {...omitMarkdownNode(props)} />,
          blockquote: (props) => (
            <blockquote className="mb-2 border-l-2 border-[#DC2626]/40 pl-3 italic text-gray-700 last:mb-0" {...omitMarkdownNode(props)} />
          ),
          a: (props) => <a className="font-medium text-[#DC2626] underline underline-offset-2" {...omitMarkdownNode(props)} />,
          code: (props) => <code className="rounded bg-white/70 px-1 py-0.5 text-[0.92em]" {...omitMarkdownNode(props)} />,
          pre: (props) => (
            <pre className="mb-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-white last:mb-0" {...omitMarkdownNode(props)} />
          ),
          strong: (props) => <strong className="font-semibold text-gray-900" {...omitMarkdownNode(props)} />
        }}
      >
        {text || ''}
      </ReactMarkdown>
    );
  };
  const handleMouseDown = (e) => {
    e.preventDefault();
    isDraggingRef.current = true;
    document.body.style.userSelect = 'none';
  };

  const handleMouseUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    document.body.style.userSelect = '';
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = isRtl ? rect.right - e.clientX : e.clientX - rect.left;
    const percent = (x / rect.width) * 100;
    const clamped = Math.min(75, Math.max(45, percent));
    setLeftWidth(clamped);
  };

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(media.matches);
    update();
    if (media.addEventListener) {
      media.addEventListener('change', update);
    } else {
      media.addListener(update);
    }
    return () => {
      if (media.removeEventListener) {
        media.removeEventListener('change', update);
      } else {
        media.removeListener(update);
      }
    };
  }, []);

  const containerHeightClass = compact ? 'h-full min-h-0' : embedded ? 'h-[6400px] lg:h-[635px]' : 'h-[calc(100vh-6rem)]';
  const outerClass = embedded ? 'bg-white pt-0 pb-24 -mt-2' : '';
  const contentWrapperClass = `pt-2 flex flex-col lg:flex-row ${embedded ? 'w-full px-0' : 'flex-1'}`;
  const leftPanelPaddingClass = embedded ? (isRtl ? 'pr-4' : 'pl-4') : '';
  const panelBorderClass = isRtl ? 'border-l' : 'border-r';
  const inputTextAlign = isRtl ? 'text-right' : 'text-left';
  const plusPositionClass = isRtl ? 'right-4' : 'left-4';
  const actionPositionClass = isRtl ? 'left-3' : 'right-3';
  const inputPaddingClass = isRtl ? 'pr-14 pl-16' : 'pl-14 pr-16';
  const botAvatarMarginClass = isRtl ? 'ml-3' : 'mr-3';
  const botTimestampAlignClass = isRtl ? 'text-right' : 'text-left';
  const rightPanelClass = embedded
    ? `w-full h-full bg-gray-50 overflow-y-auto overflow-x-hidden pt-6 pb-6 ${isRtl ? 'pr-6 pl-0' : 'pl-6 pr-0'} scroll-smooth scrollbar-thin-bnc`
    : 'w-full h-full bg-gray-50 overflow-y-auto overflow-x-hidden p-6 scroll-smooth scrollbar-thin-bnc';
  const rightPanelInnerClass = embedded
    ? 'space-y-6 w-full min-h-full'
    : 'space-y-6 max-w-xl mx-auto min-h-full';

  return (
    <section className={`${outerClass} ${compact ? 'h-full' : ''}`} style={{ fontFamily: 'Geist, Poppins, sans-serif' }} dir={isRtl ? 'rtl' : 'ltr'}>
      <div className={`${contentWrapperClass} ${compact ? 'h-full min-h-0 pt-0' : ''}`}>
        <div
          ref={containerRef}
          className={`flex flex-col lg:flex-row w-full ${containerHeightClass}`}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Left Panel - Chat Interface */}
          <div
            className={`w-full h-full flex flex-col bg-white ${panelBorderClass} border-gray-200 overflow-hidden ${leftPanelPaddingClass}`}
            style={{ width: compact ? '100%' : isDesktop ? `${leftWidth}%` : '100%' }}
          >
            <div className={`flex-1 flex flex-col ${compact ? 'p-3' : 'p-8'} bg-white min-h-0`}>
              {!hasUserMessage && (
                <div className="text-center">
                  <div className={`relative ${compact ? 'mb-3' : 'mb-6'}`}>
                  {compact ? (
                    <img src="/about-founders/assets/avatar-sg.png" alt="" width="48" height="48" className="mx-auto h-12 w-12 rounded-full bg-white object-cover ring-2 ring-white shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_10px_20px_-8px_rgba(127,29,29,0.5)]" />
                  ) : (
                  <div className="w-20 h-20 rounded-[28px] bg-gradient-to-br from-[#DC2626] to-[#B91C1C] flex items-center justify-center shadow-[0_12px_24px_rgba(185, 28, 28,0.25)] mx-auto ring-1 ring-white/60">
                      <Building2 className="w-10 h-10 text-white" />
                    </div>
                  )}
                  </div>

                  <h2 className={`${compact ? 'text-[13px] mb-1' : 'text-xl mb-3'} font-bold text-gray-900`}>
                    {t('startChatting.hero.title')}
                  </h2>
                  <p className={`text-gray-600 ${compact ? 'text-[9px] mb-2' : 'text-sm mb-6'} max-w-lg leading-relaxed mx-auto`}>
                    {t('startChatting.hero.subtitle')}
                  </p>

                  {!isLocked && <div className={`w-full max-w-xl grid grid-cols-2 ${compact ? 'gap-1.5 mb-2' : 'gap-3 mb-6'} mx-auto`}>
                    {quickCards.map((item, index) => (
                      <button
                        key={`${item.title}-${index}`}
                        onClick={() => handleQuickCardClick(item.title, item.subtitle)}
                        className={`${compact ? 'p-2 rounded-xl shadow-sm' : 'p-4 rounded-2xl shadow-[0_10px_24px_rgba(15,23,42,0.10)]'} bg-white border border-slate-200/70 ${textAlign} transition-all group hover:-translate-y-1 hover:border-[#DC2626]/30 hover:bg-[#F5F5F7]`}
                      >
                        <div className={`${compact ? 'text-[11px]' : 'text-sm'} font-semibold text-gray-900 group-hover:text-[#DC2626]`}>{item.title}</div>
                        <div className={`${compact ? 'text-[9px] mt-0.5 leading-snug' : 'text-xs mt-1'} text-gray-500 group-hover:text-[#DC2626]/80`}>{item.subtitle}</div>
                      </button>
                    ))}
                  </div>}
                </div>
              )}

              <div className="mt-2 flex-1 min-h-0 overflow-y-auto pr-1 scrollbar-hidden">
                {messages.map((msg, idx) => (
                  <div key={msg.id || idx} className={`mb-4 flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.type === 'bot' && (
                      compact ? (
                        // floating chat: the AI speaks as the founder
                        <img src="/about-founders/assets/avatar-sg.png" alt="" width="32" height="32" className={`${botAvatarMarginClass} mt-1 h-8 w-8 flex-none rounded-full bg-white object-cover ring-2 ring-white shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_10px_-4px_rgba(0,0,0,0.35)]`} />
                      ) : (
                        <div className={`${botAvatarMarginClass} mt-1 h-9 w-9 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm`}>
                          <Building2 className="h-4 w-4 text-[#DC2626]" />
                        </div>
                      )
                    )}
                    <div className="max-w-[90%] lg:max-w-[75%]">
                      <div
                        className={`${
                          msg.type === 'bot' ? `flex items-start gap-2 ${rowDirection}` : ''
                        }`}
                      >
                        <div
                          className={`px-4 py-2.5 rounded-2xl ${compact ? 'text-xs' : 'text-sm'} ${
                            msg.type === 'user'
                              ? 'bg-[#DC2626] text-white rounded-br-sm'
                              : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                          } ${textAlign}`}
                          dir={isRtl ? 'rtl' : 'ltr'}
                        >
                          {msg.type === 'bot' ? renderBotMarkdown(msg.text) : msg.text}
                        </div>
                      </div>
                      {msg.time && (
                        <div
                          className={`mt-1 text-[10px] text-gray-400 ${
                            msg.type === 'user' ? 'text-right' : botTimestampAlignClass
                          }`}
                        >
                          {msg.time}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="mb-4 flex justify-start">
                    <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2.5 shadow-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#DC2626] animate-bounce [animation-delay:-0.2s]" />
                        <span className="h-2 w-2 rounded-full bg-[#DC2626] animate-bounce [animation-delay:-0.1s]" />
                        <span className="h-2 w-2 rounded-full bg-[#DC2626] animate-bounce" />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className={`bg-white ${compact ? 'p-3' : 'p-4'}`}>
              {isLocked ? (
                <div role="status" className={`mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-[#f5f5f7] text-center ${compact ? 'p-3.5' : 'p-5'}`}>
                  <p className={`${compact ? 'text-[14px]' : 'text-[17px]'} font-semibold text-[#1d1d1f]`}>{t('startChatting.chat.loginTitle')}</p>
                  <p className={`mt-1 ${compact ? 'text-[12px]' : 'text-[14px]'} text-[#6e6e73]`}>{t('startChatting.chat.loginText', { limit: GUEST_CHAT_LIMIT })}</p>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <Link
                      to="/login?next=chat"
                      onClick={() => saveGuestChat(messages)}
                      className={`rounded-full bg-[#DC2626] font-semibold text-white transition-colors hover:bg-[#B91C1C] ${compact ? 'px-5 py-2 text-[13px]' : 'px-6 py-2.5 text-[14px]'}`}
                    >
                      {t('startChatting.chat.loginButton')}
                    </Link>
                    <Link
                      to="/?open=partner"
                      className={`rounded-full border border-gray-300 bg-white font-semibold text-[#1d1d1f] transition-colors hover:border-gray-400 ${compact ? 'px-5 py-2 text-[13px]' : 'px-6 py-2.5 text-[14px]'}`}
                    >
                      {t('startChatting.chat.signUpButton')}
                    </Link>
                  </div>
                </div>
              ) : (
              <div className="relative max-w-3xl mx-auto group">
                <div className="absolute -inset-3 rounded-3xl bg-gradient-to-r from-[#F5F5F7] via-[#f5f7ff] to-[#e9f2ff] opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative rounded-2xl transition-all duration-300 shadow-[0_10px_24px_rgba(15,23,42,0.08)] hover:shadow-[0_16px_30px_rgba(220, 38, 38,0.18)]">
                  <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('startChatting.chat.placeholder')}
                  className={`w-full ${inputPaddingClass} ${compact ? 'py-2.5 text-xs' : 'py-4'} bg-white border border-gray-300/70 rounded-2xl outline-none text-gray-900 placeholder-gray-400 focus:border-[#DC2626] transition-all ${inputTextAlign}`}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <button
                  onClick={handleOpenRequirementModal}
                  className={`absolute ${plusPositionClass} top-1/2 -translate-y-1/2 ${compact ? 'p-1.5' : 'p-2'} hover:bg-gray-200 rounded-lg transition-colors`}
                  aria-label={t('startChatting.chat.openRequirement')}
                >
                  <Plus className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-gray-500`} />
                </button>
                <div className={`absolute ${actionPositionClass} top-1/2 -translate-y-1/2 flex gap-2`}>
                  <button
                    onClick={handleSendMessage}
                    className={`${compact ? 'p-2' : 'p-2.5'} bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-all`}
                    aria-label={t('startChatting.chat.sendMessage')}
                  >
                    <Send className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-white`} />
                  </button>
                </div>
                </div>
              </div>
              )}
              <p className={`${compact ? 'mt-2 text-[9px]' : 'mt-3 text-xs'} text-center text-gray-400`}>
               {t('startChatting.chat.assistantDisclaimer')}
              </p>
            </div>
          </div>

          {/* Resizer - Desktop Only */}
          <div className="hidden lg:flex items-center justify-center">
            <div
              onMouseDown={handleMouseDown}
              className="w-2 h-full cursor-col-resize bg-transparent flex items-center justify-center"
              aria-label={t('startChatting.chat.resizePanels')}
            >
              <div className="w-0.5 h-20 bg-gray-200 rounded-full" />
            </div>
          </div>

          {/* Right Panel - Scrollable */}
          {isDesktop && !compact && (
            <div
              className={rightPanelClass}
              style={{
                WebkitOverflowScrolling: 'touch',
                overscrollBehavior: 'contain',
                touchAction: 'pan-y',
                width: `${100 - leftWidth}%`
              }}
            >
              <div className={rightPanelInnerClass}>
              <div className="bg-white rounded-2xl p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)] border border-transparent hover:border-[#DC2626]/15 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className={`flex items-center gap-2 ${rowDirection}`}>
                    <Building2 className="w-4 h-4 text-[#DC2626]" />
                    <h3 className={`text-base font-bold text-gray-900 ${textAlign}`}>{t('startChatting.categories.title')}</h3>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {bncServices.map((service, index) => {
                    const Icon = service.icon;
                    return (
                    <div
                      key={index}
                      onClick={() => navigate(service.route)}
                      className="bg-white border border-gray-200 hover:border-[#DC2626] rounded-xl overflow-hidden cursor-pointer transition-all group hover:shadow-md hover:scale-[1.02] duration-200"
                    >
                      <div className="h-24 relative overflow-hidden bg-gray-100">
                        <img
                          src={service.image}
                          alt={service.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                      </div>
                      <div className="p-3">
                        <div className={`flex items-center gap-2 mb-2 ${rowDirection}`}>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#DC2626]/10 text-[#DC2626]">
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className={`text-sm font-bold text-gray-900 line-clamp-2 ${textAlign}`}>{service.title}</div>
                        </div>
                        <div className={`text-xs text-gray-600 line-clamp-2 ${textAlign}`}>
                          {service.description}
                        </div>
                      </div>
                    </div>
                  )})}
                </div>
              </div>

              <div className="rounded-2xl p-5 shadow-sm border border-[#DC2626]/20 bg-[radial-gradient(circle_at_top_left,#ffffff_0%,#ffebeb_40%,#d6e6ff_72%,#c7dbff_100%)]">
                <div className={`flex items-start justify-between gap-4 ${rowDirection}`}>
                  <div className={textAlign}>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{t('startChatting.cta.title')}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t('startChatting.cta.subtitle')}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-white shadow flex items-center justify-center text-[#DC2626]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
                <a
                  href="/?open=partner"
                  className={`mt-5 w-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#1b3562] text-white text-sm font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 group ${isRtl ? 'flex-row-reverse' : ''}`}
                >
                  {t('startChatting.cta.button')}
                  <ArrowRight className={`w-4 h-4 transition-transform ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                </a>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <div className={`flex items-center justify-between mb-4 ${rowDirection}`}>
                  <h3 className={`text-base font-bold text-gray-900 ${textAlign}`}>{t('startChatting.enablement.title')}</h3>
                  <button className="text-xs font-medium text-[#DC2626] hover:text-[#B91C1C] transition-colors">
                    {t('startChatting.enablement.viewResources')}
                  </button>
                </div>
                <div className="space-y-3">
                  {insightCards.map((card, index) => (
                    <div
                      key={index}
                      className={`flex gap-3 p-3 bg-gradient-to-br from-white to-[#F5F5F7] hover:from-[#eef5ff] hover:to-white rounded-xl cursor-pointer transition-all group border border-[#F5F5F7] hover:border-[#DC2626]/20 hover:-translate-y-0.5 hover:shadow-md ${rowDirection}`}
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-white border border-[#dbe7ff] flex items-center justify-center shadow-sm group-hover:shadow-md">
                        <FileText className="w-5 h-5 text-[#DC2626]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className={`text-sm font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-[#DC2626] transition-colors ${textAlign}`}>
                          {card.title}
                        </h4>
                        <p className={`text-xs text-gray-600 line-clamp-2 leading-relaxed ${textAlign}`}>
                          {card.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <RequirementVoiceModal
        isOpen={isRequirementModalOpen}
        onClose={() => setIsRequirementModalOpen(false)}
        onSend={handleRequirementSend}
        defaultMode="typing"
        allowVoice={false}
      />

      {showVideoPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-4xl bg-black rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <button
              onClick={() => setShowVideoPopup(false)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-colors"
              aria-label="Close video"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="relative pt-[56.25%] w-full bg-black">
              <iframe
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/asQCZp6mTjo?autoplay=1"
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default StartChattingSection;


