'use client';

import { useState, useRef } from 'react';
import { Upload, Video, Sparkles, Download, Clock, TrendingUp } from 'lucide-react';
import VideoProcessor from './components/VideoProcessor';

export default function Home() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
    } else {
      alert('Please select a valid video file');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-yellow-400" />
            <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
              Agentic Video Automation
            </h1>
          </div>
          <p className="text-xl text-gray-300">
            Transform long-form videos into viral short-form clips for YouTube Shorts, Instagram Reels & Facebook Reels
          </p>
        </header>

        {!videoFile ? (
          <div className="max-w-3xl mx-auto">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-4 border-dashed border-purple-500 rounded-2xl p-16 text-center cursor-pointer hover:border-pink-500 transition-all hover:bg-purple-900/20"
            >
              <Upload className="w-20 h-20 mx-auto mb-6 text-purple-400" />
              <h2 className="text-2xl font-semibold mb-4">Upload Your Video</h2>
              <p className="text-gray-400 mb-6">
                Drag and drop your video file here, or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Supported formats: MP4, MOV, AVI, WebM
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30">
                <Video className="w-12 h-12 text-purple-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Smart Clip Detection</h3>
                <p className="text-gray-400 text-sm">
                  AI analyzes your video to find high-engagement moments, hooks, and viral-worthy content
                </p>
              </div>
              <div className="bg-blue-900/30 backdrop-blur-sm rounded-xl p-6 border border-blue-500/30">
                <Clock className="w-12 h-12 text-blue-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Multiple Durations</h3>
                <p className="text-gray-400 text-sm">
                  Creates 15-20s, 30-40s, and 50-60s clips optimized for each platform
                </p>
              </div>
              <div className="bg-pink-900/30 backdrop-blur-sm rounded-xl p-6 border border-pink-500/30">
                <TrendingUp className="w-12 h-12 text-pink-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Viral Optimization</h3>
                <p className="text-gray-400 text-sm">
                  Auto-generated captions, hashtags, and descriptions tailored for maximum reach
                </p>
              </div>
            </div>
          </div>
        ) : (
          <VideoProcessor
            videoFile={videoFile}
            onReset={() => setVideoFile(null)}
          />
        )}
      </div>
    </main>
  );
}
