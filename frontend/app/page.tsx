'use client';

import { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Sparkles, Volume2, Download, Loader2, CheckCircle2, AlertCircle, Languages, Zap, FileUp, Wand2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type Language = 'english' | 'hindi' | 'hinglish';

interface ExplanationResponse {
  success: boolean;
  explanation: string;
}

interface AudioResponse {
  success: boolean;
  audioId: string;
  audioUrl: string;
}

// Floating particles component
const FloatingParticles = () => {
  if (typeof window === 'undefined') return null;
  
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full opacity-20"
          initial={{
            x: Math.random() * (window.innerWidth || 1920),
            y: Math.random() * (window.innerHeight || 1080),
          }}
          animate={{
            y: [null, Math.random() * (window.innerHeight || 1080)],
            x: [null, Math.random() * (window.innerWidth || 1920)],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<Language>('english');
  const [extractedText, setExtractedText] = useState('');
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [generatingAudio, setGeneratingAudio] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setText('');
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setFile(null);
  };

  const handleUpload = async () => {
    setLoading(true);
    setError('');
    setExtractedText('');
    setExplanation('');

    try {
      const formData = new FormData();
      if (file) {
        formData.append('document', file);
      } else if (text) {
        formData.append('text', text);
      } else {
        setError('Please upload a document or paste text');
        setLoading(false);
        return;
      }

      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setExtractedText(response.data.text);
    } catch (err: any) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('ECONNREFUSED')) {
        setError('Cannot connect to backend server. Please make sure the backend is running on port 3001.');
      } else {
        setError(err.response?.data?.error || 'Failed to upload document');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateExplanation = async () => {
    if (!extractedText && !text) {
      setError('Please upload a document or paste text first');
      return;
    }

    setLoading(true);
    setError('');
    setExplanation('');

    try {
      const response = await axios.post<ExplanationResponse>(
        `${API_URL}/api/explanation/generate`,
        {
          text: extractedText || text,
          language,
        }
      );

      setExplanation(response.data.explanation);
    } catch (err: any) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('ECONNREFUSED')) {
        setError('Cannot connect to backend server. Please make sure the backend is running on port 3001.');
      } else {
        setError(err.response?.data?.error || 'Failed to generate explanation');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!explanation) {
      setError('Please generate an explanation first');
      return;
    }

    setGeneratingAudio(true);
    setError('');
    setAudioUrl(null);

    try {
      const response = await axios.post<AudioResponse>(
        `${API_URL}/api/audio/generate`,
        {
          explanation,
          language,
        }
      );

      setAudioUrl(`${API_URL}${response.data.audioUrl}`);
    } catch (err: any) {
      if (err.code === 'ERR_NETWORK' || err.message?.includes('ECONNREFUSED')) {
        setError('Cannot connect to backend server. Please make sure the backend is running on port 3001.');
      } else {
        setError(err.response?.data?.error || 'Failed to generate audio');
      }
    } finally {
      setGeneratingAudio(false);
    }
  };

  const handleDownloadAudio = () => {
    if (audioUrl) {
      const link = document.createElement('a');
      link.href = audioUrl;
      link.download = `explanation-audio.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen animated-gradient grid-pattern relative">
      {/* Floating particles */}
      <FloatingParticles />

      <div className="container mx-auto px-4 py-16 max-w-6xl relative z-10">
        {/* Header with complex design */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-16 relative"
        >
          {/* Decorative elements */}
          <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-32 h-32 border border-white/10 rounded-full blur-3xl" />
          <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 w-16 h-16 border border-white/20 rounded-full blur-xl" />
          
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center justify-center mb-6"
          >
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-2 border-white/20 rounded-full"
              />
              <Sparkles className="w-20 h-20 text-white relative z-10 p-4" />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-7xl font-black mb-6 text-gradient tracking-tight"
          >
            EXPLAIN IT
            <br />
            <span className="text-6xl">SIMPLY</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-xl text-gray-400 font-light tracking-wider uppercase"
          >
            Transform Complexity Into Clarity
          </motion.p>

          {/* Animated underline */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "200px" }}
            transition={{ duration: 1, delay: 0.8 }}
            className="h-px bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto mt-6"
          />
        </motion.div>

        {/* Upload Card - Complex Design */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mb-8"
        >
          <Card className="glass-strong neon-border hover-lift overflow-hidden relative group">
            {/* Shimmer effect */}
            <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 border-white/20" />
            <div className="absolute top-0 right-0 w-20 h-20 border-t-2 border-r-2 border-white/20" />
            <div className="absolute bottom-0 left-0 w-20 h-20 border-b-2 border-l-2 border-white/20" />
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-white/20" />

            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-3xl font-bold text-white mb-2">
                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                  <FileUp className="w-6 h-6" />
                </div>
                Document Input
              </CardTitle>
              <CardDescription className="text-gray-400 text-base">
                Upload your document or paste text to begin the transformation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 relative z-10">
              {/* File Upload with custom styling */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="space-y-3"
              >
                <label className="text-sm font-semibold text-gray-300 flex items-center gap-2 uppercase tracking-wider">
                  <FileText className="w-4 h-4" />
                  Upload Document
                </label>
                <div className="relative w-full">
  {/* Hidden native input */}
  <input
    id="file-upload"
    type="file"
    accept=".pdf,.png,.jpg,.jpeg"
    onChange={handleFileChange}
    className="hidden"
  />

  {/* Custom upload UI */}
  <label
    htmlFor="file-upload"
    className="
      flex items-center justify-center gap-3
      h-14 w-full cursor-pointer
      rounded-xl border border-white/10
      bg-black/50 backdrop-blur-sm
      text-white/80
      transition-all duration-300
      hover:border-primary/60 hover:bg-white/5
      focus-within:ring-2 focus-within:ring-primary/50
    "
  >
    {/* Upload Icon */}
    <svg
      className="w-5 h-5 text-white/70"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-8m0 0L8 12m4-4l4 4M20 16v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2" />
    </svg>

    <span className="text-base font-medium">
      Upload file
      <span className="text-white/40 text-sm ml-1">
        (PDF, PNG, JPG)
      </span>
    </span>
  </label>
</div>

              </motion.div>

              {/* Divider with style */}
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-black px-4 text-gray-500 text-xs uppercase tracking-widest font-bold">OR</span>
                </div>
              </div>

              {/* Text Input */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="space-y-3"
              >
                <label className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
                  Paste Text Content
                </label>
                <Textarea
                  rows={8}
                  value={text}
                  onChange={handleTextChange}
                  placeholder="Enter your document text here..."
                  className="resize-none bg-black/50 border-white/10 text-white placeholder:text-gray-600 focus:border-white/30 transition-all"
                />
              </motion.div>

              {/* Language Selector with style */}
              <motion.div
  whileHover={{ scale: 1.01 }}
  transition={{ type: "spring", stiffness: 300, damping: 20 }}
  className="space-y-3"
>
  {/* Label */}
  <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
    <Languages className="w-4 h-4 text-primary/80" />
    Language Preference
  </label>

  {/* Select Wrapper */}
  <div className="relative">
    <Select
      value={language}
      onChange={(e) => setLanguage(e.target.value as Language)}
      className="
        appearance-none
        w-full h-14
        rounded-xl
        bg-black/50 backdrop-blur-sm
        border border-white/10
        px-4 pr-12
        text-white text-base
        transition-all duration-300
        hover:border-primary/50
        focus:outline-none focus:border-primary/70
        focus:ring-2 focus:ring-primary/40
      "
    >
      <option value="english">English 🇺🇸</option>
      <option value="hindi">Hindi 🇮🇳</option>
      <option value="hinglish">Hinglish 😄</option>
    </Select>

    {/* Custom Dropdown Icon */}
    <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/50">
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
</motion.div>


              {/* Error Alert */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Alert variant="destructive" className="bg-red-950/50 border-red-900/50">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-300">{error}</AlertDescription>
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Extract Button - Premium Design */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={handleUpload}
                  disabled={loading || (!file && !text)}
                  className="w-full h-14 bg-gradient-to-r from-white/10 to-white/5 hover:from-white/20 hover:to-white/10 border border-white/20 hover:border-white/40 font-bold text-lg uppercase tracking-wider transition-all duration-300 relative overflow-hidden group !text-white"
                  size="lg"
                >
                  <span className="relative z-20 flex items-center justify-center gap-3 text-white">
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-white" />
                        <span className="text-black">Processing...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 text-white" />
                        <span className="text-black">Extract & Analyze</span>
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 z-0" />
                </Button>
              </motion.div>

              {/* Extracted Text Preview */}
              <AnimatePresence>
                {extractedText && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-5 bg-black/30 rounded-lg border border-white/10 backdrop-blur-sm"
                  >
                    <h3 className="text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">Extracted Content</h3>
                    <p className="text-sm text-gray-400 max-h-40 overflow-auto leading-relaxed">
                      {extractedText.substring(0, 500)}
                      {extractedText.length > 500 && '...'}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Explanation Card */}
        <AnimatePresence>
          {extractedText && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <Card className="glass-strong neon-border hover-lift overflow-hidden relative group">
                <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                
                <div className="absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 border-white/20" />
                <div className="absolute top-0 right-0 w-20 h-20 border-t-2 border-r-2 border-white/20" />
                <div className="absolute bottom-0 left-0 w-20 h-20 border-b-2 border-l-2 border-white/20" />
                <div className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-white/20" />

                <CardHeader className="relative z-10">
                  <CardTitle className="flex text-black items-center gap-3 text-3xl font-bold text-white mb-2">
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                      <Wand2 className="w-6 h-6" />
                    </div>
                    Generate Explanation
                  </CardTitle>
                  <CardDescription className="text-gray-400 text-base">
                    Transform your document into a clear, understandable explanation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 relative z-10">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={handleGenerateExplanation}
                      disabled={loading}
                      className="w-full h-14 bg-gradient-to-r from-white/10 to-white/5 hover:from-white/20 hover:to-white/10 border border-white/20 hover:border-white/40 font-bold text-lg uppercase tracking-wider transition-all duration-300 relative overflow-hidden group !text-white"
                      size="lg"
                    >
                      <span className="relative z-20 flex items-center justify-center gap-3 text-white">
                        {loading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin text-white" />
                            <span className="text-black">Generating...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5 text-white" />
                            <span className="text-black">Create Explanation</span>
                          </>
                        )}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 z-0" />
                    </Button>
                  </motion.div>

                  {/* Explanation Display - Premium */}
                  <AnimatePresence>
                    {explanation && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.4 }}
                        className="p-8 bg-gradient-to-br from-black/40 to-black/20 rounded-lg border border-white/10 backdrop-blur-sm relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                        <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                          <div className="w-1 h-6 bg-white" />
                          Explanation
                        </h3>
                        <div className="space-y-4 text-gray-300 leading-relaxed max-h-96 overflow-y-auto custom-scrollbar">
                          {explanation.split('\n').map((line, i) => {
                            const trimmed = line.trim();
                            
                            if (trimmed.startsWith('## ')) {
                              return (
                                <h2 key={i} className="text-2xl font-bold mt-8 mb-4 text-white first:mt-0 border-l-2 border-white/30 pl-4">
                                  {trimmed.replace(/^##\s+/, '')}
                                </h2>
                              );
                            }
                            if (trimmed.startsWith('### ')) {
                              return (
                                <h3 key={i} className="text-xl font-semibold mt-6 mb-3 text-gray-100 border-l-2 border-white/20 pl-4">
                                  {trimmed.replace(/^###\s+/, '')}
                                </h3>
                              );
                            }
                            
                            if (trimmed === '---' || trimmed === '___') {
                              return <hr key={i} className="my-6 border-white/10" />;
                            }
                            
                            if (trimmed.startsWith('- ')) {
                              const content = trimmed.replace(/^-\s+/, '');
                              const parts = content.split(/(\*\*[^*]+\*\*)/g);
                              return (
                                <div key={i} className="flex items-start ml-6 mb-3">
                                  <span className="text-white mr-3 mt-1.5">▸</span>
                                  <span className="text-gray-300">
                                    {parts.map((part, j) => 
                                      part.startsWith('**') && part.endsWith('**') ? (
                                        <strong key={j} className="font-semibold text-white">
                                          {part.replace(/\*\*/g, '')}
                                        </strong>
                                      ) : (
                                        part
                                      )
                                    )}
                                  </span>
                                </div>
                              );
                            }
                            
                            if (trimmed.match(/^\d+\.\s+/)) {
                              const content = trimmed.replace(/^\d+\.\s+/, '');
                              const num = trimmed.match(/^(\d+)\./)?.[1];
                              return (
                                <div key={i} className="flex items-start ml-6 mb-3">
                                  <span className="text-white mr-3 font-bold">{num}.</span>
                                  <span className="text-gray-300">{content}</span>
                                </div>
                              );
                            }
                            
                            if (trimmed && trimmed.includes('**')) {
                              const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
                              return (
                                <p key={i} className="mb-3 text-gray-300">
                                  {parts.map((part, j) => 
                                    part.startsWith('**') && part.endsWith('**') ? (
                                      <strong key={j} className="font-semibold text-white">
                                        {part.replace(/\*\*/g, '')}
                                      </strong>
                                    ) : (
                                      part
                                    )
                                  )}
                                </p>
                              );
                            }
                            
                            if (trimmed) {
                              return <p key={i} className="mb-3 text-gray-300">{trimmed}</p>;
                            }
                            
                            return null;
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Audio Generation Button */}
                  <AnimatePresence>
                    {explanation && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          onClick={handleGenerateAudio}
                          disabled={generatingAudio}
                          className="w-full h-14 bg-gradient-to-r from-white/10 to-white/5 hover:from-white/20 hover:to-white/10 border border-white/20 hover:border-white/40 font-bold text-lg uppercase tracking-wider transition-all duration-300 relative overflow-hidden group !text-white"
                          size="lg"
                        >
                          <span className="relative z-20 flex items-center justify-center gap-3 text-white">
                            {generatingAudio ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin text-white" />
                                <span className="text-black">Generating Audio...</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-5 h-5 text-black" />
                                <span className="text-black">Generate Audio</span>
                              </>
                            )}
                          </span>
                          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 z-0" />
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audio Player Card */}
        <AnimatePresence>
          {audioUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -50 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="glass-strong neon-border hover-lift overflow-hidden relative group">
                <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                
                <div className="absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 border-white/20" />
                <div className="absolute top-0 right-0 w-20 h-20 border-t-2 border-r-2 border-white/20" />
                <div className="absolute bottom-0 left-0 w-20 h-20 border-b-2 border-l-2 border-white/20" />
                <div className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-white/20" />

                <CardHeader className="relative z-10">
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold text-white mb-2">
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                      <Volume2 className="w-6 h-6" />
                    </div>
                    Audio Explanation
                  </CardTitle>
                  <CardDescription className="text-gray-400 text-base">
                    Listen to your document explanation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 relative z-10">
                  <Alert className="bg-green-950/30 border-green-900/50">
                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                    <AlertDescription className="text-green-300 font-semibold">
                      Audio generated successfully!
                    </AlertDescription>
                  </Alert>

                  <div className="p-6 bg-black/40 rounded-lg border border-white/10 backdrop-blur-sm">
                    <audio
                      controls
                      className="w-full"
                      src={audioUrl}
                    >
                      Your browser does not support the audio tag.
                    </audio>
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={handleDownloadAudio}
                      className="w-full h-14 bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 border border-green-500/30 hover:border-green-500/50 font-bold text-lg uppercase tracking-wider transition-all duration-300 relative overflow-hidden group !text-white"
                      size="lg"
                    >
                      <span className="relative z-20 flex items-center justify-center gap-3 text-white">
                        <Download className="w-5 h-5 text-white" />
                        <span className="text-black">Download Audio</span>
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/10 to-green-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 z-0" />
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generating Audio Indicator */}
        <AnimatePresence>
          {generatingAudio && !audioUrl && (
            <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="glass-strong neon-border">
              <CardContent className="py-16 text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 mx-auto mb-6"
                >
                  <Loader2 className="w-16 h-16 text-white" />
                </motion.div>
                <p className="text-gray-400 text-lg uppercase tracking-wider">Generating Audio Explanation...</p>
              </CardContent>
            </Card>
          </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
