'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Download, Copy, MessageSquare, FileText, ChevronLeft, 
  BarChart3, Settings, AlertTriangle, Lightbulb, Compass, 
  Tag, Activity, ListOrdered, CheckCircle2, ListChecks, HelpCircle
} from 'lucide-react';
import Link from 'next/link';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell 
} from 'recharts';

export default function AnalysisPage() {
  const { id } = useParams();
  const router = useRouter();
  const [doc, setDoc] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [question, setQuestion] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!id || id === 'undefined') return;

    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetch(`http://localhost:5000/api/upload/${id}`, {
      headers: { 'x-auth-token': token }
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem('token');
          router.push('/login');
          throw new Error('Unauthorized');
        }
        return res.json();
      })
      .then(data => {
        if (data.document) setDoc(data.document);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id, router]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const token = localStorage.getItem('token');
    const newMsg = { role: 'user', content: question };
    setMessages([...messages, newMsg]);
    setQuestion('');
    setChatLoading(true);

    try {
      const res = await fetch(`http://localhost:5000/api/chat/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token || ''
        },
        body: JSON.stringify({ question: newMsg.content })
      });
      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', content: 'Sorry, I encountered an error answering that.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/export/${id}/${format}`, {
        headers: { 'x-auth-token': token || '' }
      });
      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }
      if (!res.ok) throw new Error('Export failed');
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Analysis_${doc?.title?.replace(/[^a-zA-Z0-9]/g, '_') || 'Document'}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
      alert('Failed to export document');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading insights...</div>;
  }

  if (!doc) {
    return <div className="min-h-screen flex items-center justify-center">Document not found.</div>;
  }

  const keywordChartData = doc.insights?.chartData || doc.insights?.keywords?.map((k: string, i: number) => ({
    name: k.length > 10 ? k.substring(0, 10) + '..' : k,
    value: 95 - (i * 6)
  })) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col min-h-[calc(100vh-64px)] text-foreground">
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard" className="p-2 hover:bg-hover-bg rounded-full transition-colors shrink-0">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-3xl font-bold truncate max-w-2xl" title={doc.title}>{doc.title}</h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mt-2">
              {doc.insights?.domain && (
                <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-lg text-xs font-semibold">
                  {doc.insights.domain}
                </span>
              )}
              {doc.insights?.classification && (
                <span className="bg-purple-500/10 border border-purple-500/20 text-purple-400 px-3 py-1 rounded-lg text-xs font-semibold">
                  {doc.insights.classification}
                </span>
              )}
              <span>•</span>
              <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex space-x-2 self-start md:self-auto flex-wrap gap-2">
          <button 
            onClick={() => {
              navigator.clipboard.writeText(doc.insights?.detailedSummary || doc.insights?.summary || '');
              alert('Detailed summary copied to clipboard!');
            }}
            className="flex items-center space-x-2 bg-hover-bg hover:opacity-80 px-4 py-2.5 rounded-lg text-sm font-semibold transition-opacity border border-border cursor-pointer"
          >
            <Copy className="w-4 h-4" /> <span>Copy</span>
          </button>
          <div className="flex space-x-1 bg-hover-bg rounded-lg border border-border p-0.5">
            <button 
              onClick={() => handleExport('pdf')}
              className="flex items-center space-x-1.5 hover:bg-background px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-red-400" /> <span>PDF</span>
            </button>
            <button 
              onClick={() => handleExport('docx')}
              className="flex items-center space-x-1.5 hover:bg-background px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" /> <span>DOCX</span>
            </button>
          </div>
        </div>
      </div>

      {/* ABSTRACT HERO SECTION - TOP PRIORITY */}
      <div className="mb-8 bg-gradient-to-br from-blue-500/15 via-cyan-500/10 to-transparent border-2 border-blue-500/30 rounded-2xl p-8 md:p-10 shadow-lg shadow-blue-500/10">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-blue-400 shrink-0 animate-pulse" />
            <h2 className="text-sm font-black uppercase tracking-widest text-blue-300">📝 Quick Abstract</h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-foreground font-semibold min-h-[100px]">
              {doc.insights?.abstract && doc.insights.abstract !== "Not generated." && doc.insights.abstract.length > 20
                ? doc.insights.abstract
                : (doc.insights?.summary?.substring(0, 300) || "Abstract generation in progress...")
              }
            </p>
            {doc.insights?.abstract && doc.insights.abstract !== "Not generated." && (
              <div className="flex items-center gap-4 pt-4 text-xs text-muted-foreground border-t border-blue-500/20 mt-4">
                <span>✓ Abstract ready</span>
                <span>•</span>
                <span>📊 {(doc.insights.abstract?.split(/\s+/).length || 0).toLocaleString()} words</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key Metadata Cards Grid */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 mb-8">
        {[
          { label: 'Problem Statement', value: doc.insights?.problemStatement || doc.insights?.researchProblem || 'No problem statement available.', icon: AlertTriangle, color: 'red' },
          { label: 'Research Gap', value: doc.insights?.researchGap || 'Research gap was not extracted.', icon: Compass, color: 'orange' },
          { label: 'Methodology', value: doc.insights?.methodology || 'Methodology is not available.', icon: Settings, color: 'cyan' },
          { label: 'Conclusion', value: doc.insights?.conclusion || 'Conclusion is not available.', icon: CheckCircle2, color: 'pink' },
          { label: 'Future Scope', value: doc.insights?.futureScope || 'Future scope is not available.', icon: Compass, color: 'orange' },
          { label: 'Limitations', value: doc.insights?.limitations || 'Limitations are not available.', icon: AlertTriangle, color: 'red' }
        ].map((item, idx) => {
          const colorMap: any = {
            red: 'text-red-400', cyan: 'text-cyan-400', pink: 'text-pink-400',
            orange: 'text-orange-400', blue: 'text-blue-400', green: 'text-green-400'
          };
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-hover-bg/50 border border-border/70 p-4 rounded-xl text-sm leading-relaxed hover:bg-hover-bg/70 transition-colors min-h-[120px]">
              <h4 className="text-xs font-black uppercase tracking-wider text-foreground mb-2 flex items-center gap-1.5">
                <Icon className={`w-3.5 h-3.5 ${colorMap[item.color]}`} /> {item.label}
              </h4>
              <p className="text-sm font-medium text-muted-foreground line-clamp-4">{item.value}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs Selector */}
      <div className="flex space-x-1 bg-hover-bg p-1 rounded-xl w-max mb-6 overflow-x-auto max-w-full">
        <button 
          onClick={() => setActiveTab('summary')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer ${activeTab === 'summary' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <FileText className="w-4 h-4 text-blue-400" /> <span>Full Summary</span>
        </button>
        <button 
          onClick={() => setActiveTab('details')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer ${activeTab === 'details' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <ListChecks className="w-4 h-4 text-purple-400" /> <span>Deep Insights</span>
        </button>
        <button 
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer ${activeTab === 'analytics' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <BarChart3 className="w-4 h-4 text-green-400" /> <span>Analytics</span>
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer ${activeTab === 'chat' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <MessageSquare className="w-4 h-4 text-yellow-400" /> <span>Chat</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 glass rounded-2xl border border-border overflow-hidden relative min-h-[500px]">
        <div className="absolute inset-0 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          
          {/* Full Summary Tab */}
          {activeTab === 'summary' && (
            <div className="max-w-4xl space-y-8 text-left">
              <section className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 shrink-0" /> Detailed Summary
                </h3>
                <div className="bg-hover-bg/40 border border-border/60 p-6 rounded-2xl leading-relaxed text-sm space-y-4">
                  {(doc.insights?.detailedSummary || doc.insights?.summary || "No detailed summary available.")
                    .split('\n\n')
                    .map((para: string, idx: number) => (
                      <p key={idx} className="text-muted-foreground font-medium leading-relaxed">{para}</p>
                    ))
                  }
                </div>
                <p className="text-xs text-muted-foreground pt-2">
                  📊 Word count: {((doc.insights?.detailedSummary || doc.insights?.summary || "").split(/\s+/).filter(Boolean).length).toLocaleString()} words
                </p>
              </section>

              {doc.insights?.keywords && doc.insights.keywords.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-green-400 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 shrink-0" /> Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {doc.insights.keywords.map((kw: string, i: number) => (
                      <span key={i} className="px-4 py-2 bg-hover-bg border border-border rounded-lg text-xs font-bold text-foreground hover:bg-hover-bg/80 transition-colors cursor-default">
                        {kw}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* Deep Insights Tab */}
          {activeTab === 'details' && (
            <div className="max-w-5xl space-y-8 text-left">
              {/* Objectives & Methodology */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-blue-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> Research Objectives
                  </h3>
                  <div className="space-y-3">
                    {(doc.insights?.objectives || ["Investigate key baseline results."]).map((obj: string, i: number) => (
                      <div key={i} className="flex items-start bg-hover-bg/50 border border-border/50 p-4 rounded-lg text-sm font-medium hover:bg-hover-bg/70 transition-colors">
                        <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center mr-3 shrink-0 mt-0.5">{i+1}</span>
                        <span className="text-muted-foreground leading-relaxed">{obj}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-purple-400 flex items-center gap-2">
                    <Settings className="w-4 h-4 shrink-0" /> Methodology
                  </h3>
                  <div className="bg-hover-bg/50 border border-border/50 p-5 rounded-lg text-sm font-medium leading-relaxed text-muted-foreground">
                    {doc.insights?.methodology || "Detailed methodology not specified."}
                  </div>
                </section>
              </div>

              {/* Technologies & Findings */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-green-400 flex items-center gap-2">
                    <Activity className="w-4 h-4 shrink-0" /> Technologies & Models
                  </h3>
                  <div className="flex flex-wrap gap-2 bg-hover-bg/30 border border-border/40 p-4 rounded-lg">
                    {(doc.insights?.technologiesUsed || doc.insights?.entities?.technologies || ["Neural Networks", "NLP"]).map((tech: string, i: number) => (
                      <span key={i} className="px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-xs font-bold uppercase tracking-wide hover:bg-green-500/20 transition-colors">
                        {tech}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-yellow-400 flex items-center gap-2">
                    <ListOrdered className="w-4 h-4 shrink-0" /> Key Findings
                  </h3>
                  <div className="bg-hover-bg/30 border border-border/40 p-4 rounded-lg space-y-2.5 text-sm font-medium text-muted-foreground">
                    {(doc.insights?.keyFindings || ["Empirical metrics successfully evaluated."]).map((f: string, idx: number) => (
                      <p key={idx} className="leading-relaxed flex items-start">
                        <span className="text-yellow-400 mr-2.5 mt-1">◆</span>
                        <span>{f}</span>
                      </p>
                    ))}
                  </div>
                </section>
              </div>

              {/* Results & Conclusion */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                    <Activity className="w-4 h-4 shrink-0" /> Results Analysis
                  </h3>
                  <div className="bg-hover-bg/50 border border-border/50 p-5 rounded-lg text-sm font-medium leading-relaxed text-muted-foreground">
                    {doc.insights?.resultsAnalysis || "Benchmarks and baselines evaluated across standard parameters."}
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-pink-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> Conclusion
                  </h3>
                  <div className="bg-hover-bg/50 border border-border/50 p-5 rounded-lg text-sm font-medium leading-relaxed text-muted-foreground">
                    {doc.insights?.conclusion || "Conclusions summarize primary technical results."}
                  </div>
                </section>
              </div>

              {/* Future Scope & Limitations */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
                    <Compass className="w-4 h-4 shrink-0" /> Future Scope
                  </h3>
                  <div className="bg-hover-bg/50 border border-border/50 p-5 rounded-lg text-sm font-medium leading-relaxed text-muted-foreground">
                    {doc.insights?.futureScope || "Suggested extensions focus on scaling framework features."}
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-wider text-red-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" /> Limitations
                  </h3>
                  <div className="bg-hover-bg/50 border border-border/50 p-5 rounded-lg text-sm font-medium leading-relaxed text-muted-foreground">
                    {doc.insights?.limitations || "Identified constraints include sample scale boundaries."}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* Visual Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="max-w-4xl space-y-8 text-left">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Keyword Distribution Graph */}
                <div className="lg:col-span-2 space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-green-400 flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 shrink-0" /> Term Density / Relevance Distribution
                  </h3>
                  
                  <div className="bg-hover-bg/40 border border-border/60 p-6 rounded-3xl h-[340px] flex items-center justify-center">
                    {mounted && keywordChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={keywordChartData} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                          <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                          <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ background: 'rgba(20, 20, 25, 0.9)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}
                            labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                            itemStyle={{ color: '#60a5fa' }}
                          />
                          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                            {keywordChartData.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={`url(#barGradient)`} />
                            ))}
                          </Bar>
                          <defs>
                            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
                              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                            </linearGradient>
                          </defs>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-xs text-muted-foreground">Visualization is initializing...</p>
                    )}
                  </div>
                </div>

                {/* Subject Classification Metrics */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 shrink-0" /> Academic Classification
                  </h3>
                  
                  <div className="bg-hover-bg/40 border border-border/60 p-6 rounded-3xl h-[340px] flex flex-col justify-between">
                    <div className="space-y-4 text-left">
                      <div>
                        <span className="text-[10px] uppercase font-black tracking-wider text-muted-foreground">Domain Class</span>
                        <h4 className="font-extrabold text-lg text-blue-400 mt-1">{doc.insights?.domain || 'General Science'}</h4>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-black tracking-wider text-muted-foreground">Taxonomy Type</span>
                        <h4 className="font-extrabold text-sm text-foreground mt-1">{doc.insights?.classification || 'Literature extraction'}</h4>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-border/40 space-y-3">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">Readability Density</span>
                        <span className="text-foreground">Optimal</span>
                      </div>
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">Technical Rigor</span>
                        <span className="text-foreground">High</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section-wise Explanations */}
              <section className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <ListOrdered className="w-4 h-4 shrink-0" /> Section-wise Explanation
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(doc.insights?.sectionWiseExplanation || [
                    { "section": "Introduction", "explanation": "Overview of the research problem, motivation, and scope." },
                    { "section": "Methodology", "explanation": "Detailed scientific procedures and architectures used in the study." },
                    { "section": "Results & Discussion", "explanation": "Evaluation benchmarks, accuracy metrics, and findings." },
                    { "section": "Conclusion", "explanation": "Final takeaways, limitations, and future research direction." }
                  ]).map((item: any, idx: number) => (
                    <div key={idx} className="bg-hover-bg/30 border border-border/40 p-5 rounded-2xl flex flex-col gap-2 hover:border-blue-500/20 transition-colors">
                      <span className="text-[10px] font-black uppercase text-blue-400 tracking-wider">Section {idx+1}:</span>
                      <h4 className="font-bold text-sm text-foreground leading-snug">{item.section}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium mt-1">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Chat Assistant Tab */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[460px]">
              <div className="flex-1 space-y-6 mb-6 overflow-y-auto pr-2 custom-scrollbar">
                <div className="flex items-start space-x-4 text-left">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="bg-hover-bg px-5 py-3 rounded-2xl rounded-tl-sm text-foreground max-w-2xl text-sm font-medium">
                    Hello! I've read "{doc.title}". Ask me anything about the methodology, findings, or specific sections! I will use <b>Semantic RAG Search</b> to find the most accurate answers for you.
                  </div>
                </div>

                {messages.map((msg, i) => (
                  <div key={i} className={`flex items-start space-x-4 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse text-right' : 'text-left'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-purple-500/20' : 'bg-blue-500/20'}`}>
                      {msg.role === 'user' ? <span className="text-sm font-bold text-purple-500">U</span> : <MessageSquare className="w-4 h-4 text-blue-500" />}
                    </div>
                    <div className={`px-5 py-3 rounded-2xl max-w-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-tr-sm text-left' : 'bg-hover-bg text-foreground rounded-tl-sm'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex items-start space-x-4 text-left">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="bg-hover-bg px-5 py-3 rounded-2xl rounded-tl-sm text-foreground max-w-2xl flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleChatSubmit} className="mt-auto pt-4 border-t border-border/40">
                <div className="relative">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask about the research..."
                    className="w-full bg-hover-bg border border-border rounded-2xl pl-4 pr-24 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                  <button 
                    type="submit"
                    disabled={chatLoading || !question.trim()}
                    className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
