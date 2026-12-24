import React from 'react';
import {Composition} from 'remotion';
import {S01Bedtime, S01_DURATION} from './shorts/S01Bedtime';
import {S01v2Bedtime, S01V2_DURATION} from './shorts/S01v2Bedtime';
import {S01v3Bedtime, S01V3_DURATION} from './shorts/S01v3Bedtime';
import {KineticStyle} from './kinetic/StyleFrames';
import {S01v4Kinetic, S01V4_DURATION} from './shorts/S01v4Kinetic';
import {S02Names, S02_DURATION} from './shorts/S02Names';
import {S03Doorway, S03_DURATION} from './shorts/S03Doorway';
import {S04Yawns, S04_DURATION} from './shorts/S04Yawns';
import {S05Apology, S05_DURATION} from './shorts/S05Apology';
import {ClipFrames, CLIP_FRAMES} from './library/ClipFrames';
import {StyleP01} from './parable/StyleP01';
import {P01HalfJar, P01_DURATION} from './parable/P01HalfJar';
import {P02ShowerBucket, P02_DURATION} from './parable/P02ShowerBucket';
import {P03RiceLeftOut, P03_DURATION} from './parable/P03RiceLeftOut';
import {P04WhiteRoof, P04_DURATION} from './parable/P04WhiteRoof';
import {P05ReusedOil, P05_DURATION} from './parable/P05ReusedOil';
import {P06DryerLint, P06_DURATION} from './parable/P06DryerLint';
import {P08GiftCards, P08_DURATION} from './parable/P08GiftCards';
import {KitchenTest3D, KT3D_DURATION} from './three/KitchenTest3D';
import {StreetCheck} from './three/StreetCheck';
import {useChannelFonts} from './kit/Overlays';

const WithFonts: React.FC<{C: React.FC}> = ({C}) => {
  useChannelFonts();
  return <C />;
};
const S01 = () => <WithFonts C={S01Bedtime} />;
const S01v2 = () => <WithFonts C={S01v2Bedtime} />;
const S01v3 = () => <WithFonts C={S01v3Bedtime} />;
const KStyle = () => <WithFonts C={KineticStyle} />;
const S01v4 = () => <WithFonts C={S01v4Kinetic} />;
const S02 = () => <WithFonts C={S02Names} />;
const S03 = () => <WithFonts C={S03Doorway} />;
const S04 = () => <WithFonts C={S04Yawns} />;
const S05 = () => <WithFonts C={S05Apology} />;
const P01Style = () => <WithFonts C={StyleP01} />;
const P01 = () => <WithFonts C={P01HalfJar} />;
const P02 = () => <WithFonts C={P02ShowerBucket} />;
const KT3D = () => <WithFonts C={KitchenTest3D} />;
const P04 = () => <WithFonts C={P04WhiteRoof} />;
const P05 = () => <WithFonts C={P05ReusedOil} />;
const P06 = () => <WithFonts C={P06DryerLint} />;
const P08 = () => <WithFonts C={P08GiftCards} />;
const P05HookB: React.FC = () => <P05ReusedOil hook="B" />;
const P05B = () => <WithFonts C={P05HookB} />;
const P03 = () => <WithFonts C={P03RiceLeftOut} />;

export const Root: React.FC = () => (
  <>
    <Composition id="S04-Yawns" component={S04} durationInFrames={S04_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="S05-Apology" component={S05} durationInFrames={S05_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="S03-Doorway" component={S03} durationInFrames={S03_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P04-WhiteRoof" component={P04} durationInFrames={P04_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P05-ReusedOil" component={P05} durationInFrames={P05_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P06-DryerLint" component={P06} durationInFrames={P06_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P08-GiftCards" component={P08} durationInFrames={P08_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P05-ReusedOil-HookB" component={P05B} durationInFrames={P05_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="T3D-Street" component={StreetCheck} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{}} />
    <Composition id="T3D-KitchenTest" component={KT3D} durationInFrames={KT3D_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P03-RiceLeftOut" component={P03} durationInFrames={P03_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P02-ShowerBucket" component={P02} durationInFrames={P02_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P01-HalfJar" component={P01} durationInFrames={P01_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P01-Style" component={P01Style} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="ClipFrames" component={ClipFrames} durationInFrames={CLIP_FRAMES.length} fps={30} width={1080} height={1920} />
    <Composition id="S02-Names" component={S02} durationInFrames={S02_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="S01v4-Kinetic" component={S01v4} durationInFrames={S01V4_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="KineticStyle" component={KStyle} durationInFrames={6} fps={30} width={1080} height={1920} />
    <Composition id="S01v3-Bedtime" component={S01v3} durationInFrames={S01V3_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="S01v2-Bedtime" component={S01v2} durationInFrames={S01V2_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="S01-Bedtime" component={S01} durationInFrames={S01_DURATION} fps={30} width={1080} height={1920} />
  </>
);
