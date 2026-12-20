'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FileText, Brain, MessageSquare, BarChart3, Zap, Shield } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('token')) {
      router.push('/dashboard');
    }
  }, [router]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-2">
      {/* Hero Section */}
      <section className="w-full py-20 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-3/4 h-96 bg-blue-600/20 blur-[120px] rounded-full -z-10" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full -z-10" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-4xl px-4"
        >
          <div className="inline-flex items-center space-x-2 glass px-4 py-2 rounded-full mb-8">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
            </span>
            <span className="text-sm font-medium text-blue-200">Gemini 2.5 Powered Analysis</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Analyze Research Papers with <span className="text-gradient">Superhuman AI</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Upload any PDF or DOCX. Get intelligent summaries, extract key methodologies, and chat with documents without extra complexity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 bg-foreground text-background rounded-full font-semibold hover:opacity-90 transition-opacity shadow-[0_0_40px_rgba(59,130,246,0.3)]"
            >
              Start Analyzing for Free
            </Link>
            <Link 
              href="#how-it-works"
              className="w-full sm:w-auto px-8 py-4 glass text-foreground rounded-full font-semibold hover:bg-hover-bg transition-colors"
            >
              See How It Works
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="w-full max-w-7xl mx-auto py-20 px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Powerful Features Built for Researchers</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard 
            href="/dashboard"
            icon={<FileText className="w-8 h-8 text-blue-400" />}
            title="Smart Summarization"
            desc="Choose summary length. Get precise, context-aware abstracts without losing technical depth."
          />
          <FeatureCard 
            href="/dashboard"
            icon={<Brain className="w-8 h-8 text-purple-400" />}
            title="Deep Insights Extraction"
            desc="Extract objectives, methodologies, gaps, future scope, and key findings automatically with AI."
          />
          <FeatureCard 
            href="/dashboard"
            icon={<MessageSquare className="w-8 h-8 text-green-400" />}
            title="Chat with Paper"
            desc="RAG Reranking. Ask specific questions about methodologies, formulas, or datasets and get answers instantly."
          />
          <FeatureCard 
            href="/dashboard"
            icon={<BarChart3 className="w-8 h-8 text-orange-400" />}
            title="Keyword Analysis"
            desc="Visualize key term distributions, subject domains, and academic classifications to quickly sort studies."
          />
          <FeatureCard 
            href="/dashboard"
            icon={<Shield className="w-8 h-8 text-pink-400" />}
            title="Secure & Private"
            desc="Your academic documents are protected. Insights and raw texts are secured and never used to train public models."
          />
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="w-full max-w-5xl mx-auto py-20 px-6 mb-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">How It Works</h2>
        <div className="flex flex-col md:flex-row items-center justify-between space-y-8 md:space-y-0 md:space-x-8">
          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center text-2xl font-bold mb-4">1</div>
            <h3 className="text-xl font-semibold mb-2">Upload Papers</h3>
            <p className="text-muted-foreground">Drag & drop your research articles (PDF or DOCX) into your dashboard.</p>
          </div>
          <div className="hidden md:block w-16 h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/50 to-purple-500/0" />
          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-2xl font-bold mb-4">2</div>
            <h3 className="text-xl font-semibold mb-2">AI Extraction</h3>
            <p className="text-muted-foreground">AI parses methodologies, objectives, findings, and creates visual mappings in seconds.</p>
          </div>
          <div className="hidden md:block w-16 h-0.5 bg-gradient-to-r from-purple-500/0 via-purple-500/50 to-pink-500/0" />
          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto bg-pink-500/20 text-pink-400 rounded-full flex items-center justify-center text-2xl font-bold mb-4">3</div>
            <h3 className="text-xl font-semibold mb-2">Chat with Context</h3>
            <p className="text-muted-foreground">Ask precise questions about your research and get answers directly from the document context.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function FeatureCard({ icon, title, desc, href }: { icon: React.ReactNode, title: string, desc: string, href: string }) {
  return (
    <Link href={href} className="block group h-full">
      <motion.div 
        whileHover={{ y: -5 }}
        className="glass p-8 rounded-3xl hover:bg-hover-bg transition-all duration-300 h-full relative"
      >
        <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </div>
        <div className="bg-hover-bg w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
          {icon}
        </div>
        <h3 className="text-xl font-semibold mb-3 group-hover:text-blue-500 transition-colors text-foreground">{title}</h3>
        <p className="text-muted-foreground leading-relaxed text-sm">{desc}</p>
      </motion.div>
    </Link>
  );
}
