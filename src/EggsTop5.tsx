import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import scenes from './eggs.json';

const FPS = 30;
const FADE = 10; // crossfade frames between scenes
const FONT = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
const WORDS_PER_CAPTION = 3;

type Word = {t: string; s: number; e: number};
type Motion = {type: string; unit: string; title: string; value: number; caption: string} | null;
type Scene = {image: string; voice: string; label: string; duration: number; words: Word[]; motion: Motion};

const SCENES = scenes as Scene[];
const frames = SCENES.map((s) => Math.ceil((s.duration + 0.25) * FPS));
const starts = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0));
export const EGGS_DURATION = starts[starts.length - 1] + frames[frames.length - 1];

// Slow zoom + pan, direction alternates per scene so cuts feel varied.
const KenBurns: React.FC<{src: string; index: number; length: number}> = ({src, index, length}) => {
  const frame = useCurrentFrame();
  const p = frame / length;
  const zoomIn = index % 2 === 0;
  const scale = zoomIn ? 1.05 + p * 0.15 : 1.2 - p * 0.15;
  const dx = (index % 3 - 1) * 30 * p;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${scale}) translateX(${dx}px)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, transparent 25%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 40}).map((_, i) => {
        const x = random(`x${i}`) * 1080 + Math.sin(frame / 40 + i) * 20;
        const y = (random(`y${i}`) * 1920 - frame * (0.6 + random(`v${i}`))) % 1920;
        const size = 2 + random(`s${i}`) * 5;
        const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(frame / 15 + i));
        return <div key={i} style={{position: 'absolute', left: x, top: y < 0 ? y + 1920 : y, width: size, height: size,
          borderRadius: '50%', background: 'white', opacity: 0.6 * twinkle, boxShadow: '0 0 8px white'}} />;
      })}
    </AbsoluteFill>
  );
};

const RankBadge: React.FC<{label: string}> = ({label}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 4, fps, config: {damping: 8, stiffness: 160}});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 210}}>
      <div style={{padding: '14px 44px', borderRadius: 28, background: '#facc15', color: '#111', fontFamily: FONT,
        fontSize: 84, transform: `scale(${s}) rotate(${(1 - s) * -12}deg)`, boxShadow: '0 12px 40px rgba(0,0,0,0.5)'}}>
        {label}
      </div>
    </AbsoluteFill>
  );
};

// Caption groups of a few words; the word being spoken turns yellow and pops.
const Captions: React.FC<{words: Word[]}> = ({words}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const groups: Word[][] = [];
  for (let i = 0; i < words.length; i += WORDS_PER_CAPTION) groups.push(words.slice(i, i + WORDS_PER_CAPTION));
  const group = groups.find((g, i) => t >= g[0].s && t < (groups[i + 1]?.[0].s ?? Infinity));
  if (!group) return null;
  const groupFrame = frame - group[0].s * FPS;
  const pop = interpolate(groupFrame, [0, 5], [0.85, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: 380}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 34px', width: 960,
        transform: `scale(${pop})`}}>
        {group.map((w, i) => {
          const active = t >= w.s && t < w.e + 0.05;
          return (
            <span key={i} style={{fontFamily: FONT, fontSize: 92, textTransform: 'uppercase', lineHeight: 1.15,
              color: active ? '#facc15' : 'white', WebkitTextStroke: '10px black', paintOrder: 'stroke fill',
              transform: active ? 'scale(1.06)' : 'none', display: 'inline-block',
              textShadow: '0 6px 18px rgba(0,0,0,0.6)'}}>
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const StatCard: React.FC<{m: NonNullable<Motion>}> = ({m}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame: frame - 20, fps, config: {damping: 12}});
  const count = interpolate(frame, [25, 85], [0, m.value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: (x) => 1 - Math.pow(1 - x, 4)});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 420}}>
      <div style={{padding: '30px 50px', borderRadius: 36, background: 'rgba(0,0,0,0.55)', textAlign: 'center',
        border: '3px solid #facc15', transform: `scale(${inS})`, opacity: inS, fontFamily: FONT, color: 'white'}}>
        <div style={{fontSize: 50, color: '#e5e7eb'}}>{m.title}</div>
        <div style={{fontSize: 120, color: '#facc15'}}>{Math.round(count).toLocaleString('vi-VN')}</div>
        <div style={{fontSize: 50}}>{m.unit} · {m.caption}</div>
      </div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{s: Scene; index: number; length: number}> = ({s, index, length}) => {
  const frame = useCurrentFrame();
  const fadeIn = index === 0 ? 1 : interpolate(frame, [0, FADE], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fadeIn}}>
      <KenBurns src={s.image} index={index} length={length + FADE} />
      {s.label && <RankBadge label={s.label} />}
      {s.motion?.type === 'stat' && <StatCard m={s.motion} />}
      <Captions words={s.words} />
      <Audio src={staticFile(s.voice)} />
    </AbsoluteFill>
  );
};

export const EggsTop5: React.FC = () => (
  <AbsoluteFill style={{background: 'black'}}>
    {SCENES.map((s, i) => (
      // Each scene stays FADE frames longer so the next one can fade in over it.
      <Sequence key={i} from={starts[i]} durationInFrames={frames[i] + (i < SCENES.length - 1 ? FADE : 0)}>
        <SceneView s={s} index={i} length={frames[i]} />
      </Sequence>
    ))}
    <Dust />
  </AbsoluteFill>
);
