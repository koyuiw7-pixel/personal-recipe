import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

/* ============================================================
   ふわふわパンケーキ — YouTube ショート向け縦型レシピ動画
   全編スプリング物理 + イージングでなめらかに動きます。
   24秒 / 30fps / 1080x1920
   ============================================================ */

// ---- 共通パーツ ----------------------------------------------

// CSSだけで描くリアル寄りのパンケーキ1枚
const Pancake: React.FC<{ size?: number; browning?: number }> = ({
  size = 360,
  browning = 1,
}) => {
  const h = size * 0.42;
  return (
    <div style={{ width: size, height: h, position: "relative" }}>
      {/* 影 */}
      <div
        style={{
          position: "absolute",
          bottom: -h * 0.15,
          left: "8%",
          width: "84%",
          height: h * 0.5,
          background: "rgba(60,30,10,0.28)",
          filter: "blur(14px)",
          borderRadius: "50%",
        }}
      />
      {/* 本体 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `radial-gradient(ellipse 60% 70% at 42% 32%,
              #f6c66b 0%,
              #e8a648 45%,
              #cf8330 72%,
              ${`rgba(${150 - browning * 20},${90 - browning * 20},30,1)`} 100%)`,
          boxShadow:
            "inset 0 -10px 22px rgba(120,60,15,0.55), inset 0 8px 18px rgba(255,240,200,0.5), 0 6px 14px rgba(90,45,10,0.35)",
        }}
      />
      {/* つやハイライト */}
      <div
        style={{
          position: "absolute",
          top: "18%",
          left: "26%",
          width: "34%",
          height: "34%",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse at center, rgba(255,250,225,0.75), rgba(255,250,225,0))",
          filter: "blur(3px)",
        }}
      />
    </div>
  );
};

// 湯気
const Steam: React.FC<{ x: number; delay: number }> = ({ x, delay }) => {
  const frame = useCurrentFrame();
  const t = ((frame + delay) % 90) / 90;
  const y = interpolate(t, [0, 1], [0, -220]);
  const opacity = interpolate(t, [0, 0.25, 0.8, 1], [0, 0.5, 0.35, 0]);
  const wobble = Math.sin((frame + delay) * 0.12) * 22;
  return (
    <div
      style={{
        position: "absolute",
        left: x + wobble,
        bottom: 0,
        width: 46,
        height: 46,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.8)",
        filter: "blur(16px)",
        opacity,
        transform: `translateY(${y}px) scale(${1 + t * 1.6})`,
      }}
    />
  );
};

