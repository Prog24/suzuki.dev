import { web } from "@e2e-dev/web"
import type { E2EConfig } from "e2e"

// e2e テスト (https://e2e.com) の設定。AI ステップは使わず、ロケータだけで書いている (モデルやAPIキーは不要)。
// 対象は `pnpm build` の成果物 (build/client)。実行前にビルドしておくこと
export default {
  targets: [
    {
      name: "web",
      engine: web(),
      app: {
        // ポート 0 は「空いているポートを選ぶ」の意味。選ばれた番号が下の {port} に入る
        url: "http://127.0.0.1:0",
        // GitHub Pages と同じ振る舞い (存在しないURLに 404.html を返す等) で build/client を配信する
        command: {
          executable: "node",
          args: ["tests/support/static-server.mjs"],
          env: { PORT: "{port}" },
          log: ".e2e/logs/app.log",
        },
      },
    },
  ],
} satisfies E2EConfig
