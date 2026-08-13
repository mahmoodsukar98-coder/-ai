import React, { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { 
  Users, 
  MessageCircle, 
  Database, 
  Download, 
  Settings, 
  Search,
  Filter,
  MoreVertical,
  Phone,
  Plane,
  Building,
  Activity,
  CheckCircle2,
  Clock,
  XCircle,
  Menu,
  X,
  Bot,
  Send,
  Terminal,
  ExternalLink,
  Server,
  QrCode,
  Play,
  Square,
  ListOrdered,
  AlertCircle,
  TrendingUp,
  Briefcase,
  Save,
  Plus,
  Check
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = [
  { name: 'السبت', leads: 45, sent: 30 },
  { name: 'الأحد', leads: 52, sent: 40 },
  { name: 'الإثنين', leads: 38, sent: 35 },
  { name: 'الثلاثاء', leads: 65, sent: 50 },
  { name: 'الأربعاء', leads: 48, sent: 42 },
  { name: 'الخميس', leads: 70, sent: 55 },
  { name: 'الجمعة', leads: 85, sent: 68 },
];

type Lead = {
  id: string;
  name: string;
  phone: string;
  sector: 'Hotels' | 'Flights' | 'Medical Tourism';
  status: 'Pending' | 'Contacted' | 'Interested' | 'Rejected';
  lastContact: string;
};

type ChatMessage = {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: React.ReactNode;
  timestamp: string;
};

type QueueItem = {
  id: string;
  targetName: string;
  phone: string;
  status: 'Waiting' | 'Processing' | 'Sent' | 'Failed';
  scheduledTime: string;
};

const mockLeads: Lead[] = [
  { id: '1', name: 'مستشفى الراحة', phone: '+971501234567', sector: 'Medical Tourism', status: 'Interested', lastContact: '2023-10-25' },
  { id: '2', name: 'سكاي لاين للطيران', phone: '+971509876543', sector: 'Flights', status: 'Pending', lastContact: 'غير متوفر' },
  { id: '3', name: 'فندق جراند بلازا', phone: '+966118028123', sector: 'Hotels', status: 'Contacted', lastContact: '2023-10-24' },
  { id: '4', name: 'عيادات الابتسامة', phone: '+966501112223', sector: 'Medical Tourism', status: 'Pending', lastContact: 'غير متوفر' },
  { id: '5', name: 'فندق قصر الشرق', phone: '+966554443332', sector: 'Hotels', status: 'Rejected', lastContact: '2023-10-20' },
];

const mockQueue: QueueItem[] = [
  { id: 'q1', targetName: 'فندق جراند بلازا', phone: '+966118028123', status: 'Waiting', scheduledTime: 'بعد 5 دقائق' },
  { id: 'q2', targetName: 'سكاي لاين للطيران', phone: '+971509876543', status: 'Waiting', scheduledTime: 'بعد 10 دقائق' }
];

export default function App() {
  const [leads, setLeads] = useState<Lead[]>(mockLeads);
  const [activeTab, setActiveTab] = useState<'agent' | 'dashboard' | 'leads' | 'integration' | 'settings'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Engine States
  const [engineStatus, setEngineStatus] = useState<'Disconnected' | 'WaitingQR' | 'Connected'>('Disconnected');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isQueueActive, setIsQueueActive] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>(mockQueue);
  const [searchQuery, setSearchQuery] = useState('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on('qr_code', (qrDataUrl: string) => {
      setQrCode(qrDataUrl);
      setEngineStatus('WaitingQR');
    });

    socket.on('status_update', (status: 'Disconnected' | 'WaitingQR' | 'Connected') => {
      setEngineStatus(status);
      if (status !== 'WaitingQR') {
        setQrCode(null);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // UI Interactivity States
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({ name: '', phone: '', sector: 'Hotels' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Settings State
  const [workHours, setWorkHours] = useState('10 HOURS');
  const [messageRate, setMessageRate] = useState('10 MSG');

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveSettings = () => {
    showToast('تم حفظ إعدادات النظام والأمان بنجاح!');
  };

  const handleAddManualLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.name || !newLeadForm.phone) return;
    const newLead: Lead = {
      id: Date.now().toString(),
      name: newLeadForm.name,
      phone: newLeadForm.phone,
      sector: newLeadForm.sector as Lead['sector'],
      status: 'Pending',
      lastContact: 'غير متوفر'
    };
    setLeads([newLead, ...leads]);
    setShowAddLeadModal(false);
    setNewLeadForm({ name: '', phone: '', sector: 'Hotels' });
    showToast('تمت إضافة الشركة الجديدة بنجاح!');
  };

  const openWhatsAppWeb = (phone: string, message: string) => {
    const formattedPhone = phone.replace(/[^\d]/g, '');
    const url = `https://web.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handlePushToQueue = () => {
    const newItem: QueueItem = {
      id: Date.now().toString(),
      targetName: 'شركة جديدة (من البحث)',
      phone: '+966500000000',
      status: 'Waiting',
      scheduledTime: 'بعد 5 دقائق'
    };
    setQueue(prev => [newItem, ...prev]);
    alert("تم إضافة المهمة إلى طابور الإرسال التلقائي بنجاح! سيتم إرسالها بعد 5 دقائق.");
  };

  const templateMessage = "السلام عليكم ورحمة الله وبركاته،\n\nمعك ممثل إدارة التعاون المشترك. لقد لفت انتباهنا المستوى المتميز لخدماتكم الفندقية في المملكة العربية السعودية، ويسعدنا أن نعرض على سيادتكم فرصة للتعاون الاستراتيجي في قطاع السياحة العلاجية والطيران.\n\nنحن نعمل على توجيه عملائنا الدوليين لأفضل الوجهات، ونعتقد أن منشأتكم تلبي أعلى معايير الجودة التي نبحث عنها.\n\nهل يتسع وقتكم لمكالمة قصيرة أو تزويدنا بمسؤول التعاقدات لمناقشة التفاصيل؟\n\nتحياتي،";

  const initialMessages: ChatMessage[] = [
    {
      id: 'msg-1',
      role: 'system',
      content: 'مرحباً بك! النظام متصل والمساعد الذكي جاهز لتلقي أوامرك.',
      timestamp: '08:00'
    },
    {
      id: 'msg-2',
      role: 'user',
      content: 'ابحث لي عن فنادق بالسعودية، وهات معلومات التواصل، وجهز رسالة لعرض التعاون.',
      timestamp: '08:01'
    },
    {
      id: 'msg-3',
      role: 'agent',
      content: (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-700 font-bold">
            <Search className="w-4 h-4 animate-pulse" />
            <span>جاري البحث وتحليل البيانات...</span>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
             <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-2 mb-3">نتائج البحث المستخلصة</h4>
             <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 p-3 rounded-md">
                   <span className="text-gray-500 block mb-1">المنشآت المطابقة</span>
                   <span className="font-bold text-lg text-gray-800">124</span>
                </div>
                <div className="bg-green-50 p-3 rounded-md border border-green-100">
                   <span className="text-green-700 block mb-1">أرقام واتساب جاهزة</span>
                   <span className="font-bold text-lg text-green-700">86</span>
                </div>
             </div>
          </div>
        </div>
      ),
      timestamp: '08:02'
    },
    {
      id: 'msg-4',
      role: 'agent',
      content: (
        <div className="space-y-4">
          <p className="font-bold text-gray-800">✅ تم استخراج البيانات بنجاح، وقمت بتجهيز رسالة مخصصة:</p>
          <div className="bg-gray-50 border-r-4 border-blue-500 p-4 rounded-l-lg text-gray-700 text-sm leading-relaxed whitespace-pre-wrap shadow-inner relative">
             <span className="absolute top-2 left-2 text-xs text-gray-400 font-bold bg-white px-2 py-1 rounded shadow-sm border border-gray-100">معاينة الرسالة</span>
            {templateMessage}
          </div>
          <div className="bg-orange-50 border border-orange-100 p-4 rounded-lg">
             <p className="font-bold text-orange-800 mb-3 text-sm">اختر طريقة المراسلة المناسبة:</p>
             <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={handlePushToQueue}
                className="flex-1 flex justify-center items-center gap-2 px-4 py-3 bg-green-600 text-white text-sm font-bold rounded-lg shadow-sm hover:bg-green-700 transition-all hover:shadow"
              >
                <ListOrdered className="w-4 h-4" />
                <span>أتمتة الإرسال (كل 5 دقائق)</span>
              </button>
              <button 
                onClick={() => openWhatsAppWeb('966118028123', templateMessage)}
                className="flex-1 flex justify-center items-center gap-2 px-4 py-3 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded-lg shadow-sm hover:bg-gray-50 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>إرسال يدوي الآن</span>
              </button>
            </div>
          </div>
        </div>
      ),
      timestamp: '08:02'
    }
  ];

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputValue('');

    setTimeout(() => {
      const agentReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: `» جاري تنفيذ طلبك: "${newMsg.content}"... الرجاء الانتظار بضع ثوانٍ.`,
        timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit' })
      };
      setMessages(prev => [...prev, agentReply]);
    }, 1000);
  };

  const getArabicStatus = (status: Lead['status']) => {
    switch (status) {
      case 'Interested': return 'مهتم بالتعاون';
      case 'Pending': return 'قيد الانتظار';
      case 'Contacted': return 'تم التواصل';
      case 'Rejected': return 'غير مهتم';
      default: return status;
    }
  };

  const getStatusStyle = (status: Lead['status']) => {
    switch (status) {
      case 'Interested': return 'text-green-700 bg-green-50 border-green-200';
      case 'Pending': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'Contacted': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Rejected': return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getArabicSector = (sector: Lead['sector']) => {
    switch (sector) {
      case 'Hotels': return 'فنادق وضيافة';
      case 'Flights': return 'شركات طيران';
      case 'Medical Tourism': return 'سياحة علاجية';
      default: return sector;
    }
  };

  const getQueueArabicStatus = (status: QueueItem['status']) => {
    switch (status) {
      case 'Waiting': return 'بانتظار الإرسال';
      case 'Processing': return 'جاري الإرسال';
      case 'Sent': return 'تم الإرسال';
      case 'Failed': return 'فشل الإرسال';
      default: return status;
    }
  };

  const filteredLeads = leads.filter(lead => 
    lead.name.includes(searchQuery) || 
    getArabicSector(lead.sector).includes(searchQuery) ||
    getArabicStatus(lead.status).includes(searchQuery)
  );

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm">
             <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              مدير المبيعات
            </h1>
            <p className="text-xs text-blue-600 font-semibold mt-0.5">نظام ذكي للشركات</p>
          </div>
        </div>
        <button 
          className="lg:hidden p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          onClick={() => setIsSidebarOpen(false)}
        >
          <X className="w-6 h-6" />
        </button>
      </div>
      
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto bg-gray-50/30">
        <button 
          onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
          className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold rounded-xl transition-all duration-200 ${activeTab === 'dashboard' ? 'bg-white text-blue-600 shadow-sm border border-gray-100' : 'text-gray-600 hover:bg-white hover:shadow-sm border border-transparent'}`}
        >
          <Activity className={`w-5 h-5 ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-gray-400'}`} />
          لوحة القيادة (الرئيسية)
        </button>
        <button 
          onClick={() => { setActiveTab('agent'); setIsSidebarOpen(false); }}
          className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold rounded-xl transition-all duration-200 ${activeTab === 'agent' ? 'bg-white text-blue-600 shadow-sm border border-gray-100' : 'text-gray-600 hover:bg-white hover:shadow-sm border border-transparent'}`}
        >
          <Bot className={`w-5 h-5 ${activeTab === 'agent' ? 'text-blue-600' : 'text-gray-400'}`} />
          المساعد الذكي (Chatbot)
        </button>
        <button 
          onClick={() => { setActiveTab('leads'); setIsSidebarOpen(false); }}
          className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold rounded-xl transition-all duration-200 ${activeTab === 'leads' ? 'bg-white text-blue-600 shadow-sm border border-gray-100' : 'text-gray-600 hover:bg-white hover:shadow-sm border border-transparent'}`}
        >
          <Users className={`w-5 h-5 ${activeTab === 'leads' ? 'text-blue-600' : 'text-gray-400'}`} />
          قاعدة بيانات الشركات
        </button>
        
        <div className="pt-4 pb-2">
           <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">نظام الأتمتة</p>
        </div>

        <button 
          onClick={() => { setActiveTab('integration'); setIsSidebarOpen(false); }}
          className={`w-full flex items-center justify-between px-4 py-3.5 text-sm font-bold rounded-xl transition-all duration-200 ${activeTab === 'integration' ? 'bg-green-50 text-green-700 border border-green-100' : 'text-gray-600 hover:bg-green-50/50 hover:text-green-700 border border-transparent'}`}
        >
          <div className="flex items-center gap-3">
             <Send className={`w-5 h-5 ${activeTab === 'integration' ? 'text-green-600' : 'text-gray-400'}`} />
             <span>الإرسال الآلي</span>
          </div>
          {queue.length > 0 && (
             <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-full font-bold">{queue.length} بانتظار الإرسال</span>
          )}
        </button>
        <button 
          onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }}
          className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold rounded-xl transition-all duration-200 ${activeTab === 'settings' ? 'bg-white text-blue-600 shadow-sm border border-gray-100' : 'text-gray-600 hover:bg-white hover:shadow-sm border border-transparent'}`}
        >
          <Settings className={`w-5 h-5 ${activeTab === 'settings' ? 'text-blue-600' : 'text-gray-400'}`} />
          إعدادات النظام
        </button>
      </nav>
      
      <div className="p-5 border-t border-gray-100 bg-white mt-auto">
        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
           <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0">
              أنت
           </div>
           <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">مدير النظام</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                 <span className={`w-2 h-2 rounded-full ${engineStatus === 'Connected' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                 <span className="text-xs text-gray-500 truncate">{engineStatus === 'Connected' ? 'الواتساب متصل' : 'الواتساب غير متصل'}</span>
              </div>
           </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex font-sans selection:bg-blue-100 selection:text-blue-900" dir="rtl">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed lg:static inset-y-0 right-0 z-50
        w-72 bg-white border-l border-gray-200 flex flex-col shadow-2xl lg:shadow-none
        transform transition-transform duration-300 ease-out
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <SidebarContent />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#141414 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 sm:px-8 py-5 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
               <h2 className="text-xl font-bold text-gray-900">
                 {activeTab === 'agent' && 'المساعد الذكي للبحث'}
                 {activeTab === 'dashboard' && 'نظرة عامة على الأداء'}
                 {activeTab === 'leads' && 'إدارة الشركات والعملاء'}
                 {activeTab === 'integration' && 'نظام الإرسال الآلي عبر الواتساب'}
                 {activeTab === 'settings' && 'تخصيص الإعدادات'}
               </h2>
               <p className="text-sm text-gray-500 mt-1 hidden sm:block">
                 {activeTab === 'agent' && 'ابحث عن شركات جديدة وقم بتوليد رسائل مخصصة بالذكاء الاصطناعي.'}
                 {activeTab === 'dashboard' && 'إحصائيات شاملة لعمليات البحث والمراسلات الخاصة بك.'}
                 {activeTab === 'leads' && 'قاعدة البيانات المركزية لجميع الشركات التي تم استخراجها.'}
                 {activeTab === 'integration' && 'دع النظام يعمل في الخلفية ويرسل الرسائل نيابة عنك بأمان.'}
                 {activeTab === 'settings' && 'تحكم في سرعة الإرسال وحدود الأمان لحماية حسابك.'}
               </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-3">
             <button className="flex items-center gap-2 text-sm font-bold text-gray-600 bg-white border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
                <Download className="w-4 h-4" />
                تصدير البيانات
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-8 flex flex-col h-full z-10">
          
          {/* ===================== DASHBOARD TAB ===================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 flex-grow max-w-7xl mx-auto w-full">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'إجمالي الشركات المستخرجة', value: '1,248', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', trend: '+12% هذا الأسبوع' },
                  { label: 'تم التواصل معهم', value: '850', icon: MessageCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100', trend: '+5% هذا الأسبوع' },
                  { label: 'في طابور الإرسال', value: queue.length.toString(), icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', trend: 'مجدولة تلقائياً' },
                  { label: 'مهتمون بالتعاون', value: '124', icon: CheckCircle2, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', trend: '+2 عملاء جدد اليوم' },
                ].map((stat, i) => (
                  <div key={i} className={`bg-white border rounded-2xl p-6 flex flex-col shadow-sm hover:shadow-md transition-shadow relative overflow-hidden ${stat.border}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.bg} ${stat.color}`}>
                        <stat.icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{stat.trend}</span>
                    </div>
                    <div>
                       <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                       <span className="text-sm font-semibold text-gray-500">{stat.label}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 
                 {/* Sector Stats */}
                 <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                   <div className="flex items-center justify-between mb-8">
                      <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        أداء الاستخراج والمراسلة (آخر 7 أيام)
                      </h3>
                   </div>
                   
                   <div className="h-64 w-full" dir="ltr">
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                         <defs>
                           <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                           </linearGradient>
                           <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                         <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                         <Tooltip 
                           contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                           labelStyle={{ fontWeight: 'bold', color: '#374151', marginBottom: '8px' }}
                           itemStyle={{ fontSize: '14px', fontWeight: '500' }}
                         />
                         <Area type="monotone" name="تم الاستخراج" dataKey="leads" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorLeads)" />
                         <Area type="monotone" name="تمت المراسلة" dataKey="sent" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSent)" />
                       </AreaChart>
                     </ResponsiveContainer>
                   </div>
                 </div>

                 {/* Quick Actions */}
                 <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col">
                    <h3 className="font-bold text-gray-900 text-lg mb-6">إجراءات سريعة</h3>
                    <div className="space-y-3 flex-1">
                       <button onClick={() => setActiveTab('agent')} className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 p-4 rounded-xl flex items-center gap-3 text-right transition-colors group">
                          <div className="bg-white p-2 rounded-lg text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                             <Search className="w-5 h-5" />
                          </div>
                          <div>
                             <span className="block font-bold text-sm">بحث عن شركات جديدة</span>
                             <span className="block text-xs opacity-80 mt-0.5">استخدم الذكاء الاصطناعي للاستخراج</span>
                          </div>
                       </button>
                       <button onClick={() => setActiveTab('integration')} className="w-full bg-green-50 hover:bg-green-100 text-green-700 border border-green-100 p-4 rounded-xl flex items-center gap-3 text-right transition-colors group">
                          <div className="bg-white p-2 rounded-lg text-green-600 shadow-sm group-hover:scale-110 transition-transform">
                             <Play className="w-5 h-5" />
                          </div>
                          <div>
                             <span className="block font-bold text-sm">تشغيل الإرسال الآلي</span>
                             <span className="block text-xs opacity-80 mt-0.5">ابدأ بإرسال الرسائل للطابور</span>
                          </div>
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* ===================== INTEGRATION TAB ===================== */}
          {activeTab === 'integration' && (
            <div className="max-w-6xl space-y-8 flex flex-col h-full mx-auto w-full">
              
              <div className="bg-gradient-to-l from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start sm:items-center gap-4">
                   <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0 border border-blue-100 text-blue-600">
                      <Bot className="w-6 h-6" />
                   </div>
                   <div>
                     <h4 className="font-bold text-gray-900 text-lg">كيف يعمل نظام الإرسال الآلي؟</h4>
                     <p className="text-sm text-gray-600 mt-1 max-w-2xl leading-relaxed">قم بربط واتساب الخاص بك مرة واحدة عبر رمز QR. بعد الربط، سيقوم النظام بالعمل كـ "هاتف وهمي" في الخلفية ليرسل الرسائل للشركات بشكل آلي بفاصل زمني آمن (رسالة كل 5 دقائق) لحماية رقمك تماماً من الحظر.</p>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 shrink-0">
                
                {/* Connection Status Panel */}
                <div className="lg:col-span-1 bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden shadow-sm">
                  <div className="p-5 border-b border-gray-100 bg-white">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                      <Server className="w-5 h-5 text-blue-600" />
                      الربط مع السيرفر
                    </h3>
                  </div>
                  <div className="p-8 flex flex-col items-center justify-center flex-1 text-center space-y-6">
                    {engineStatus === 'Disconnected' && (
                      <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100 shadow-inner mb-6">
                          <Phone className="w-10 h-10 text-gray-400" />
                        </div>
                        <div className="mb-8">
                          <p className="font-bold text-gray-900 text-lg">الواتساب غير مربوط</p>
                          <p className="text-sm text-gray-500 mt-2 leading-relaxed px-4">يجب ربط حساب الواتساب الخاص بك بالخادم لتتمكن من تفعيل الإرسال التلقائي.</p>
                        </div>
                        <button 
                          onClick={() => {
                            setEngineStatus('WaitingQR');
                            if (socketRef.current) socketRef.current.emit('start_connection');
                          }}
                          className="px-8 py-3.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md hover:shadow-lg w-full flex justify-center items-center gap-2"
                        >
                          <span>ابدأ عملية الربط الآن</span>
                        </button>
                      </div>
                    )}
                    
                    {engineStatus === 'WaitingQR' && (
                      <div className="flex flex-col items-center animate-in fade-in duration-300">
                        <div className="p-4 bg-white border-2 border-dashed border-gray-300 rounded-2xl mb-6 relative">
                          <div className="absolute inset-0 bg-blue-50/50 animate-pulse rounded-2xl"></div>
                          {qrCode ? (
                            <img src={qrCode} alt="WhatsApp QR Code" className="w-48 h-48 relative z-10" />
                          ) : (
                            <div className="w-48 h-48 flex items-center justify-center relative z-10">
                               <Activity className="w-8 h-8 text-blue-500 animate-spin" />
                            </div>
                          )}
                        </div>
                        <div className="mb-6">
                          <p className="font-bold text-orange-600 text-lg">بانتظار مسح الرمز...</p>
                          <p className="text-sm text-gray-600 mt-2 leading-relaxed">افتح تطبيق واتساب بجوالك {'>'} الإعدادات {'>'} الأجهزة المرتبطة {'>'} ربط جهاز، ثم وجه الكاميرا لهذا الرمز.</p>
                        </div>
                      </div>
                    )}
                    
                    {engineStatus === 'Connected' && (
                      <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="w-24 h-24 rounded-full bg-green-50 flex items-center justify-center text-green-500 border-4 border-green-100 mb-6 relative">
                          <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-ping opacity-20"></div>
                          <CheckCircle2 className="w-12 h-12" />
                        </div>
                        <div className="mb-8">
                          <p className="font-bold text-green-700 text-xl">تم الربط بنجاح!</p>
                          <p className="text-sm text-gray-600 mt-2">السيرفر الخلفي متصل برقمك وجاهز لبدء إرسال الرسائل.</p>
                        </div>
                        <button 
                          onClick={() => { 
                            if (socketRef.current) socketRef.current.emit('disconnect_wa');
                            setEngineStatus('Disconnected'); 
                            setIsQueueActive(false); 
                          }}
                          className="px-6 py-2.5 bg-white border border-gray-200 text-gray-600 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors w-full"
                        >
                          إلغاء الربط وتسجيل الخروج
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Queue Control Panel */}
                <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden shadow-sm">
                  <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                      <ListOrdered className="w-5 h-5 text-blue-600" />
                      طابور المهام (الرسائل المجدولة)
                    </h3>
                    <div className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                      <span className="text-gray-500">معدل الإرسال:</span>
                      <span className="font-bold text-gray-900">رسالة كل 5 دقائق</span>
                    </div>
                  </div>
                  
                  <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50/50">
                    <div>
                      <h4 className="font-bold text-gray-900 text-lg mb-1">محرك الإرسال</h4>
                      <div className="flex items-center gap-2">
                         <span className="relative flex h-3 w-3">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isQueueActive ? 'bg-green-400' : 'bg-gray-400'}`}></span>
                            <span className={`relative inline-flex rounded-full h-3 w-3 ${isQueueActive ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                         </span>
                         <span className={`text-sm font-bold ${isQueueActive ? 'text-green-700' : 'text-gray-500'}`}>
                           {isQueueActive ? 'النظام يعمل ويقوم بالإرسال حالياً' : 'متوقف مؤقتاً'}
                         </span>
                      </div>
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                      <button 
                        onClick={() => {
                          if (engineStatus !== 'Connected') {
                            alert("عذراً، يجب ربط الواتساب أولاً قبل تشغيل الطابور.");
                            return;
                          }
                          setIsQueueActive(true);
                        }}
                        disabled={isQueueActive || engineStatus !== 'Connected'}
                        className="flex-1 sm:flex-none px-6 py-3 bg-green-600 text-white text-sm font-bold rounded-xl disabled:opacity-50 disabled:bg-gray-300 disabled:text-gray-500 flex items-center justify-center gap-2 hover:bg-green-700 transition-colors shadow-sm hover:shadow"
                      >
                        <Play className="w-4 h-4 fill-current" /> تشغيل الطابور
                      </button>
                      <button 
                        onClick={() => setIsQueueActive(false)}
                        disabled={!isQueueActive}
                        className="flex-1 sm:flex-none px-6 py-3 bg-white text-orange-600 border border-orange-200 text-sm font-bold rounded-xl disabled:opacity-50 disabled:border-gray-200 disabled:text-gray-400 flex items-center justify-center gap-2 hover:bg-orange-50 transition-colors"
                      >
                        <Square className="w-4 h-4 fill-current" /> إيقاف مؤقت
                      </button>
                    </div>
                  </div>

                  {/* The Queue Table */}
                  <div className="flex-1 overflow-auto">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-gray-50 border-b border-gray-100 text-gray-500">
                        <tr>
                          <th className="px-6 py-4 font-bold">الشركة المستهدفة</th>
                          <th className="px-6 py-4 font-bold">رقم الواتساب</th>
                          <th className="px-6 py-4 font-bold">حالة الإرسال</th>
                          <th className="px-6 py-4 font-bold">موعد التنفيذ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {queue.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4 font-bold text-gray-900">{item.targetName}</td>
                            <td className="px-6 py-4 font-mono text-gray-600" dir="ltr">{item.phone}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
                                item.status === 'Waiting' ? 'bg-orange-50 text-orange-700 border border-orange-100' : 
                                item.status === 'Processing' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                'bg-green-50 text-green-700 border border-green-100'
                              }`}>
                                {item.status === 'Waiting' && <Clock className="w-3 h-3" />}
                                {item.status === 'Processing' && <Activity className="w-3 h-3 animate-spin" />}
                                {item.status === 'Sent' && <CheckCircle2 className="w-3 h-3" />}
                                {getQueueArabicStatus(item.status)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-500 font-medium">{item.scheduledTime}</td>
                          </tr>
                        ))}
                        {queue.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-16 text-center">
                              <div className="flex flex-col items-center justify-center">
                                 <ListOrdered className="w-12 h-12 text-gray-300 mb-3" />
                                 <p className="text-gray-500 font-medium">الطابور فارغ حالياً.</p>
                                 <p className="text-gray-400 text-sm mt-1">اذهب إلى المساعد الذكي للبحث عن شركات وإضافتها إلى هنا.</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== AGENT TAB ===================== */}
          {activeTab === 'agent' && (
            <div className="flex flex-col h-full max-w-5xl mx-auto w-full bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-5 border-b border-gray-100 bg-white flex justify-between items-center shadow-sm z-10 relative">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                     <h3 className="font-bold text-gray-900 text-lg">المساعد الذكي للبحث وبناء المحتوى</h3>
                     <p className="text-xs text-gray-500 mt-0.5">مدعوم بالذكاء الاصطناعي (LeadGen AI)</p>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 bg-green-50 text-green-700 border border-green-100 px-3 py-1.5 rounded-lg text-xs font-bold">
                   <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                   متصل ومستعد للعمل
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 bg-[#F8F9FA] background-grid" dir="ltr">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-4xl mx-auto w-full`}>
                    
                    <div className={`
                      max-w-[90%] md:max-w-[75%]
                      ${msg.role === 'user' ? '' : msg.role === 'system' ? 'w-full max-w-full text-center' : 'flex gap-4'}
                    `} dir="rtl">
                      
                      {msg.role === 'agent' && (
                         <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 mt-1 border border-blue-200 shadow-sm">
                            <Bot className="w-5 h-5" />
                         </div>
                      )}

                      <div className={`
                         p-5 rounded-2xl shadow-sm
                         ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-200' : 
                           msg.role === 'system' ? 'bg-white border border-gray-200 text-gray-500 font-bold text-sm mx-auto shadow-none py-2' : 
                           'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}
                      `}>
                         <div className={`text-[10px] font-bold mb-2 flex items-center gap-1.5 ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                           <Clock className="w-3 h-3" />
                           {msg.timestamp}
                         </div>
                         {typeof msg.content === 'string' ? (
                           <p className="leading-relaxed text-sm md:text-base">{msg.content}</p>
                         ) : (
                           msg.content
                         )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 sm:p-6 bg-white border-t border-gray-100 z-10 relative shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
                <div className="max-w-4xl mx-auto flex items-end gap-3">
                  <div className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-inner relative">
                    <textarea 
                      dir="auto"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => {
                         if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage(e);
                         }
                      }}
                      className="w-full bg-transparent p-4 outline-none text-gray-900 resize-none min-h-[60px] max-h-[150px] leading-relaxed" 
                      placeholder="اكتب طلبك هنا (مثال: ابحث عن فنادق 5 نجوم في دبي وهات أرقام مدراء المبيعات)..."
                      rows={2}
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="h-[60px] px-6 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:bg-gray-300 font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <span className="hidden sm:inline">إرسال الطلب</span>
                    <Send className="w-5 h-5 rotate-180" />
                  </button>
                </div>
                <div className="max-w-4xl mx-auto mt-3 text-center">
                   <p className="text-xs text-gray-400 font-medium">نصيحة: اضغط Enter للإرسال، أو Shift + Enter لسطر جديد. المساعد يستطيع جلب البيانات وتجهيز الرسائل بضغطة زر.</p>
                </div>
              </form>
            </div>
          )}

          {/* ===================== LEADS TAB ===================== */}
          {activeTab === 'leads' && (
            <div className="bg-white border border-gray-200 rounded-2xl flex flex-col h-full min-h-[600px] shadow-sm max-w-7xl mx-auto w-full">
              <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white rounded-t-2xl shrink-0">
                <div>
                  <h3 className="font-bold text-gray-900 text-xl flex items-center gap-3">
                     قاعدة بيانات الشركات
                     <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md border border-blue-100">{leads.length} شركات محفوظة</span>
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">تصفح وأدر جميع الشركات التي تم استخراج بياناتها.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                  <div className="relative w-full sm:w-64">
                    <input 
                       type="text" 
                       placeholder="ابحث بالاسم، القطاع، أو الحالة..." 
                       value={searchQuery}
                       onChange={(e) => setSearchQuery(e.target.value)}
                       className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                    />
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                  </div>
                  <button className="w-full sm:w-auto flex justify-center items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                    <Filter className="w-4 h-4" /> تصفية
                  </button>
                  <button onClick={() => setShowAddLeadModal(true)} className="w-full sm:w-auto flex justify-center items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                    <Plus className="w-4 h-4" /> إضافة يدوية
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto flex-1 bg-gray-50/30">
                <table className="w-full text-right text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-bold">اسم المنشأة</th>
                      <th className="px-6 py-4 font-bold">القطاع المستهدف</th>
                      <th className="px-6 py-4 font-bold">رقم التواصل (واتساب)</th>
                      <th className="px-6 py-4 font-bold">الحالة الحالية</th>
                      <th className="px-6 py-4 font-bold text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-6 py-4">
                           <div className="font-bold text-gray-900 text-base">{lead.name}</div>
                           <div className="text-xs text-gray-400 mt-1">آخر تحديث: {lead.lastContact}</div>
                        </td>
                        <td className="px-6 py-4">
                           <span className="inline-flex items-center gap-1.5 text-gray-600 bg-gray-50 px-2.5 py-1 rounded-md border border-gray-100 font-medium">
                              {lead.sector === 'Hotels' && <Building className="w-3.5 h-3.5 text-blue-500" />}
                              {lead.sector === 'Flights' && <Plane className="w-3.5 h-3.5 text-indigo-500" />}
                              {lead.sector === 'Medical Tourism' && <Activity className="w-3.5 h-3.5 text-teal-500" />}
                              {getArabicSector(lead.sector)}
                           </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600 font-mono text-base" dir="ltr">{lead.phone}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-bold border ${getStatusStyle(lead.status)}`}>
                            {getArabicStatus(lead.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                               onClick={(e) => {
                                 e.stopPropagation();
                                 openWhatsAppWeb(lead.phone, "مرحباً");
                               }}
                               title="مراسلة عبر واتساب ويب"
                               className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                             >
                               <MessageCircle className="w-4 h-4" />
                             </button>
                             <button className="p-2 bg-gray-50 text-gray-400 rounded-lg hover:bg-gray-100 hover:text-gray-600 transition-colors">
                                <MoreVertical className="w-4 h-4" />
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                    {filteredLeads.length === 0 && (
                       <tr>
                          <td colSpan={5} className="px-6 py-16 text-center text-gray-500">
                             لا توجد نتائج مطابقة لبحثك.
                          </td>
                       </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-gray-100 bg-white rounded-b-2xl flex justify-between items-center text-sm text-gray-500">
                 <span>يتم عرض {filteredLeads.length} من أصل {leads.length} شركات</span>
                 <div className="flex gap-1">
                    <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50" disabled>السابق</button>
                    <button className="px-3 py-1 border border-gray-200 rounded bg-blue-50 text-blue-600 font-bold">1</button>
                    <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">2</button>
                    <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">التالي</button>
                 </div>
              </div>
            </div>
          )}

          {/* ===================== SETTINGS TAB ===================== */}
          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-gray-100 bg-white">
                  <h3 className="font-bold text-gray-900 text-xl">إعدادات النظام والأمان</h3>
                  <p className="text-sm text-gray-500 mt-1">تخصيص سرعة الإرسال وحدود الأمان لحماية رقمك من الحظر التلقائي.</p>
                </div>
                
                <div className="p-8 space-y-8 bg-gray-50/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Working Hours Setting */}
                    <div className="space-y-3 bg-white p-5 border border-gray-200 rounded-xl shadow-sm">
                      <label className="flex items-center gap-2 text-sm font-bold text-gray-900">
                         <Clock className="w-4 h-4 text-blue-500" />
                         ساعات العمل التلقائي يومياً
                      </label>
                      <p className="text-xs text-gray-500 mb-2">كم ساعة تفضل أن يعمل فيها الخادم يومياً؟</p>
                      <div className="relative">
                        <select 
                          value={workHours}
                          onChange={(e) => setWorkHours(e.target.value)}
                          className="w-full appearance-none border border-gray-200 bg-gray-50 hover:bg-gray-100 px-4 py-3 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm font-medium cursor-pointer transition-colors"
                        >
                          <option value="8 HOURS">8 ساعات (وضع آمن جداً)</option>
                          <option value="10 HOURS">10 ساعات (الوضع القياسي الموصى به)</option>
                          <option value="12 HOURS">12 ساعة (وضع مكثف)</option>
                        </select>
                      </div>
                    </div>

                    {/* Message Rate Setting */}
                    <div className="space-y-3 bg-white p-5 border border-gray-200 rounded-xl shadow-sm">
                      <label className="flex items-center gap-2 text-sm font-bold text-gray-900">
                         <Send className="w-4 h-4 text-green-500" />
                         معدل إرسال الرسائل
                      </label>
                      <p className="text-xs text-gray-500 mb-2">عدد الرسائل التي سيتم إرسالها في الساعة الواحدة.</p>
                      <div className="relative">
                        <select 
                          value={messageRate}
                          onChange={(e) => setMessageRate(e.target.value)}
                          className="w-full appearance-none border border-gray-200 bg-gray-50 hover:bg-gray-100 px-4 py-3 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm font-medium cursor-pointer transition-colors"
                        >
                          <option value="5 MSG">5 رسائل في الساعة (رسالة كل 12 دقيقة)</option>
                          <option value="10 MSG">10 رسائل في الساعة (رسالة كل 6 دقائق)</option>
                          <option value="15 MSG">15 رسالة في الساعة (تحذير: قد يعرضك للحظر)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Safety Card */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl flex items-start gap-4 border border-blue-100 shadow-sm">
                    <div className="bg-white p-3 rounded-xl shadow-sm shrink-0">
                       <Activity className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-base mb-2">تحليل مستوى الأمان لإعداداتك الحالية</h4>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        بناءً على اختيارك، سيقوم النظام بمراسلة <span className="font-bold bg-white px-2 py-0.5 rounded border border-blue-100 text-blue-800 mx-1">100 شركة جديدة</span> يومياً بشكل آلي في الخلفية. 
                      </p>
                      <div className="mt-4 flex items-center gap-2">
                         <div className="h-2 flex-1 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 w-[95%]"></div>
                         </div>
                         <span className="text-xs font-bold text-green-700">95% آمن من الحظر</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-200 flex justify-end">
                    <button onClick={handleSaveSettings} className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg focus:ring-2 focus:ring-blue-300 focus:outline-none flex justify-center items-center gap-2">
                      <Save className="w-4 h-4" /> حفظ وتطبيق الإعدادات
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
        </div>

        {/* MODAL: Add Manual Lead */}
        {showAddLeadModal && (
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-gray-900 text-lg">إضافة شركة جديدة يدوياً</h3>
                <button onClick={() => setShowAddLeadModal(false)} className="text-gray-400 hover:text-gray-600 bg-white p-1 rounded-lg border border-gray-200 shadow-sm transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddManualLead} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">اسم المنشأة / الشركة</label>
                  <input 
                    type="text" 
                    required 
                    value={newLeadForm.name}
                    onChange={(e) => setNewLeadForm({...newLeadForm, name: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all"
                    placeholder="مثال: فندق الريتز كارلتون"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">رقم الواتساب</label>
                  <input 
                    type="tel" 
                    required 
                    dir="ltr"
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({...newLeadForm, phone: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all text-right"
                    placeholder="+966 50 000 0000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">القطاع</label>
                  <select 
                    value={newLeadForm.sector}
                    onChange={(e) => setNewLeadForm({...newLeadForm, sector: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all appearance-none cursor-pointer"
                  >
                    <option value="Hotels">فنادق وضيافة</option>
                    <option value="Medical Tourism">سياحة علاجية ومستشفيات</option>
                    <option value="Flights">شركات طيران</option>
                  </select>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 text-white font-bold py-2.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                    حفظ وإضافة
                  </button>
                  <button type="button" onClick={() => setShowAddLeadModal(false)} className="px-6 bg-white border border-gray-200 text-gray-700 font-bold py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TOAST NOTIFICATION */}
        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div className="bg-gray-900 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-3 font-bold text-sm">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shrink-0">
                 <Check className="w-4 h-4 text-white" />
              </div>
              {toastMessage}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
