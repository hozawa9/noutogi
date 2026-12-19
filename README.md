# 脳研ぎ

脳みそを研ぐ、という意味の名前です。言語を使った思考の働きを練習するための、Web アプリ群です。

## 作成の背景

言語を使った思考の働きを 8 つに整理し、その中で自分が苦手な分野を重点的に伸ばしたい、という思いから作っています。

## 言語・思考の 8 つの働き

言葉が流れる順番（取り込む → 保持する → 加工する → 出す）で整理しています。

| 段階 | 働き | 働き（英語） | 現在のスコープ |
|---|---|---|---|
| ① 取り込む（Input） | 要点把握力 | Key-point comprehension | 対象外 |
| ② 保持する（Retention） | 情報保持力 | Working memory (information retention) | 対象外 |
| ③ 加工する（Processing） | 論理構成力 | Logical structuring | **対象** |
| ③ 加工する（Processing） | 論理検証力 | Logical verification (critical review) | 対象外 |
| ③ 加工する（Processing） | 抽象度変換力 | Abstraction-level shifting | **対象** |
| ③ 加工する（Processing） | 言い換え力 | Paraphrasing | **対象** |
| ④ 出す（Output） | 語想起・文産出力 | Word retrieval and sentence production | **対象**（試作あり） |
| ④ 出す（Output） | 談話構成力 | Discourse organization (spoken explanation) | **対象** |

## 開発の範囲

現状は、次の 5 つの働きを練習するアプリを作ります。

- 論理構成力
- 抽象度変換力
- 言い換え力
- 語想起・文産出力
- 談話構成力

それ以外の 3 つ（要点把握力・情報保持力・論理検証力）は、現状ではスコープ外です。

## 開発の状況

| 働き | 状況 |
|---|---|
| 語想起・文産出力 | 試作あり（v0.1.0）。音声入力で答える単一ファイルのアプリ |
| 論理構成力 | 未着手 |
| 抽象度変換力 | 未着手 |
| 言い換え力 | 未着手 |
| 談話構成力 | 未着手 |

## リポジトリの内容

| パス | 内容 |
|---|---|
| `index.html` | 語想起・文産出力の試作（単一ファイル） |
| `docs/DESIGN.md` | 上記の試作の設計書（v0.1.0） |
