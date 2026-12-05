import { useEffect, useState } from 'react';
import { sound } from '../utils/audio';

/** Small floating gold music toggle. Appears after the first interaction. */
export default function MusicController({ visible }: { visible: boolean }) {
  const [on, setOn] = useState(sound.isEnabled);
  useEffect(() => sound.subscribe(setOn), []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => sound.toggle()}
      aria-pressed={on}
      aria-label={on ? 'Mute Christmas music and sounds' : 'Play Christmas music and sounds'}
      title={on ? 'Mute music' : 'Play music'}
      className="music-toggle fixed right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-[95] grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-gold-rich/70 bg-burgundy-deep/70 text-gold-rich shadow-[0_6px_20px_rgba(0,0,0,0.4),inset_0_0_12px_rgba(224,189,120,0.2)] backdrop-blur-sm transition hover:bg-burgundy/80"
    >
      <span className="flex h-5 items-end gap-[3px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="eq-bar block w-[3px] rounded-full bg-gradient-to-t from-gold to-gold-rich"
            style={{ animationDuration: `${1.3 + i * 0.25}s`, animationDelay: `${i * 0.15}s`, animation: on ? undefined : 'none', height: on ? undefined : '20%' }}
          />
        ))}
      </span>
      {!on && <span aria-hidden="true" className="absolute h-[2px] w-7 rotate-[-40deg] rounded bg-gold-rich" />}
    </button>
  );
}