const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 90% 70% at 50% 22%, #4a3320 0%, #2c1d10 55%, #1a1008 100%)",
      }}
    >
      {/* ボケ玉 */}
      {[...Array(9)].map((_, i) => {
        const seed = i * 137.5;
        const bx = (seed % 100) + Math.sin(frame * 0.01 + i) * 3;
        const by = ((seed * 1.7) % 100) + Math.cos(frame * 0.008 + i) * 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${bx}%`,
              top: `${by}%`,
              width: 60 + (i % 4) * 26,
              height: 60 + (i % 4) * 26,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,200,120,0.14), transparent 70%)",
              filter: "blur(6px)",
            }}
          />
        );
      })}
      {/* ビネット */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 320px rgba(0,0,0,0.65)",
        }}
      />
    </AbsoluteFill>
  );
};

// 出入りをまとめて扱うラッパー
const pop = (frame: number, fps: number, delay = 0) =>
  spring({ frame: frame - delay, fps, config: { damping: 12, mass: 0.8 } });

// ---- シーン1: フック / タイトル -------------------------------

const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stack = pop(frame, fps, 6);
  const titleY = interpolate(pop(frame, fps, 20), [0, 1], [80, 0]);
  const titleOpacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(frame, [42, 60], [0, 1], {
    extrapolateRight: "clamp",
  });
  const bob = Math.sin(frame * 0.08) * 10;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 620,
          transform: `translateY(${bob}px) scale(${stack})`,
        }}
      >
        <div style={{ position: "absolute", left: 200, bottom: 250, width: 0, height: 0 }}>
          <Steam x={-40} delay={0} />
          <Steam x={40} delay={30} />
          <Steam x={0} delay={60} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ marginBottom: -70 }}><Pancake size={400} browning={0.8} /></div>
          <div style={{ marginBottom: -70 }}><Pancake size={400} browning={1} /></div>
          <div><Pancake size={400} browning={1.2} /></div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 200,
          textAlign: "center",
          transform: `translateY(${titleY}px)`,
          opacity: titleOpacity,
        }}
      >
        <div
          style={{
            fontSize: 120,
            fontWeight: 900,
            color: "#fff",
            letterSpacing: 4,
            textShadow: "0 6px 24px rgba(0,0,0,0.55)",
            fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
          }}
        >
          ふわふわ
        </div>
        <div
          style={{
            fontSize: 150,
            fontWeight: 900,
            background: "linear-gradient(135deg,#ffd06b,#ff9a3c)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: "0 6px 24px rgba(0,0,0,0.3)",
            fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
          }}
        >
          パンケーキ
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 260,
          opacity: subOpacity,
          fontSize: 44,
          color: "#ffe9c2",
          fontWeight: 700,
          letterSpacing: 6,
          fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
        }}
      >
        3ステップで完成 🥞
      </div>
    </AbsoluteFill>
  );
};

// ---- シーン2: 材料 -------------------------------------------

const ingredients = [
  { emoji: "🥚", label: "卵 2個" },
  { emoji: "🥛", label: "牛乳 150ml" },
  { emoji: "🌾", label: "薄力粉 150g" },
  { emoji: "🧈", label: "バター 20g" },
  { emoji: "🍯", label: "砂糖 大さじ2" },
];

const SceneIngredients: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          marginTop: 220,
          fontSize: 66,
          fontWeight: 900,
          color: "#fff",
          opacity: headOpacity,
          fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
        }}
      >
        <span style={{ color: "#ffd06b" }}>STEP 1</span>　材料
      </div>

      <div style={{ marginTop: 120, width: "78%" }}>
        {ingredients.map((ing, i) => {
          const s = pop(frame, fps, 24 + i * 12);
          const x = interpolate(s, [0, 1], [-500, 0]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 36,
                marginBottom: 44,
                transform: `translateX(${x}px)`,
                opacity: s,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: 28,
                padding: "24px 40px",
                backdropFilter: "blur(6px)",
              }}
            >
              <div style={{ fontSize: 90 }}>{ing.emoji}</div>
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 700,
                  color: "#fff",
                  fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
                }}
              >
                {ing.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---- シーン3: 混ぜる ------------------------------------------

const SceneMix: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const bowl = pop(frame, fps, 10);
  const whiskAngle = frame * 14;
  const swirl = frame * 9;

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          marginTop: 220,
          fontSize: 66,
          fontWeight: 900,
          color: "#fff",
          opacity: headOpacity,
          fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
        }}
      >
        <span style={{ color: "#ffd06b" }}>STEP 2</span>　混ぜる
      </div>

      <div
        style={{
          position: "absolute",
          top: 760,
          transform: `scale(${bowl})`,
          width: 560,
          height: 420,
        }}
      >
        {/* ボウル */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            width: 560,
            height: 320,
            borderRadius: "0 0 280px 280px",
            background: "linear-gradient(180deg,#e9edf2,#aeb6c0)",
            boxShadow: "inset 0 20px 40px rgba(0,0,0,0.15), 0 20px 40px rgba(0,0,0,0.4)",
            overflow: "hidden",
          }}
        >
          {/* 生地 */}
          <div
            style={{
              position: "absolute",
              top: 40,
              left: 40,
              right: 40,
              height: 120,
              borderRadius: "50%",
              background: "radial-gradient(ellipse at 45% 40%, #ffe08a, #f4c85f 70%, #e0ac3f)",
              transform: `rotate(${swirl}deg)`,
              boxShadow: "inset 0 8px 20px rgba(160,110,30,0.35)",
            }}
          />
          {/* 生地の渦ハイライト */}
          <div
            style={{
              position: "absolute",
              top: 66,
              left: 120,
              width: 120,
              height: 60,
              borderRadius: "50%",
              background: "rgba(255,250,220,0.55)",
              filter: "blur(4px)",
              transform: `rotate(${-swirl}deg)`,
            }}
          />
        </div>
        {/* 泡立て器 */}
        <div
          style={{
            position: "absolute",
            top: -120,
            left: 250,
            transformOrigin: "bottom center",
            transform: `rotate(${Math.sin(whiskAngle * 0.05) * 18}deg)`,
            fontSize: 150,
          }}
        >
          🥄
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---- シーン4: 焼く --------------------------------------------

const SceneCook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const pan = pop(frame, fps, 8);

  // フリップ演出 (frame 80-120)
  const flip = interpolate(frame, [80, 100, 120], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });
  const flipY = -Math.sin(flip * Math.PI) * 380;
  const flipRot = flip * 360;

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          marginTop: 220,
          fontSize: 66,
          fontWeight: 900,
          color: "#fff",
          opacity: headOpacity,
          fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
        }}
      >
        <span style={{ color: "#ffd06b" }}>STEP 3</span>　焼く
      </div>

      <div style={{ position: "absolute", top: 820, transform: `scale(${pan})` }}>
        {/* フライパン */}
        <div
          style={{
            width: 640,
            height: 640,
            borderRadius: "50%",
            background: "radial-gradient(circle at 40% 35%, #4a4a4a, #1c1c1c 75%)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.55), inset 0 -20px 40px rgba(0,0,0,0.6)",
            position: "relative",
            border: "10px solid #111",
          }}
        >
          {/* 取っ手 */}
          <div
            style={{
              position: "absolute",
              right: -300,
              top: "44%",
              width: 320,
              height: 60,
              borderRadius: 30,
              background: "linear-gradient(180deg,#3a2a1a,#221609)",
            }}
          />
          {/* パンケーキ + 気泡 */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%,-50%) translateY(${flipY}px) rotateX(${flipRot}deg)`,
            }}
          >
            <Pancake size={420} browning={1.1} />
            {/* 焼けの気泡 */}
            {[...Array(6)].map((_, i) => {
              const bt = ((frame + i * 15) % 60) / 60;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 60 + i * 55,
                    top: 70 + (i % 3) * 30,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "rgba(120,70,20,0.6)",
                    opacity: interpolate(bt, [0, 0.5, 1], [0, 1, 0]),
                    transform: `scale(${0.4 + bt})`,
                  }}
                />
              );
            })}
          </div>
          {/* 湯気 */}
          <div style={{ position: "absolute", top: -40, left: "40%" }}>
            <Steam x={0} delay={0} />
            <Steam x={80} delay={40} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---- シーン5: 盛り付け + シロップ ------------------------------

