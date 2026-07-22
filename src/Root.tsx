import { Composition } from "remotion";
import { PancakeShort } from "./PancakeShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PancakeShort"
        component={PancakeShort}
        durationInFrames={720}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
