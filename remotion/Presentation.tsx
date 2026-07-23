import {AbsoluteFill, Sequence} from "remotion";
import {ClosingScene} from "./components/ClosingScene";
import {EditorScene} from "./components/EditorScene";
import {ExportScene} from "./components/ExportScene";
import {LibraryScene} from "./components/LibraryScene";
import {OpeningScene} from "./components/OpeningScene";
import {SceneFrame} from "./components/Primitives";
import {TransposeScene} from "./components/TransposeScene";
import {PresentationProps} from "./types";

export function Presentation({productName = "IBC Charts Pro"}: PresentationProps) {
  return (
    <AbsoluteFill style={{fontFamily: "sans-serif"}} aria-label={productName}>
      <Sequence from={0} durationInFrames={150} premountFor={15}><SceneFrame durationInFrames={150}><OpeningScene /></SceneFrame></Sequence>
      <Sequence from={150} durationInFrames={210} premountFor={15}><SceneFrame durationInFrames={210}><LibraryScene /></SceneFrame></Sequence>
      <Sequence from={360} durationInFrames={210} premountFor={15}><SceneFrame durationInFrames={210}><EditorScene /></SceneFrame></Sequence>
      <Sequence from={570} durationInFrames={150} premountFor={15}><SceneFrame durationInFrames={150}><TransposeScene /></SceneFrame></Sequence>
      <Sequence from={720} durationInFrames={120} premountFor={15}><SceneFrame durationInFrames={120}><ExportScene /></SceneFrame></Sequence>
      <Sequence from={840} durationInFrames={60} premountFor={15}><SceneFrame durationInFrames={60} dark><ClosingScene /></SceneFrame></Sequence>
    </AbsoluteFill>
  );
}
