# IRON LOG

筋トレ記録・分析 PWA。詳細仕様は [docs/SPEC.md](docs/SPEC.md)。

- 本番: https://naoto3815.github.io/ironlog/ (main ブランチのルートを GitHub Pages が配信)
- ソース: `src/`(React + Recharts)。`app.js` はビルド成果物なので直接編集しない

## 開発

```bash
npm install          # 依存関係
npm test             # ロジックのテスト
npm run build        # src/ → app.js(ルートに出力)
python3 -m http.server 8742   # ローカル確認
```

## デプロイ

1. `npm run build`
2. `sw.js` の `CACHE` の版数を上げる(クライアントに新しい app.js を取らせるため)
3. `app.js` と `sw.js` をコミットして main に push(Pages が自動反映)
