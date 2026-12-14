import React from 'react';
import {Composition} from 'remotion';
import {SculptaProof} from './SculptaProof';
import {KitchenCorner, KitchenProps} from './KitchenCorner';

// Kitchen set test (P05). Own entry point, so src/Root.tsx and the episode build stay untouched.
// npx remotion still episodes/p05-reused-oil/kitchen-test/index.ts <id> <out.png> --gl=swangle --timeout=180000
const still = (id: string, props: KitchenProps) => (
  <Composition key={id} id={id} component={KitchenCorner} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={props} />
);
export const Root: React.FC = () => (
  <>
    <Composition id="SculptaProof" component={SculptaProof} durationInFrames={1} fps={30} width={1080} height={1920} />
    {still('Kitchen-Iso', {view: 'iso'})}
    {still('Kitchen-Front', {view: 'front'})}
    {still('Kitchen-Side', {view: 'side'})}
    {still('Kitchen-Overview-Alpha', {view: 'overview', transparent: true})}
    {still('Kitchen-Iso-Alpha', {view: 'iso', transparent: true})}
    {still('Kitchen-Iso-Cast', {view: 'iso', cast: true})}
    {still('Kitchen-Front-Cast', {view: 'front', cast: true})}
  </>
);
