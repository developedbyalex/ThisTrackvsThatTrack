import { readFileSync } from 'fs';
import { join } from 'path';
import { Track } from './types';

interface RawTrackData {
  "Grand Prix": string;
  "Circuit": string;
  "image": string;
  "country_code": string;
}

export function fetchTracksServer(): Track[] {
  try {
    const filePath = join(process.cwd(), 'public', 'tracks.json');
    const fileContent = readFileSync(filePath, 'utf8');
    const rawTracks: RawTrackData[] = JSON.parse(fileContent);
    
    // Transform the raw data to our Track format
    return rawTracks.map((rawTrack, index) => ({
      id: `track-${index + 1}`,
      name: rawTrack["Grand Prix"],
      country: rawTrack.country_code,
      image: rawTrack.image,
      circuit: rawTrack["Circuit"]
    }));
  } catch (error) {
    console.error('Error reading tracks file:', error);
    // Return fallback data
    const countries = ['AU', 'CN', 'JP', 'BH', 'SA', 'US', 'IT', 'MC', 'ES', 'CA', 'AT', 'GB', 'BE', 'HU', 'NL', 'AZ', 'SG', 'MX', 'BR', 'QA', 'AE'];
    return countries.map((country, index) => ({
      id: `track-${index + 1}`,
      name: `Track ${index + 1}`,
      country,
      image: `https://placeholder.pics/svg/200x200/333-FFF/${country}`,
      circuit: `Circuit ${index + 1}`
    }));
  }
}
