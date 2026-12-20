import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileText, Brain, MessageSquare, BarChart3, Zap, Shield, ChevronLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

// Define the static content for each feature
const featureData = {
  'smart-summarization': {
    title: 'Smart Summarization',
    subtitle: 'Distill hours of reading into minutes.',
    icon: FileText,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/20',
    description: 'Our Smart Summarization feature uses advanced Large Language Models to read through dense, complex research papers and generate concise, accurate summaries. Choose between a quick 100-word overview or a detailed 2000-word deep dive without losing technical context.',
    capabilities: [
      'Customizable summary lengths (100w to 2000w)',
      'Context-aware preservation of technical jargon',
      'Bullet-point executive summaries',
      'One-click export to PDF and DOCX'
    ]
  },
  'deep-insights': {
    title: 'Deep Insights Extraction',
    subtitle: 'Unlock the hidden structure of any paper.',
    icon: Brain,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/20',
    description: 'Stop manually hunting for the core elements of a research paper. We automatically parse the document to extract the exact Problem Statement, Methodology used, Key Findings, and even the stated Limitations and Future Scope.',
    capabilities: [
      'Automatic methodology identification',
      'Extraction of primary research objectives',
      'Clear outlining of research gaps and limitations',
      'Domain and topic classification'
    ]
  },
  'chat-with-paper': {
    title: 'Chat with Paper',
    subtitle: 'Your personal AI research assistant.',
    icon: MessageSquare,
    color: 'text-green-500',
    bgColor: 'bg-green-500/20',
    description: 'Transform passive reading into an interactive conversation. Ask specific questions about datasets, clarify complex formulas, or request counter-arguments. The AI retains the full context of the uploaded document.',
    capabilities: [
      'Interactive Q&A based solely on the document context',
      'Clarification of complex terminology',
      'Comparison of different sections within the text',
      'Persistent chat history for each analysis'
    ]
  },
  'keyword-analysis': {
    title: 'Keyword Analysis',
    subtitle: 'Understand the core focus instantly.',
    icon: BarChart3,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/20',
    description: 'Quickly grasp the thematic focus of any academic paper. We generate a semantic map of the most important keywords and phrases, allowing you to quickly determine if the paper is highly relevant to your own research domain.',
    capabilities: [
      'Automated extraction of primary and secondary keywords',
      'Semantic grouping of related concepts',
      'Frequency and relevance scoring',
      'Quick-scan tags for easy organization'
    ]
  },
  'lightning-fast': {
    title: 'Lightning Fast Processing',
    subtitle: 'Zero wait time. Maximum productivity.',
    icon: Zap,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/20',
    description: 'Powered by Google Gemini 1.5 Pro, our processing pipeline reads and analyzes 50+ page technical documents in a matter of seconds. Say goodbye to loading bars and hello to instant research insights.',
    capabilities: [
      'Sub-10 second processing times for average papers',
      'Optimized PDF and DOCX parsing pipelines',
      'Concurrent analysis generation',
      'High-availability infrastructure'
    ]
  },
  'secure-private': {
    title: 'Secure & Private',
    subtitle: 'Your research stays yours.',
    icon: Shield,
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/20',
    description: 'We understand the importance of confidentiality in research. Your uploaded papers are encrypted in transit and at rest. We maintain strict privacy policies and guarantee that your private documents are never used to train public AI models.',
    capabilities: [
      'End-to-end encryption for document uploads',
      'No public model training on your private data',
      'Secure, authenticated dashboard access',
      'Instant document deletion capabilities'
    ]
  }
};

export default async function FeaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const feature = featureData[slug as keyof typeof featureData];

  if (!feature) {
    notFound();
  }

  const Icon = feature.icon;

  return (
    <div className="min-h-screen bg-background pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-6">
        {/* Navigation */}
        <Link href="/#features" className="inline-flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-12">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Features</span>
        </Link>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <div>
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${feature.bgColor} ${feature.color} mb-8`}>
              <Icon className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6">
              {feature.title}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {feature.subtitle}
            </p>
            <p className="text-foreground leading-relaxed">
              {feature.description}
            </p>
            
            <div className="mt-10">
              <Link 
                href="/dashboard"
                className="inline-flex items-center space-x-2 bg-foreground text-background px-8 py-4 rounded-full font-semibold hover:opacity-90 transition-opacity"
              >
                <span>Try it now for free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          
          {/* Visual Representation (Abstract shape to represent professional SaaS) */}
          <div className="relative h-[400px] w-full rounded-3xl glass border border-border flex items-center justify-center overflow-hidden">
             <div className={`absolute w-full h-full opacity-20 bg-gradient-to-br from-transparent to-current ${feature.color}`} />
             <Icon className={`w-48 h-48 opacity-10 ${feature.color}`} />
             <div className="absolute inset-0 bg-background/5 backdrop-blur-[2px]" />
             
             {/* Mock UI Card */}
             <div className="relative z-10 glass bg-background/80 p-6 rounded-2xl border border-border w-3/4 shadow-2xl">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-8 h-8 rounded-lg ${feature.bgColor} flex items-center justify-center`}>
                     <Icon className={`w-4 h-4 ${feature.color}`} />
                  </div>
                  <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                </div>
                <div className="space-y-3">
                  <div className="h-2 w-full bg-muted rounded animate-pulse" />
                  <div className="h-2 w-5/6 bg-muted rounded animate-pulse" />
                  <div className="h-2 w-4/6 bg-muted rounded animate-pulse" />
                </div>
             </div>
          </div>
        </div>

        {/* Capabilities Section */}
        <div className="glass rounded-3xl p-10 border border-border">
          <h2 className="text-2xl font-bold mb-8 text-foreground text-center">Key Capabilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {feature.capabilities.map((cap, idx) => (
              <div key={idx} className="flex items-start space-x-4 p-4 rounded-2xl bg-hover-bg">
                <CheckCircle2 className={`w-6 h-6 flex-shrink-0 ${feature.color}`} />
                <span className="text-foreground font-medium">{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
