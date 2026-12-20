'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UploadZone({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'completed' | 'failed'>('idle');
  const [summaryLength, setSummaryLength] = useState(500);
  const [summaryStyle, setSummaryStyle] = useState<'academic' | 'bullet_points' | 'layman'>('academic');

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleFiles = (incomingFiles: FileList) => {
    if (incomingFiles.length === 0) return;
    const f = incomingFiles[0];
    if (f.type === 'application/pdf' || f.name.endsWith('.docx')) {
      setFile(f);
      setUploadStatus('idle');
    } else {
      alert(`"${f.name}" is not a valid format. Only PDF and DOCX files are allowed.`);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const removeFile = () => {
    setFile(null);
    setUploadStatus('idle');
  };

  const handleProcess = async () => {
    if (!file && !pastedText) return;
    
    setIsUploading(true);
    setUploadStatus('uploading');
    const token = localStorage.getItem('token');
    
    // If user pasted text
    if (!file && pastedText) {
      if (!pastedText || pastedText.trim().length === 0) {
        alert("No readable text found in pasted input");
        return;
      }
      try {
        const formData = new FormData();
        formData.append('text', pastedText);
        formData.append('summaryLength', summaryLength.toString());
        formData.append('summaryStyle', summaryStyle);

        const res = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          headers: { 'x-auth-token': token || '' },
          body: formData
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Failed to analyze text');
        }

        const data = await res.json();

        setPastedText('');
        if (onUploadComplete) await onUploadComplete();
        if (data?.document?._id) {
          router.push(`/analysis/${data.document._id}`);
          return;
        }
      } catch (err: any) {
        alert("Error: " + err.message);
      } finally {
        setIsUploading(false);
        setUploadStatus('idle');
      }
      return;
    }

    // If user uploaded a file
    if (file) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('summaryLength', summaryLength.toString());
        formData.append('summaryStyle', summaryStyle);

        const res = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          headers: {
            'x-auth-token': token || ''
          },
          body: formData
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Upload failed');
        }

        const data = await res.json();

        setUploadStatus('completed');
        setFile(null);
        if (onUploadComplete) await onUploadComplete();
        if (data?.document?._id) {
          router.push(`/analysis/${data.document._id}`);
          return;
        }
      } catch (err: any) {
        console.error('Error uploading file:', err);
        setUploadStatus('failed');
        alert(`Upload failed: ${err.message}`);
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* File Drop Boundary */}
      <div 
        className={`relative border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 ${
          dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-border glass hover:bg-hover-bg'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center">
            <Upload className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-1 text-foreground">Upload Research Paper</h3>
            <p className="text-muted-foreground text-sm">Drag & drop your PDF or DOCX file here</p>
          </div>
          <div className="flex items-center space-x-4 w-full my-2">
            <div className="flex-1 h-px bg-border" />
            <span className="text-sm text-muted-foreground font-medium">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>
          <label className="cursor-pointer px-6 py-2 bg-hover-bg hover:opacity-80 rounded-full text-sm font-medium transition-opacity text-foreground border border-border">
            Browse File
            <input 
              type="file" 
              className="hidden" 
              accept=".pdf,.docx" 
              onChange={(e) => e.target.files && handleFiles(e.target.files)} 
            />
          </label>
        </div>
      </div>

      {/* Selected File Preview */}
      <AnimatePresence>
        {file && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="glass rounded-3xl p-6 border border-border space-y-3"
          >
            <h4 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2">Selected Paper</h4>
            <div className="flex items-center justify-between bg-hover-bg/70 px-4 py-3 rounded-2xl border border-border/40 text-sm">
              <div className="flex items-center space-x-3 min-w-0">
                <FileText className="w-5 h-5 text-blue-400 shrink-0" />
                <div className="min-w-0 text-left">
                  <p className="font-bold text-xs truncate max-w-[200px] sm:max-w-xs text-foreground">{file.name}</p>
                  <p className="text-[10px] text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isUploading && uploadStatus === 'uploading' && (
                  <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                )}
                {uploadStatus === 'completed' && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
                {uploadStatus === 'failed' && (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                
                {!isUploading && (
                  <button 
                    onClick={removeFile} 
                    className="p-1 hover:bg-border rounded-full transition-colors text-muted-foreground cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Paste Raw Text Option */}
      {!file && (
        <div className="glass rounded-3xl p-6 border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Or Paste Raw Text</h3>
          <textarea 
            rows={4}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste research abstract or content here..."
            className="w-full bg-hover-bg border border-border rounded-xl p-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
          />
        </div>
      )}

      {/* Settings Panel */}
      <div className="glass rounded-3xl p-6 border border-border space-y-6">
        <div>
          <h3 className="text-sm font-bold text-foreground mb-3">Summary Length</h3>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground font-semibold">Target Word Count</span>
            <span className="text-sm font-black text-blue-400">{summaryLength} words</span>
          </div>
          <input 
            type="range" 
            min="100" 
            max="2000" 
            step="100"
            value={summaryLength}
            onChange={(e) => setSummaryLength(parseInt(e.target.value))}
            className="w-full h-2 bg-hover-bg rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>Short (100w)</span>
            <span>Detailed (2000w)</span>
          </div>
          
          {/* Quick presets */}
          <div className="flex gap-2 mt-3 flex-wrap">
            {[250, 500, 1000, 1500].map(val => (
              <button
                key={val}
                type="button"
                onClick={() => setSummaryLength(val)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                  summaryLength === val 
                    ? 'bg-blue-600/20 text-blue-400 border-blue-500/50' 
                    : 'bg-hover-bg text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {val === 250 ? 'Quick (250w)' : val === 500 ? 'Standard (500w)' : val === 1000 ? 'Deep Dive (1000w)' : 'Full Study (1500w)'}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-border/40 pt-4">
          <h3 className="text-sm font-bold text-foreground mb-3">Summary Style</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'academic', label: 'Academic & Formal', desc: 'Precise scientific language for researchers.', color: 'text-purple-400', bg: 'hover:border-purple-500/30' },
              { id: 'bullet_points', label: 'Key Highlights', desc: 'Structured bullet points for fast reading.', color: 'text-green-400', bg: 'hover:border-green-500/30' },
              { id: 'layman', label: 'Plain English', desc: 'Simplified terms for general audiences.', color: 'text-orange-400', bg: 'hover:border-orange-500/30' }
            ].map(style => (
              <button
                key={style.id}
                type="button"
                onClick={() => setSummaryStyle(style.id as any)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[100px] ${style.bg} ${
                  summaryStyle === style.id 
                    ? 'bg-hover-bg/80 border-blue-500 shadow-md shadow-blue-500/5' 
                    : 'bg-hover-bg/30 border-border/70 hover:bg-hover-bg/50'
                }`}
              >
                <div>
                  <h4 className={`text-xs font-black uppercase tracking-wider ${style.color}`}>{style.label}</h4>
                  <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed font-medium">{style.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <button 
        onClick={handleProcess}
        disabled={(!file && !pastedText) || isUploading}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all disabled:opacity-50 disabled:hover:shadow-none flex items-center justify-center cursor-pointer"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Analyzing Paper...
          </>
        ) : (
          "Generate Insights"
        )}
      </button>
    </div>
  );
}
