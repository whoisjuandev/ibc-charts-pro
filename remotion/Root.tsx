import {Composition} from "remotion";
import {Presentation} from "./Presentation";

export function RemotionRoot() {
  return (
    <Composition
      id="IbcChartsProPresentation"
      component={Presentation}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{productName: "IBC Charts Pro"}}
    />
  );
}
