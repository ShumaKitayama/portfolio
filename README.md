# Kitayama Lab — Portfolio

北山秀磨のポートフォリオ。Vite、React、TypeScript、Tailwind CSS、Framer Motion と React Three Fiber を使用する。実験室のモデルと画面素材は src/lab/ で生成する。

## 開発

GitHub Actions と同じ Node.js 24 を利用する。

```sh
npm ci
npm run dev
```

[ローカルの実験室](http://localhost:5173/portfolio/) を開く。掲載データは src/data/portfolio.ts、画像は public/images/ にある。旧資料のみの項目は archive に分けている。

## 検証と公開

- npm test で掲載データ、画像、ターミナルを検査する。
- ビルド後に npm run test:browser を実行すると、インストール済みの Chrome で操作とフォールバックを検証する。
- npm run build で型検査と静的ビルドを実行し、npm run preview で確認する。
- main への push で GitHub Actions が dist/ を [GitHub Pages](https://shumakitayama.github.io/portfolio/) に配信する。PR は検証のみ行う。

## 📄 ライセンス

© 2025 Kitayama Shuma. All rights reserved.

## 🤝 お問い合わせ

- **X (Twitter)**: [@2005_helloworld](https://x.com/2005_helloworld)
- **GitHub**: [@Shumakitayama](https://github.com/Shumakitayama)
- **Instagram**: [@kittyan_0411](https://www.instagram.com/kittyan_0411)
- **Qiita**: [@Dr_Shinn](https://qiita.com/Dr_Shinn)

