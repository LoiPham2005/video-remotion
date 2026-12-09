import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import voice from './voice.json';

const FONT = '-apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';
const FPS = 30;
const VOICE_DELAY = 8; // frames before narration starts in each scene
// Each scene lasts at least `min` frames and long enough for its narration plus a short pause.
const sceneFrames = (id: keyof typeof voice, min: number) =>
  Math.max(min, Math.ceil(voice[id] * FPS) + VOICE_DELAY + 18);
const INTRO = sceneFrames('intro', 90);
const OUTRO = sceneFrames('outro', 90);
const MAX_SPEED = 389;

type Animal = {rank: number; emoji: string; name: string; speed: number; note: string; color: string};

// Rank 5 shown first, counting down to rank 1.
const ANIMALS: Animal[] = [
  {rank: 5, emoji: '🦁', name: 'Sư tử', speed: 80, note: 'Chỉ chạy nước rút được vài trăm mét', color: '#f59e0b'},
  {rank: 4, emoji: '🐎', name: 'Ngựa đua', speed: 88, note: 'Nhanh nhất ở cự ly ngắn trên đường đua', color: '#a16207'},
  {rank: 3, emoji: '🐟', name: 'Cá cờ', speed: 110, note: 'Kẻ bơi nhanh nhất đại dương (ước tính)', color: '#0ea5e9'},
  {rank: 2, emoji: '🐆', name: 'Báo săn', speed: 112, note: 'Vô địch trên cạn, 0→100 km/h trong 3 giây', color: '#eab308'},
  {rank: 1, emoji: '🦅', name: 'Chim cắt lớn', speed: 389, note: 'Khi lao bổ xuống săn mồi', color: '#ef4444'},
];

const SCENES = ANIMALS.map((a) => sceneFrames(`r${a.rank}` as keyof typeof voice, 135));
const sceneStart = (i: number) => INTRO + SCENES.slice(0, i).reduce((x, y) => x + y, 0);

export const TOP5_DURATION = sceneStart(ANIMALS.length) + OUTRO;

const Voice: React.FC<{id: string}> = ({id}) => (
  <Sequence from={VOICE_DELAY}><Audio src={staticFile(`voice/${id}.wav`)} /></Sequence>
);

const Background: React.FC<{color: string}> = ({color}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0b1120'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${35 + Math.sin(frame / 30) * 5}%, ${color}66, transparent 60%)`}} />
      {/* Speed lines */}
      {Array.from({length: 14}).map((_, i) => {
        const x = ((frame * (18 + (i % 4) * 6) + i * 173) % 1600) - 300;
        return <div key={i} style={{position: 'absolute', top: 120 + i * 125, left: 1080 - x, width: 220 + (i % 3) * 80,
          height: 4, borderRadius: 2, background: 'white', opacity: 0.06}} />;
      })}
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 11}});
  const five = spring({frame: frame - 12, fps, config: {damping: 8}});
  const out = interpolate(frame, [INTRO - 12, INTRO], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT, opacity: out}}>
      <Background color="#7c3aed" />
      <Voice id="intro" />
      <div style={{fontSize: 90, fontWeight: 700, color: '#c4b5fd', opacity: s, letterSpacing: 8}}>TOP</div>
      <div style={{fontSize: 420, fontWeight: 900, color: 'white', lineHeight: 1, transform: `scale(${five})`}}>5</div>
      <div style={{fontSize: 110, fontWeight: 800, color: 'white', textAlign: 'center', lineHeight: 1.15,
        opacity: s, transform: `translateY(${(1 - s) * 80}px)`}}>
        động vật<br />nhanh nhất<br />thế giới
      </div>
    </AbsoluteFill>
  );
};

const AnimalScene: React.FC<{a: Animal; duration: number}> = ({a, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const badge = spring({frame, fps, config: {damping: 10}});
  const emoji = spring({frame: frame - 8, fps, config: {damping: 9, mass: 0.8}});
  const name = spring({frame: frame - 18, fps, config: {damping: 14}});
  const bar = interpolate(frame, [30, 80], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: (t) => 1 - Math.pow(1 - t, 3)});
  const note = spring({frame: frame - 70, fps});
  const out = interpolate(frame, [duration - 12, duration], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bob = Math.sin(frame / 8) * 12;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: out}}>
      <Background color={a.color} />
      <Voice id={`r${a.rank}`} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 220}}>
        <div style={{padding: '18px 56px', borderRadius: 100, background: a.color, color: 'white', fontSize: 72,
          fontWeight: 900, transform: `scale(${badge})`, boxShadow: `0 20px 60px ${a.color}aa`}}>
          #{a.rank}
        </div>
        <div style={{fontSize: 400, marginTop: 60, lineHeight: 1,
          transform: `translateX(${(1 - emoji) * -900}px) translateY(${bob}px) scaleX(-1)`}}>
          {a.emoji}
        </div>
        <div style={{fontSize: 130, fontWeight: 900, color: 'white', marginTop: 60, opacity: name,
          transform: `translateY(${(1 - name) * 60}px)`}}>
          {a.name}
        </div>

        <div style={{width: 860, marginTop: 70}}>
          <div style={{display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 44, marginBottom: 18}}>
            <span>Tốc độ tối đa</span>
            <span style={{color: 'white', fontWeight: 800, fontSize: 64}}>{Math.round(a.speed * bar)} km/h</span>
          </div>
          <div style={{height: 40, borderRadius: 20, background: '#1e293b', overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${(a.speed / MAX_SPEED) * 100 * bar}%`, borderRadius: 20,
              background: `linear-gradient(90deg, ${a.color}99, ${a.color})`}} />
          </div>
        </div>

        <div style={{marginTop: 70, width: 860, fontSize: 52, color: '#e2e8f0', textAlign: 'center', lineHeight: 1.4,
          opacity: note, transform: `translateY(${(1 - note) * 30}px)`}}>
          {a.note}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      <Background color="#7c3aed" />
      <Voice id="outro" />
      <div style={{fontSize: 110, fontWeight: 900, color: 'white', textAlign: 'center', transform: `scale(${s})`, lineHeight: 1.2}}>
        Bạn đoán đúng<br />mấy con? 🤔
      </div>
      <div style={{marginTop: 60, fontSize: 56, color: '#c4b5fd', opacity: s}}>Theo dõi để xem thêm Top 5!</div>
    </AbsoluteFill>
  );
};

export const Top5Animals: React.FC = () => (
  <AbsoluteFill style={{background: '#0b1120'}}>
    <Sequence durationInFrames={INTRO}><Intro /></Sequence>
    {ANIMALS.map((a, i) => (
      <Sequence key={a.rank} from={sceneStart(i)} durationInFrames={SCENES[i]}><AnimalScene a={a} duration={SCENES[i]} /></Sequence>
    ))}
    <Sequence from={sceneStart(ANIMALS.length)}><Outro /></Sequence>
  </AbsoluteFill>
);
