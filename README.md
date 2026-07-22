# personal-recipe — Remotion 動画生成

[Remotion](https://www.remotion.dev/) を使って、コードから動画(MP4)を生成できるようにしたプロジェクトです。
サンプルとして YouTube ショート向け縦型(1080×1920 / 30fps / 24秒)の「ふわふわパンケーキ」レシピ動画を同梱しています。

## セットアップ

```bash
npm install
```

## プレビュー(スタジオ)

ブラウザ上でタイムラインを見ながら編集できます。

```bash
npm run dev
```

## 動画をレンダリング(MP4 出力)

```bash
npm run render
# → out/pancake-short.mp4 が生成されます
```

### この環境でレンダリングする場合の注意

Remotion はデフォルトで Chrome Headless Shell をダウンロードしますが、
ネットワーク制限のある環境ではダウンロードに失敗します。
その場合はプリインストール済みの Chromium(headless_shell)を指定してください。

```bash
npx remotion render PancakeShort out/pancake-short.mp4 \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell
```

## 構成

| ファイル | 役割 |
| --- | --- |
| `src/index.ts` | Remotion のエントリーポイント |
| `src/Root.tsx` | Composition(動画)の登録 |
| `src/PancakeShort.tsx` | パンケーキ動画本体。シーンごとにコンポーネント分割 |
| `remotion.config.ts` | レンダリング設定 |

## 新しい動画の作り方

1. `src/` に新しい Composition コンポーネントを作成
2. `src/Root.tsx` に `<Composition id="..." ... />` を追加
3. `npm run dev` で確認 → `npx remotion render <id> out/xxx.mp4` で書き出し

料理映像はコードで描くアニメーションです(実写映像ではありません)。
写真や動画素材を使いたい場合は `<Img>` / `<Video>` / `<OffthreadVideo>` で読み込めます。
