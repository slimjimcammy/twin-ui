import { useState, useEffect } from "react";
import Widget from "../../../components/layout/Widget";
import Button from "../../../components/ui/Button";
import { Text } from "../../../components/ui/Text";
import Image from "../../../components/ui/Image";
import TextInput from "../../../components/ui/TextInput";
import { API_URL } from "../../../config/api";

export interface Song {
  id: number;
  soundcloud_song_id: number;
  title: string;
  artist_name: string;
  album_cover_img_url: string;
}

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSelect: (song: Song) => void;
}

interface SoundCloudTrack {
  id: number;
  title: string;
  artist: string;
  artwork_url: string;
}

export default function TrackSearchInput({ label, value, onChange, onSelect }: Props) {
  const [results, setResults] = useState<SoundCloudTrack[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (!showDropdown || !value.trim()) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_URL}/soundcloud/search?query=${encodeURIComponent(value.trim())}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Search failed");
        const tracks = await res.json();
        if (!controller.signal.aborted && Array.isArray(tracks)) setResults(tracks);
      } catch (error) {
        if (!controller.signal.aborted) console.error("Search failed", error);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, showDropdown]);

  const selectTrack = (track: SoundCloudTrack) => {
    const song: Song = {
      id: 0,
      soundcloud_song_id: track.id,
      title: track.title,
      artist_name: track.artist,
      album_cover_img_url: track.artwork_url ?? ""
    };
    onSelect(song);
    setResults([]);
    setShowDropdown(false);
  };

  return (
    <div className="relative min-w-0 flex-1"
      onKeyDown={e => { if (e.key === "Escape") setShowDropdown(false); }}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) setShowDropdown(false);
      }}>
      <TextInput label={label} aria-label={label} value={value} required
        placeholder="Search SoundCloud"
        onFocus={() => setShowDropdown(true)}
        onChange={e => {
          setResults([]);
          setShowDropdown(true);
          onChange(e.target.value);
        }} />
      {showDropdown && results.length > 0 && (
        <Widget direction="column" width="stretch" glow="light"
          className="absolute z-50 mt-xs max-h-60 overflow-y-auto bg-primary scrollbar">
          {results.map(track => (
            <Button key={track.id} type="button" width="stretch" size="sm"
              className="flex items-center gap-sm"
              onMouseDown={e => e.preventDefault()}
              onClick={() => selectTrack(track)}>
              {track.artwork_url && (
                <Image src={track.artwork_url} alt="" className="w-10 h-10 shrink-0 rounded-md" />
              )}
              <div className="min-w-0">
                <Text className="truncate">{track.title}</Text>
                <Text variant="caption" color="dimmed" className="truncate">{track.artist}</Text>
              </div>
            </Button>
          ))}
        </Widget>
      )}
    </div>
  );
}
