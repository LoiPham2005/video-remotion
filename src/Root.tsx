import {Composition} from 'remotion';
import {Intro} from './Intro';
import {Top5Animals, TOP5_DURATION} from './Top5Animals';
import {EggsTop5, EGGS_DURATION} from './EggsTop5';

export const Root: React.FC = () => (
  <>
    <Composition id="Intro" component={Intro} durationInFrames={450} fps={30} width={1080} height={1920} />
    <Composition id="Top5Animals" component={Top5Animals} durationInFrames={TOP5_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EggsTop5" component={EggsTop5} durationInFrames={EGGS_DURATION} fps={30} width={1080} height={1920} />
  </>
);