const SceneServe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // シロップが垂れる
  const syrup = interpolate(frame, [30, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const butter = pop(frame, fps, 20);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", top: 260 }}>
        <div style={{ position: "absolute", left: 240, bottom: 400, width: 0 }}>
          <Steam x={-50} delay={0} />
          <Steam x={50} delay={45} />
        </div>
        {/* 皿 */}
        <div
          style={{
            position: "absolute",
            bottom: -60,
            left: -120,
            width: 720,
            height: 200,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, #ffffff, #d7dde4 75%)",
            boxShadow: "0 30px 50px rgba(0,0,0,0.4)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ marginBottom: -78 }}><Pancake size={440} browning={0.9} /></div>
          <div style={{ marginBottom: -78 }}><Pancake size={440} browning={1} /></div>
          <div style={{ marginBottom: -78 }}><Pancake size={440} browning={1.1} /></div>
          <div><Pancake size={440} browning={1.2} /></div>
        </div>

        {/* バター */}
        <div
          style={{
            position: "absolute",
            top: -30,
            left: 175,
            width: 120,
            height: 90,
            borderRadius: 14,
            background: "linear-gradient(180deg,#fff6c8,#f4d873)",
            boxShadow: "0 8px 14px rgba(120,90,20,0.4)",
            transform: `scale(${butter})`,
          }}
        />

        {/* シロップ */}
        <svg
          width="500"
          height="620"
          style={{ position: "absolute", top: 10, left: 0, overflow: "visible" }}
        >
          <path
            d="M250 0 C 250 120, 180 160, 190 260 C 200 360, 120 380, 130 470"
            fill="none"
            stroke="#a9611f"
            strokeWidth="30"
            strokeLinecap="round"
            strokeDasharray="900"
            strokeDashoffset={900 - syrup * 900}
            style={{ filter: "drop-shadow(0 4px 6px rgba(90,45,10,0.5))" }}
          />
          <path
            d="M250 0 C 260 120, 340 150, 330 250 C 320 350, 400 370, 390 460"
            fill="none"
            stroke="#c47a2c"
            strokeWidth="26"
            strokeLinecap="round"
            strokeDasharray="900"
            strokeDashoffset={900 - syrup * 900}
            style={{ filter: "drop-shadow(0 4px 6px rgba(90,45,10,0.4))" }}
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ---- シーン6: 完成 + CTA --------------------------------------

const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badge = pop(frame, fps, 4);
  const bob = Math.sin(frame * 0.09) * 12;
  const ctaOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });
  const ctaScale = interpolate(pop(frame, fps, 30), [0, 1], [0.6, 1]);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `translateY(${bob}px) scale(${badge})`, textAlign: "center" }}>
        <div style={{ fontSize: 200 }}>🥞</div>
        <div
          style={{
            fontSize: 130,
            fontWeight: 900,
            color: "#fff",
            textShadow: "0 6px 24px rgba(0,0,0,0.5)",
            fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
          }}
        >
          完成!
        </div>
        <div
          style={{
            fontSize: 56,
            color: "#ffe9c2",
            marginTop: 10,
            fontWeight: 700,
            fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
          }}
        >
          いただきます 😋
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 320,
          opacity: ctaOpacity,
          transform: `scale(${ctaScale})`,
          background: "linear-gradient(135deg,#ff5f6d,#ffc371)",
          padding: "28px 72px",
          borderRadius: 60,
          fontSize: 52,
          fontWeight: 900,
          color: "#fff",
          boxShadow: "0 12px 30px rgba(255,95,109,0.5)",
          fontFamily: "'Hiragino Sans','Segoe UI',sans-serif",
        }}
      >
        👍 高評価 & 保存してね!
      </div>
    </AbsoluteFill>
  );
};

// ---- 本編の組み立て ------------------------------------------

export const PancakeShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1008" }}>
      <Bg />
      <Sequence from={0} durationInFrames={90}>
        <SceneIntro />
      </Sequence>
      <Sequence from={90} durationInFrames={150}>
        <SceneIngredients />
      </Sequence>
      <Sequence from={240} durationInFrames={120}>
        <SceneMix />
      </Sequence>
      <Sequence from={360} durationInFrames={150}>
        <SceneCook />
      </Sequence>
      <Sequence from={510} durationInFrames={120}>
        <SceneServe />
      </Sequence>
      <Sequence from={630} durationInFrames={90}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
