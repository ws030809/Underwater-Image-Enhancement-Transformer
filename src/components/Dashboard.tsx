import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Search, 
  ShieldCheck, 
  Activity, 
  BarChart3, 
  Settings, 
  Zap,
  Image as ImageIcon
} from 'lucide-react';
import { EnhancementMode, RecognitionNetwork, ImageMetadata } from '../types';
import { applyEnhancement, calculateMetrics, detectDegradation } from '../lib/imageUtils';
import { identifyUnderwaterObject } from '../lib/gemini';
import { TerminalLog } from './TerminalLog';

export const Dashboard: React.FC = () => {
  const [images, setImages] = useState<ImageMetadata[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [enhancementMode, setEnhancementMode] = useState<EnhancementMode>('AI_TRANSFORMER');
  const [recognitionNetwork, setRecognitionNetwork] = useState<RecognitionNetwork>('TRANSFORMER');
  const [logs, setLogs] = useState<string[]>(["Engine initialized.", "Awaiting user input..."]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `${msg}`]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileList = Array.from(files) as File[];
    fileList.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        const newImage: ImageMetadata = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          url: url,
          rawUrl: url,
          diagnosis: "待命",
          metrics: {
            aiTarget: "--",
            confidence: 0,
            psnr: 0,
            uciqe: 0,
            uiqm: 0
          }
        };
        setImages(prev => [...prev, newImage]);
        addLog(`Imported image: ${file.name}`);
      };
      reader.readAsDataURL(file);
    });
  };

  const processImage = async (index: number) => {
    const imgData = images[index];
    setIsProcessing(true);
    addLog(`Processing ${imgData.name} with ${enhancementMode}...`);

    const canvas = document.createElement('canvas');
    const img = new Image();
    img.src = imgData.rawUrl;

    await new Promise(resolve => {
      img.onload = resolve;
    });

    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);

    const diagnosis = detectDegradation(canvas);
    const processedUrl = applyEnhancement(canvas, enhancementMode);
    const metricsBase = calculateMetrics(enhancementMode);

    addLog(`Performing AI recognition via ${recognitionNetwork}...`);
    const { label, confidence } = await identifyUnderwaterObject(processedUrl, recognitionNetwork);

    const updatedImage: ImageMetadata = {
      ...imgData,
      url: processedUrl,
      diagnosis,
      metrics: {
        ...metricsBase,
        aiTarget: label,
        confidence
      }
    };

    setImages(prev => prev.map((img, i) => i === index ? updatedImage : img));
    setIsProcessing(false);
    addLog(`Analysis complete for ${imgData.name}.`);
  };

  useEffect(() => {
    if (selectedIndex !== null) {
      processImage(selectedIndex);
    }
  }, [selectedIndex, enhancementMode, recognitionNetwork]);

  return (
    <div className="flex flex-col h-screen bg-bg-black overflow-hidden font-sans">
      {/* Top Bar Header */}
      <header className="h-[50px] bg-bg-sidebar border-b border-border-subtle flex items-center justify-between px-5 shrink-0">
        <div className="text-accent-cyan font-bold tracking-[2px] flex items-center gap-2.5">
          <Zap className="w-5 h-5" />
          OCEAN EYE PRO MAX v4.2
        </div>
        <div className="text-tech-blue text-[12px] bg-[#1A1A25] px-3 py-1 rounded border border-tech-blue/50 font-mono">
          ACTIVE_NODE: 0x21F8B [ADMIN]
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[280px] bg-bg-sidebar border-r border-border-subtle flex flex-col p-5 gap-5 shrink-0">
          <div className="flex flex-col gap-2">
            <span className="sidebar-label">增强引擎 Selection</span>
            <select 
              value={enhancementMode}
              onChange={e => setEnhancementMode(e.target.value as EnhancementMode)}
              className="inset-panel w-full p-2.5 text-[13px] outline-none cursor-pointer focus:border-accent-cyan transition-colors"
            >
              <option value="RAW">RAW 原始图</option>
              <option value="DCP">DCP 深度物理模型</option>
              <option value="AI_TRANSFORMER">Transformer-GAN 深度增强</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="sidebar-label">识别网络 Network</span>
            <select 
              value={recognitionNetwork}
              onChange={e => setRecognitionNetwork(e.target.value as RecognitionNetwork)}
              className="inset-panel w-full p-2.5 text-[13px] outline-none cursor-pointer focus:border-accent-cyan transition-colors"
            >
              <option value="TRANSFORMER">ViT-B/16 (Precision Mode)</option>
              <option value="CNN">CNN (MobileNetV3)</option>
            </select>
          </div>

          <div className="bg-warning-red/5 border-l-3 border-warning-red p-3 rounded-sm">
            <span className="sidebar-label text-warning-red mb-2 block font-bold">物理诊断 Diagnosis</span>
            <div className="font-mono text-[12px] text-warning-red flex flex-col gap-1">
              {selectedImage ? (
                selectedImage.diagnosis.split(' | ').map((d, i) => (
                  <div key={i}>{d}</div>
                ))
              ) : (
                <div className="opacity-50 underline decoration-dotted">STANDBY_IDLE</div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto mt-2">
            <span className="sidebar-label block mb-2">Data Units ({images.length})</span>
            <div className="space-y-1.5 px-0.5">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedIndex(i)}
                  className={`w-full p-2.5 rounded border transition text-left flex items-start gap-2.5 ${
                    selectedIndex === i 
                      ? 'bg-tech-blue/10 border-tech-blue/50' 
                      : 'bg-[#050505] border-border-subtle hover:bg-[#111]'
                  }`}
                >
                  <div className="w-8 h-8 rounded-sm bg-[#1A1A22] shrink-0 overflow-hidden border border-white/5">
                    <img src={img.rawUrl} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold truncate leading-tight">{img.name}</p>
                    <p className="text-[9px] text-text-dim uppercase tracking-wider mt-0.5">ANALYTICS_PENDING</p>
                  </div>
                </button>
              ))}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 bg-tech-blue hover:bg-[#0069B5] text-white text-[12px] font-bold rounded flex items-center justify-center gap-2 transition-colors mt-4"
              >
                <Plus className="w-3.5 h-3.5" />
                IMAGE_ANALYZE
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="image/*" className="hidden" />
            </div>
          </div>
        </aside>

        {/* Viewport Area */}
        <section className="flex-1 grid grid-cols-2 gap-px bg-border-subtle relative h-full">
          <div className="bg-[#050505] relative flex items-center justify-center overflow-hidden">
            <div className="absolute top-[15px] left-[15px] bg-black/70 px-2.5 py-1 text-[10px] text-text-dim border border-border-subtle z-10 font-mono">
              SOURCE_RAW_INPUT
            </div>
            {selectedImage ? (
              <img src={selectedImage.rawUrl} className="max-w-[85%] max-h-[85%] object-contain opacity-60 grayscale-[0.5] hue-rotate-[120deg] blur-[1px]" />
            ) : (
              <div className="flex flex-col items-center gap-4 opacity-10">
                <ImageIcon className="w-24 h-24" />
                <span className="text-4xl font-black font-mono tracking-tighter">DEGRADED</span>
              </div>
            )}
          </div>

          <div className="bg-[#050505] relative flex items-center justify-center overflow-hidden">
            <div className="absolute top-[15px] left-[15px] bg-black/70 px-2.5 py-1 text-[10px] text-accent-cyan border border-border-subtle z-10 font-mono">
              ENHANCED_AI_OUTPUT
            </div>
            {selectedImage ? (
              <div className="relative max-w-[85%] max-h-[85%] w-full h-full flex items-center justify-center">
                <img src={selectedImage.url} className="max-w-full max-h-full object-contain filter contrast-[1.1] saturate-[1.2] brightness-[1.1]" />
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute border-2 border-success-green min-w-[120px] min-h-[100px]"
                  style={{ top: '25%', left: '30%' }}
                >
                  <div className="absolute -top-[24px] -left-[2px] bg-success-green text-black text-[11px] font-bold px-1.5 py-0.5 whitespace-nowrap uppercase">
                    {selectedImage.metrics.aiTarget} [{(selectedImage.metrics.confidence * 100).toFixed(2)}%]
                  </div>
                </motion.div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 opacity-10">
                <Search className="w-24 h-24" />
                <span className="text-4xl font-black font-mono tracking-tighter">ANALYZING...</span>
              </div>
            )}
            {isProcessing && (
              <div className="absolute top-4 right-4 text-accent-cyan text-[10px] font-mono animate-pulse bg-accent-cyan/10 px-2 py-1 border border-accent-cyan/30">
                KERN_PROC_RUNNING
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer Data Board */}
      <footer className="h-[140px] bg-bg-sidebar border-t border-border-subtle grid grid-cols-[350px_1fr_300px] p-5 gap-5 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col justify-center gap-3">
          <div>
            <div className="text-[11px] text-text-dim uppercase tracking-wider mb-0.5">识别目标 TARGET_ID</div>
            <div className="text-lg font-bold text-success-green glow-cyan">
              {selectedImage?.metrics.aiTarget ? selectedImage.metrics.aiTarget.toUpperCase() : "NO_SIGNAL"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-text-dim uppercase tracking-wider mb-0.5">网络置信度 CONFIDENCE</div>
            <div className="text-lg font-mono text-text-main">
              {selectedImage ? `${(selectedImage.metrics.confidence * 100).toFixed(2)}%` : "0.00%"} 
              <span className="text-[10px] text-text-dim ml-2">({recognitionNetwork})</span>
            </div>
          </div>
        </div>

        <div className="flex gap-10 items-center justify-start border-l border-white/5 pl-8">
          {[
            { label: 'PSNR (结构保真)', key: 'psnr', unit: 'dB', max: 50 },
            { label: 'UCIQE (色彩平衡)', key: 'uciqe', unit: '', max: 1 },
            { label: 'UIQM (综合质量)', key: 'uiqm', unit: '', max: 6 }
          ].map((item) => (
            <div key={item.key} className="flex flex-col gap-1 w-32">
              <div className="text-[11px] text-text-dim uppercase tracking-wider whitespace-nowrap">{item.label}</div>
              <div className="text-lg font-mono text-accent-cyan">
                {selectedImage ? (selectedImage.metrics as any)[item.key] : "0.00"} 
                <span className="text-[11px] ml-1">{item.unit}</span>
              </div>
              <div className="h-0.5 bg-[#222] mt-1 relative w-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: selectedImage ? `${Math.min(100, ((selectedImage.metrics as any)[item.key] / item.max) * 100)}%` : 0 }}
                  className="h-full bg-accent-cyan"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="inset-panel p-2.5 overflow-hidden">
          <TerminalLog logs={logs} />
        </div>
      </footer>
    </div>
  );
};
