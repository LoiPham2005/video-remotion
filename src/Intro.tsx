import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const FONT = '-apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const angle = interpolate(frame, [0, 450], [135, 225]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(${angle}deg, #0f172a, #1e1b4b 50%, #312e81)`}}>
      {[0, 1, 2].map((i) => {
        const y = Math.sin((frame + i * 60) / 40) * 80;
        return (
          <div key={i} style={{
            position: 'absolute', width: 600, height: 600, borderRadius: '50%',
            left: [-200, 600, 100][i], top: [200 + y, 900 - y, 1500 + y][i],
            background: ['#6366f1', '#ec4899', '#22d3ee'][i], opacity: 0.25, filter: 'blur(120px)',
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12}});
  const out = interpolate(frame, [75, 90], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, fontFamily: FONT}}>
      <div style={{fontSize: 70, color: '#a5b4fc', fontWeight: 600, transform: `translateY(${(1 - s) * 60}px)`, opacity: s}}>
        Mẹo nhanh
      </div>
      <div style={{fontSize: 140, color: 'white', fontWeight: 800, textAlign: 'center', lineHeight: 1.1,
        transform: `scale(${0.6 + s * 0.4})`, opacity: s}}>
        3 cách dùng<br />Claude Code<br />hiệu quả
      </div>
    </AbsoluteFill>
  );
};

const Tip: React.FC<{n: number; title: string; desc: string; color: string}> = ({n, title, desc, color}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const num = spring({frame, fps, config: {damping: 10}});
  const text = spring({frame: frame - 10, fps, config: {damping: 14}});
  const descIn = spring({frame: frame - 22, fps});
  const out = interpolate(frame, [95, 110], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 100, opacity: out, fontFamily: FONT}}>
      <div style={{width: 260, height: 260, borderRadius: 60, background: color, display: 'flex',
        justifyContent: 'center', alignItems: 'center', fontSize: 170, fontWeight: 900, color: 'white',
        transform: `scale(${num}) rotate(${(1 - num) * -90}deg)`, boxShadow: `0 30px 80px ${color}88`}}>
        {n}
      </div>
      <div style={{marginTop: 80, fontSize: 100, fontWeight: 800, color: 'white', textAlign: 'center',
        opacity: text, transform: `translateX(${(1 - text) * 200}px)`}}>
        {title}
      </div>
      <div style={{marginTop: 40, fontSize: 56, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.4,
        opacity: descIn, transform: `translateY(${(1 - descIn) * 40}px)`}}>
        {desc}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      <div style={{fontSize: 120, fontWeight: 800, color: 'white', transform: `scale(${s})`, textAlign: 'center'}}>
        Thử ngay hôm nay!
      </div>
      <div style={{marginTop: 50, fontSize: 60, color: '#f9a8d4', opacity: s}}>Video dựng 100% bằng code</div>
    </AbsoluteFill>
  );
};

export const Intro: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Sequence durationInFrames={90}><Title /></Sequence>
    <Sequence from={90} durationInFrames={110}>
      <Tip n={1} title="Nói rõ mục tiêu" desc="Mô tả kết quả muốn có, không chỉ từng bước" color="#6366f1" />
    </Sequence>
    <Sequence from={200} durationInFrames={110}>
      <Tip n={2} title="Dùng skill" desc="Đóng gói quy trình lặp lại thành skill để gọi một lệnh" color="#ec4899" />
    </Sequence>
    <Sequence from={310} durationInFrames={70}>
      <Tip n={3} title="Giao subagent" desc="Việc quét nhiều file thì để agent con làm" color="#06b6d4" />
    </Sequence>
    <Sequence from={380}><Outro /></Sequence>
  </AbsoluteFill>
);
