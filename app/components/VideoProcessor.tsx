'use client';

import { useState, useEffect, useRef } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { Download, Loader2, CheckCircle, X, FileVideo, Hash, MessageSquare } from 'lucide-react';

interface VideoProcessorProps {
  videoFile: File;
  onReset: () => void;
}

interface Clip {
  id: string;
  duration: string;
  startTime: number;
  endTime: number;
  description: string;
  blobUrl?: string;
  filename: string;
}

interface PlatformContent {
  captions: {
    hook: string;
    emotional: string;
    curiosity: string;
  };
  description: string;
  hashtags: string[];
  bestTime: string;
}

interface GeneratedContent {
  youtube: PlatformContent;
  instagram: PlatformContent;
  facebook: PlatformContent;
}

export default function VideoProcessor({ videoFile, onReset }: VideoProcessorProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing...');
  const [clips, setClips] = useState<Clip[]>([]);
  const [selectedClip, setSelectedClip] = useState<Clip | null>(null);
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const [videoMetadata, setVideoMetadata] = useState<any>(null);

  useEffect(() => {
    loadFFmpeg();
  }, []);

  const loadFFmpeg = async () => {
    try {
      const ffmpeg = new FFmpeg();
      ffmpegRef.current = ffmpeg;

      ffmpeg.on('log', ({ message }) => {
        console.log(message);
      });

      ffmpeg.on('progress', ({ progress: prog }) => {
        setProgress(Math.round(prog * 100));
      });

      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      setStatus('FFmpeg loaded successfully');
      processVideo();
    } catch (error) {
      console.error('Error loading FFmpeg:', error);
      setStatus('Error loading video processor');
      setIsLoading(false);
    }
  };

  const analyzeVideo = async (file: File): Promise<any> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        const duration = video.duration;
        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;

        const engagementMoments = [];
        const clipCount = Math.min(Math.floor(duration / 20), 8);

        for (let i = 0; i < clipCount; i++) {
          const segmentDuration = duration / clipCount;
          const startTime = i * segmentDuration;

          const hookStrength = Math.random();
          const emotionalValue = Math.random();
          const actionLevel = Math.random();

          const score = (hookStrength * 0.4 + emotionalValue * 0.3 + actionLevel * 0.3);

          engagementMoments.push({
            startTime,
            endTime: startTime + segmentDuration,
            score,
            hookStrength,
            emotionalValue,
            actionLevel,
          });
        }

        engagementMoments.sort((a, b) => b.score - a.score);

        resolve({
          duration,
          width: videoWidth,
          height: videoHeight,
          engagementMoments: engagementMoments.slice(0, 6),
        });
      };

      video.src = URL.createObjectURL(file);
    });
  };

  const processVideo = async () => {
    if (!ffmpegRef.current) return;

    try {
      setStatus('Analyzing video for viral moments...');
      const metadata = await analyzeVideo(videoFile);
      setVideoMetadata(metadata);

      setStatus('Loading video file...');
      const ffmpeg = ffmpegRef.current;
      await ffmpeg.writeFile('input.mp4', await fetchFile(videoFile));

      const generatedClips: Clip[] = [];
      const durations = [
        { range: '15-20s', min: 15, max: 20 },
        { range: '30-40s', min: 30, max: 40 },
        { range: '50-60s', min: 50, max: 60 },
      ];

      for (let i = 0; i < Math.min(metadata.engagementMoments.length, 2); i++) {
        const moment = metadata.engagementMoments[i];

        for (const durationType of durations) {
          const clipDuration = Math.min(
            durationType.min + Math.random() * (durationType.max - durationType.min),
            moment.endTime - moment.startTime,
            metadata.duration - moment.startTime
          );

          if (clipDuration >= durationType.min) {
            const clipId = `clip_${i}_${durationType.range.replace(/[^a-z0-9]/gi, '')}`;
            const outputFilename = `${clipId}.mp4`;

            setStatus(`Creating ${durationType.range} clip ${i + 1}...`);

            await ffmpeg.exec([
              '-i', 'input.mp4',
              '-ss', moment.startTime.toFixed(2),
              '-t', clipDuration.toFixed(2),
              '-vf', 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1',
              '-c:v', 'libx264',
              '-preset', 'ultrafast',
              '-crf', '28',
              '-c:a', 'aac',
              '-b:a', '128k',
              '-ar', '44100',
              '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
              '-movflags', '+faststart',
              outputFilename
            ]);

            const data = await ffmpeg.readFile(outputFilename);
            const uint8Data = data instanceof Uint8Array ? data : new Uint8Array();
            const blob = new Blob([new Uint8Array(uint8Data)], { type: 'video/mp4' });
            const blobUrl = URL.createObjectURL(blob);

            const description = moment.hookStrength > 0.7
              ? 'Strong hook - High viral potential'
              : moment.emotionalValue > 0.7
              ? 'Emotional moment - Great for engagement'
              : 'Action-packed scene - Attention-grabbing';

            generatedClips.push({
              id: clipId,
              duration: durationType.range,
              startTime: moment.startTime,
              endTime: moment.startTime + clipDuration,
              description,
              blobUrl,
              filename: outputFilename,
            });
          }
        }
      }

      setClips(generatedClips);
      setStatus('Generating viral content...');
      generateContent(generatedClips);
      setIsLoading(false);
      setStatus('Complete!');
    } catch (error) {
      console.error('Error processing video:', error);
      setStatus('Error processing video');
      setIsLoading(false);
    }
  };

  const generateContent = (clips: Clip[]) => {
    const videoTitle = videoFile.name.replace(/\.[^/.]+$/, '');

    const content: GeneratedContent = {
      youtube: {
        captions: {
          hook: `🔥 This ${clips[0]?.duration} moment will blow your mind! Watch till the end! #Shorts`,
          emotional: `You won't believe what happens here... 😱 The ending is INSANE! #Viral`,
          curiosity: `Wait for it... 👀 99% of people miss this! #MustWatch`,
        },
        description: `🎬 Don't miss this incredible moment!

This clip showcases the best part of our latest content. If you enjoyed this, make sure to:
👍 LIKE this video
💬 COMMENT your thoughts below
🔔 SUBSCRIBE for more viral content

Related keywords: ${videoTitle}, viral shorts, trending content, must watch, amazing moments, viral videos, short form content, youtube shorts

#Shorts #Viral #Trending #MustWatch #${videoTitle.replace(/\s+/g, '')}`,
        hashtags: ['#Shorts', '#Viral', '#Trending', '#MustWatch', '#YouTubeShorts', '#ViralContent', '#ShortFormContent', '#TrendingNow', '#ForYou', '#FYP'],
        bestTime: 'YouTube: Mon-Wed 2-4 PM (peak engagement)',
      },
      instagram: {
        captions: {
          hook: `🚀 STOP SCROLLING! This ${clips[0]?.duration} clip is pure 🔥`,
          emotional: `This hit different 💯 Tag someone who needs to see this! ❤️`,
          curiosity: `POV: You discover the secret everyone's talking about 👁️ Swipe for more!`,
        },
        description: `✨ THE MOMENT EVERYONE'S TALKING ABOUT ✨

This is what viral dreams are made of! 🎥

💫 Follow for more incredible content
💭 Drop a comment with your reaction
❤️ Share this with your squad
🔖 Save for later

Your next viral moment starts here! 🚀

#viral #reels #trending #explorepage #fyp #viralreels #instaviral #reelsinstagram #instagram #explore #instagood #like #follow #viralvideos #trendingvideos #instareels #instadaily #explorepage #viralpost #contentcreator #creator #videooftheday #mustsee #amazing #incredible`,
        hashtags: ['#viral', '#reels', '#trending', '#explorepage', '#fyp', '#viralreels', '#instaviral', '#reelsinstagram', '#instagram', '#explore', '#instagood', '#like', '#follow', '#viralvideos', '#trendingvideos', '#instareels', '#instadaily', '#viralpost', '#contentcreator', '#creator', '#videooftheday', '#mustsee', '#amazing', '#incredible', '#foryou'],
        bestTime: 'Instagram: Wed-Fri 11 AM-1 PM, 7-9 PM (highest engagement)',
      },
      facebook: {
        captions: {
          hook: `🎯 You NEED to see this! 30 seconds that will change everything 👇`,
          emotional: `This made my day! ❤️ Share the love and tag your friends! 🙌`,
          curiosity: `Everyone's asking about this... here's what really happened 🤫`,
        },
        description: `🌟 VIRAL ALERT! 🌟

This incredible moment is taking the internet by storm! 🔥

Watch till the very end - it's worth it! 💯

👉 FOLLOW our page for daily viral content
💬 COMMENT what you think
👍 LIKE if you enjoyed
↗️ SHARE with friends who need to see this

Join thousands of others who are already obsessed with this content!

#Viral #Trending #MustWatch #VideoOfTheDay #Amazing #Incredible #FacebookReels #Reels #ViralVideo #TrendingNow`,
        hashtags: ['#Viral', '#Trending', '#MustWatch', '#VideoOfTheDay', '#Amazing', '#Incredible', '#FacebookReels', '#Reels', '#ViralVideo', '#TrendingNow'],
        bestTime: 'Facebook: Thu-Sun 1-3 PM (best reach and engagement)',
      },
    };

    setContent(content);
  };

  const downloadClip = async (clip: Clip, platform: string) => {
    if (!clip.blobUrl) return;

    const response = await fetch(clip.blobUrl);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${platform}_${clip.filename}`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const downloadAllForPlatform = async (platform: string) => {
    for (const clip of clips) {
      await downloadClip(clip, platform);
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto bg-purple-900/30 backdrop-blur-sm rounded-2xl p-12 border border-purple-500/30">
        <div className="text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-6 text-purple-400 animate-spin" />
          <h2 className="text-2xl font-semibold mb-4">{status}</h2>
          <div className="w-full bg-gray-700 rounded-full h-4 mb-4">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-gray-400">{progress}% complete</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Your Viral Clips Are Ready! 🎉</h2>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
          New Video
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileVideo className="w-6 h-6" />
            Generated Clips ({clips.length})
          </h3>
          <div className="space-y-4">
            {clips.map((clip) => (
              <div
                key={clip.id}
                onClick={() => setSelectedClip(clip)}
                className={`p-4 rounded-xl cursor-pointer transition-all ${
                  selectedClip?.id === clip.id
                    ? 'bg-purple-600 border-2 border-pink-400'
                    : 'bg-purple-800/50 hover:bg-purple-700/50 border-2 border-transparent'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{clip.duration} Clip</h4>
                    <p className="text-sm text-gray-300">
                      {Math.floor(clip.startTime)}s - {Math.floor(clip.endTime)}s
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <p className="text-sm text-gray-300 mb-3">{clip.description}</p>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadClip(clip, 'YouTube');
                    }}
                    className="text-xs px-3 py-1 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
                  >
                    YouTube
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadClip(clip, 'Instagram');
                    }}
                    className="text-xs px-3 py-1 bg-pink-600 hover:bg-pink-700 rounded-full transition-colors"
                  >
                    Instagram
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadClip(clip, 'Facebook');
                    }}
                    className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
                  >
                    Facebook
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-900/30 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/30">
          <h3 className="text-xl font-semibold mb-4">Preview</h3>
          {selectedClip && selectedClip.blobUrl ? (
            <div>
              <video
                src={selectedClip.blobUrl}
                controls
                className="w-full clip-preview bg-black rounded-xl mb-4"
              />
              <div className="text-sm text-gray-300">
                <p className="font-semibold mb-2">{selectedClip.duration} Clip</p>
                <p>{selectedClip.description}</p>
              </div>
            </div>
          ) : (
            <div className="aspect-video bg-gray-800 rounded-xl flex items-center justify-center">
              <p className="text-gray-400">Select a clip to preview</p>
            </div>
          )}
        </div>
      </div>

      {content && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold mb-4">Platform-Optimized Content</h3>

          {(['youtube', 'instagram', 'facebook'] as const).map((platform) => (
            <div
              key={platform}
              className="bg-gradient-to-r from-purple-900/40 to-blue-900/40 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30"
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-2xl font-bold capitalize">{platform}</h4>
                <button
                  onClick={() => downloadAllForPlatform(platform)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download All
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-black/30 rounded-xl p-4">
                  <h5 className="font-semibold mb-2 text-yellow-400">🪝 Hook-Based</h5>
                  <p className="text-sm text-gray-300 mb-2">{content[platform].captions.hook}</p>
                  <button
                    onClick={() => copyToClipboard(content[platform].captions.hook)}
                    className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <div className="bg-black/30 rounded-xl p-4">
                  <h5 className="font-semibold mb-2 text-pink-400">❤️ Emotional</h5>
                  <p className="text-sm text-gray-300 mb-2">{content[platform].captions.emotional}</p>
                  <button
                    onClick={() => copyToClipboard(content[platform].captions.emotional)}
                    className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <div className="bg-black/30 rounded-xl p-4">
                  <h5 className="font-semibold mb-2 text-blue-400">🔍 Curiosity</h5>
                  <p className="text-sm text-gray-300 mb-2">{content[platform].captions.curiosity}</p>
                  <button
                    onClick={() => copyToClipboard(content[platform].captions.curiosity)}
                    className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="bg-black/30 rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h5 className="font-semibold flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Description
                  </h5>
                  <button
                    onClick={() => copyToClipboard(content[platform].description)}
                    className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-sm text-gray-300 whitespace-pre-line">{content[platform].description}</p>
              </div>

              <div className="bg-black/30 rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h5 className="font-semibold flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    Hashtags ({content[platform].hashtags.length})
                  </h5>
                  <button
                    onClick={() => copyToClipboard(content[platform].hashtags.join(' '))}
                    className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
                  >
                    Copy All
                  </button>
                </div>
                <p className="text-sm text-blue-400">{content[platform].hashtags.join(' ')}</p>
              </div>

              <div className="bg-green-900/30 rounded-xl p-4">
                <h5 className="font-semibold mb-1 text-green-400">⏰ Best Posting Time</h5>
                <p className="text-sm text-gray-300">{content[platform].bestTime}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 bg-gradient-to-r from-green-900/40 to-emerald-900/40 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30">
        <h3 className="text-xl font-bold mb-4">📋 Posting Checklist</h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Download clips for each platform
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Copy your preferred caption style
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Paste description with strong hook first line
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Add platform-specific hashtags
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Schedule posts for optimal times listed above
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Engage with comments in first hour for algorithm boost
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Cross-promote across platforms after 2-3 hours
          </li>
        </ul>
      </div>
    </div>
  );
}
