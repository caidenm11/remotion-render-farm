import React from 'react'
import { Composition, Still } from 'remotion'
import { Reel, Slide } from './Take'
import { RankReel, RankSlide } from './Rank'
import { FFStill } from './First'
const blank: any = { cities: [], copy: {}, diff: 0, winner: '' }
export const Root: React.FC = () => (
  <>
    <Still id="Slide" component={Slide as any} width={1080} height={1350} defaultProps={blank} />
    <Composition id="Reel" component={Reel as any} width={1080} height={1920} fps={30} durationInFrames={750} defaultProps={blank}
      calculateMetadata={({ props }: any) => ({ durationInFrames: Math.round(((props.vo?.total ?? 24) + 1.3) * 30) })} />
    <Still id="RankSlide" component={RankSlide as any} width={1080} height={1350} defaultProps={blank} />
    <Composition id="RankReel" component={RankReel as any} width={1080} height={1920} fps={30} durationInFrames={750} defaultProps={blank}
      calculateMetadata={({ props }: any) => ({ durationInFrames: Math.round(((props.vo?.total ?? 24) + 1.3) * 30) })} />
    <Composition id="FF45" component={FFStill as any} width={1080} height={1350} fps={30} durationInFrames={10} defaultProps={blank} />
    <Composition id="FF" component={FFStill as any} width={1080} height={1920} fps={30} durationInFrames={10} defaultProps={blank} />
  </>
)
