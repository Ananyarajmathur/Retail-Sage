'use client';

export function Background() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Deep dark base */}
      <div className="absolute inset-0 bg-[#0F0F1A]" />
      
      {/* Animated gradient aurora blobs */}
      <div 
        className="aurora-blob aurora-blob-1 animate-float" 
        style={{ 
          top: '-15%', 
          left: '-10%', 
          width: '700px', 
          height: '700px',
          animationDelay: '0s'
        }} 
      />
      <div 
        className="aurora-blob aurora-blob-2 animate-float" 
        style={{ 
          bottom: '-15%', 
          right: '-10%', 
          width: '800px', 
          height: '800px',
          animationDelay: '2s'
        }} 
      />
      <div 
        className="aurora-blob aurora-blob-3 animate-float" 
        style={{ 
          top: '40%', 
          left: '60%', 
          width: '500px', 
          height: '500px',
          animationDelay: '4s'
        }} 
      />

      {/* Subtle grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(124,58,237,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:40px_40px] opacity-50" />
      
      {/* Noise texture for depth */}
      <div className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")'
        }}
      />
    </div>
  );
}
