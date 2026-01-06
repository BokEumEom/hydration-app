import React from 'react';

interface WaterBottleProps {
  fillPercentage: number; // 0 to 100
  label: string; // Target label like "1.2L" or "2.5L"
  isActive: boolean;
  color: string;
  capacity: number; // 보틀의 실제 용량 (ml)
}

export const WaterBottle: React.FC<WaterBottleProps> = ({ fillPercentage, label, isActive, color, capacity }) => {
  const clampedFill = Math.min(100, Math.max(0, fillPercentage));
  
  // The viewBox is 100x200.
  const bodyTop = 15;
  const bodyBottom = 195;
  const bodyHeight = bodyBottom - bodyTop;
  
  // Calculate liquid position
  const liquidHeight = (clampedFill / 100) * bodyHeight;
  const liquidY = bodyBottom - liquidHeight;

  // Bottle Path Data (Matches the silhouette from the image)
  const bottlePath = "M30,15 L70,15 Q75,15 75,20 L75,45 Q75,55 85,65 L85,180 Q85,195 70,195 L30,195 Q15,195 15,180 L15,65 Q25,55 25,45 L25,20 Q25,15 30,15 Z";

  return (
    <div className={`relative flex flex-col items-center transition-all duration-700 ${isActive ? 'scale-105' : 'scale-100 opacity-70'}`}>
      <div className="relative w-32 h-64 md:w-36 md:h-72 drop-shadow-[0_15px_35px_rgba(0,0,0,0.05)]">
        <svg viewBox="0 0 100 200" className="w-full h-full overflow-visible">
          <defs>
            {/* Mask for the entire internal volume */}
            <clipPath id={`bottle-inner-mask-${label}`}>
               <path d={bottlePath} />
            </clipPath>
          </defs>

          {/* 1. Bottle Glass Background */}
          <path 
            d={bottlePath} 
            className="fill-white/70 stroke-white stroke-[3px]"
          />

          {/* 2. Liquid Section */}
          <g clipPath={`url(#bottle-inner-mask-${label})`}>
             {/* Main Liquid Body */}
             <rect 
                x="0" 
                y={liquidY} 
                width="100" 
                height="200" 
                className="transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1)"
                style={{ fill: color }}
             />
             
             {/* Animated Surface Wave/Highlight */}
             {clampedFill > 0 && clampedFill < 100 && (
                <g className="transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1)" style={{ transform: `translateY(${liquidY}px)` }}>
                    <path 
                        d="M0,0 Q25,-4 50,0 T100,0 L100,8 L0,8 Z" 
                        className="fill-white/30 animate-[wave_3s_ease-in-out_infinite]"
                    />
                    <rect width="100" height="4" className="fill-white/10" />
                </g>
             )}

             {/* Rising Bubbles Interaction */}
             {clampedFill > 5 && (
                 <g className="opacity-40">
                    <circle r="2" cx="30" cy="180" className="fill-white bubble" style={{ animationDelay: '0.2s', animationDuration: '2.5s' }} />
                    <circle r="1.5" cx="65" cy="170" className="fill-white bubble" style={{ animationDelay: '0.8s', animationDuration: '3s' }} />
                    <circle r="2.5" cx="45" cy="185" className="fill-white bubble" style={{ animationDelay: '1.5s', animationDuration: '2.2s' }} />
                    <circle r="1.2" cx="75" cy="165" className="fill-white bubble" style={{ animationDelay: '0.5s', animationDuration: '2.8s' }} />
                 </g>
             )}
          </g>

          {/* 3. Glass Finish Details */}
          <path 
            d="M30,15 L70,15" 
            className="stroke-white/50 stroke-[5px] stroke-linecap-round opacity-90"
          />
          
          {/* Vertical Reflection Shine */}
          <path 
            d="M22,75 L22,145" 
            className="stroke-white/20 stroke-[3px] stroke-linecap-round opacity-50"
          />

          {/* 4. Target Label (e.g., 1.2L) */}
          <text 
            x="50" 
            y="130" 
            textAnchor="middle" 
            className="fill-slate-400/20 text-[24px] font-black tracking-tighter select-none pointer-events-none uppercase"
          >
            {label}
          </text>
        </svg>
      </div>
      
      {/* 5. External Volume Label - capacity에 맞춰 계산 */}
      <div className="mt-8 text-[#5FA8D3] font-black text-3xl tracking-tighter transition-all duration-500">
        {Math.round((clampedFill / 100) * capacity)}ml
      </div>
    </div>
  );
};