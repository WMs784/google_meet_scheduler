# Google Meet Scheduler

Google Calendarから本日のGoogle Meetイベントを自動的に取得し、開始時刻に自動でMeetに参加するChrome拡張機能です。

## 機能

### 主要機能
- **自動イベント取得**: Google Calendarから本日のMeet付きイベントを自動抽出
- **開始時刻の自動検出**: イベントの開始時刻を日本語形式から自動的に解析
- **自動リマインダー**: イベント開始1分前にMeet URLを自動で開く
- **即時起動**: 開始済み・進行中のイベント（±5分以内）は即座に起動
- **Meet自動参加**: Meet URLが開かれたら自動でカメラOFFにして参加

### ポップアップUI
- 本日の予定一覧を表示
- 開始時刻と進行状況を表示
- Meet URLへのワンクリックアクセス
- 手動更新ボタン

## インストール方法

### 1. リポジトリのクローン
```bash
git clone <repository-url>
cd google_meet_scheduler
```

### 2. 依存関係のインストール
```bash
npm install
```

### 3. ビルド
```bash
npm run build
```

### 4. Chrome拡張機能として読み込み
1. Chromeで `chrome://extensions/` を開く
2. 右上の「デベロッパーモード」をONにする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. このプロジェクトのルートディレクトリを選択

## 使い方

### 初回セットアップ
1. Google Calendarページ（`https://calendar.google.com/`）を開く
2. 拡張機能のアイコンをクリック
3. 「更新」ボタンをクリックして本日の予定を取得

### 自動リマインダーの動作
- イベントが取得されると、バックグラウンドで自動的にリマインダーが設定されます
- イベント開始1分前に、Meet URLが新しいタブで自動的に開きます
- 開始済みのイベント（±5分以内）は即座にMeet URLが開きます

### Meet自動参加
- Meet URLが開かれると、自動的にカメラをOFFにして「今すぐ参加」ボタンをクリックします

## 開発

### ディレクトリ構造
```
.
├── src/
│   ├── content-script.ts    # Google Calendar/Meetページで実行
│   ├── background.ts         # バックグラウンドサービスワーカー
│   ├── popup.ts             # ポップアップUI
│   └── popup.html           # ポップアップHTML
├── dist/                    # ビルド出力先
├── manifest.json            # 拡張機能マニフェスト
├── esbuild.config.mjs       # ビルド設定
└── CLAUDE.md               # プロジェクト詳細ドキュメント

```

### コマンド

#### ビルド
```bash
npm run build
```

#### 開発モード（ファイル監視）
```bash
npm run watch
```

### アーキテクチャ

#### Content Script (`src/content-script.ts`)
- Google Calendarページ上で実行
- `[data-eventchip]` 属性を持つイベント要素を検出
- イベントをクリックしてモーダルを開き、Meet URLを抽出
- イベントタイトルから開始時刻を解析（日本語の午前/午後形式）
- 抽出したイベント情報をBackground Scriptに送信
- Google Meetページ上では自動参加処理を実行

#### Background Script (`src/background.ts`)
- イベントデータをメモリに保存
- Chrome Alarms APIを使用してリマインダーを設定
- 指定時刻にMeet URLを新しいタブで開く
- PopupとContent Script間のメッセージブローカーとして機能

#### Popup (`src/popup.ts` + `src/popup.html`)
- Background Scriptからイベント情報を取得して表示
- 手動更新ボタンでContent Scriptにイベント再取得を要求
- イベントの進行状況を視覚的に表示

### 技術スタック
- **TypeScript**: 型安全な開発
- **esbuild**: 高速ビルドツール
- **Chrome Extension Manifest V3**: 最新の拡張機能API
- **Chrome Alarms API**: 時刻ベースのトリガー
- **Chrome Tabs API**: タブ操作
- **Chrome Runtime API**: メッセージング

## 制限事項
- Google Calendarの日本語UIを前提としています
- 開始時刻の形式は「午前/午後 HH:MM」形式を想定しています
- 24時間以内のイベントのみ対応
- Google Calendarページを開いたままにする必要があります（初回取得時のみ）

## トラブルシューティング

### イベントが取得できない
- Google Calendarページを再読み込みしてください
- ポップアップの「更新」ボタンをクリックしてください
- 拡張機能を再読み込みしてください（`chrome://extensions/`）

### Meet URLが自動で開かない
- Background Scriptが正しく動作しているか確認してください
- 開始時刻が正しく取得されているかポップアップで確認してください
- ブラウザの通知権限を確認してください

## ライセンス
このプロジェクトはプライベートプロジェクトです。

## 貢献
バグ報告や機能要望は、Issueを作成してください。
