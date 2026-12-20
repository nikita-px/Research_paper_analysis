'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import UploadZone from '@/components/UploadZone';
import Link from 'next/link';
import { FileText, Clock, ChevronRight } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = (token: string) => {
    fetch('http://localhost:5000/api/upload', {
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
        if (data.documents) {
          setHistory(data.documents);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchHistory(token);
  }, [router]);

  return (
    <div className="min-h-screen px-4 py-12 md:px-12 max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 relative">
      {/* Left Column: Upload New Analysis */}
      <div className="w-full lg:w-2/3">
        <div className="mb-10">
          <h1 className="text-3xl font-bold mb-2 text-foreground">New Analysis</h1>
          <p className="text-muted-foreground text-sm">Upload a research paper to extract structural methodologies and insights instantly.</p>
        </div>
        <UploadZone onUploadComplete={() => {
          const token = localStorage.getItem('token');
          if (token) fetchHistory(token);
        }} />
      </div>

      {/* Right Column: Historical List */}
      <div className="w-full lg:w-1/3">
        <div className="glass rounded-3xl p-6 border border-border h-full flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4">
              <h2 className="text-xl font-bold flex items-center text-foreground gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                Recent Analyses
              </h2>
            </div>

            {loading ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 bg-hover-bg rounded-2xl border border-border" />
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground flex flex-col items-center">
                <FileText className="w-12 h-12 mb-3 text-muted-foreground/30" />
                <p className="text-sm font-medium">No previous papers uploaded</p>
                <p className="text-xs mt-1">Files you analyze will show up here.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {history.map((doc: any) => {
                  return (
                    <div 
                      key={doc._id}
                      className="flex items-center gap-3 p-4 bg-hover-bg hover:bg-glass-bg border border-border rounded-2xl transition-all duration-200 group"
                    >
                      <div className="flex-1 min-w-0">
                        <Link 
                          href={`/analysis/${doc._id}`}
                          className="block"
                        >
                          <h4 className="font-bold text-sm line-clamp-1 group-hover:text-blue-500 transition-colors text-foreground">
                            {doc.title || doc.originalFilename}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1 font-medium">
                            {new Date(doc.createdAt).toLocaleDateString()} • {doc.insights?.domain || 'Research'}
                          </p>
                        </Link>
                      </div>
                      
                      <Link href={`/analysis/${doc._id}`}>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
