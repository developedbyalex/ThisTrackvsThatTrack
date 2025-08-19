import { Track } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';

interface MatchupCardProps {
  track: Track;
  onSelect: (track: Track) => void;
  disabled?: boolean;
  isSelected?: boolean;
}

export function MatchupCard({ track, onSelect, disabled = false, isSelected = false }: MatchupCardProps) {
  const [imageError, setImageError] = useState(false);

  const handleClick = () => {
    if (!disabled) {
      onSelect(track);
    }
  };

  return (
    <div className="w-full h-full">
      <Card 
        className={`cursor-pointer transition-all duration-300 h-[450px] w-full flex flex-col ${
          disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:shadow-lg hover:border-primary'
        } ${
          isSelected 
            ? 'ring-2 ring-primary border-primary shadow-lg' 
            : ''
        }`}
        onClick={handleClick}
      >
        <CardContent className="p-4 text-center h-full flex flex-col">
          {/* Country Flag - Fixed height section */}
          <div className="flex justify-center mb-3 h-6">
            <img 
              src={`https://flagsapi.com/${track.country}/flat/32.png`}
              alt={`${track.country} flag`}
              className="w-8 h-6 object-cover rounded-sm shadow-sm"
              onError={(e) => {
                // Fallback to country code if flag fails to load
                const fallback = document.createElement('div');
                fallback.className = 'w-8 h-6 bg-muted rounded-sm flex items-center justify-center text-xs font-bold text-muted-foreground';
                fallback.textContent = track.country;
                e.currentTarget.parentNode?.replaceChild(fallback, e.currentTarget);
              }}
            />
          </div>
          
          {/* Track Image - Fixed size container */}
          <div className="flex items-center justify-center mb-3" style={{ height: '200px' }}>
            {track.image && !imageError ? (
              <div className="w-48 h-48">
                <img
                  src={track.image}
                  alt={`${track.name} cover`}
                  className="w-full h-full object-cover rounded-lg"
                  onError={() => setImageError(true)}
                />
              </div>
            ) : (
              <div className="w-48 h-48 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold text-muted-foreground mb-2">
                    {track.country}
                  </div>
                  <div className="text-xs text-muted-foreground">No Image</div>
                </div>
              </div>
            )}
          </div>
          
          {/* Track Name & Circuit - Fixed height section */}
          <div className="flex-1 flex flex-col justify-end min-h-[80px]">
            <h3 className="text-lg font-semibold text-center leading-tight mb-1">
              {track.name}
            </h3>
            {track.circuit && (
              <p className="text-sm text-muted-foreground text-center">
                {track.circuit}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
