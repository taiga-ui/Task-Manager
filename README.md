# ✅ Task Manager

> **「実行したくなる・続けたくなる」をコンセプトに開発した、個人向けタスク管理アプリ**です。

---

## 📋 Project Information

| 項目 | 内容 |
| --- | --- |
| **プロジェクト名** | Task Manager |
| **開発形態** | 個人開発 |
| **開発期間** | 約1か月 |
| **担当範囲** | 要件定義・UI/UX設計・アプリ設計・フロントエンド実装 |
| **使用技術** | React Native / TypeScript / Expo / AsyncStorage / Git / GitHub |

---

## 🎯 Background & Concept

タスク管理では、タスクを登録するだけで終わってしまったり、モチベーションが続かなかったり、達成感を得にくかったりすることがあります。

そこで本アプリでは、**「管理すること」よりも「実行すること」**に焦点を当て、タスクを完了した達成感や、日々の積み重ねを実感できる体験を目指しました。

多機能化するのではなく、毎日迷わず使えるシンプルなUIを意識しています。

---

## ✨ Main Features

- タスクの作成・削除
- タスク完了時の作業時間・一言コメントの記録
- 今日の完了件数・作業時間の表示
- 継続状況を振り返るカレンダー・統計表示
- 完了記録を確認できるタイムライン
- 表示名や通知設定を操作する設定画面

> **実装状況について：** 通知設定は画面上のUIです。通知の送信機能とタスク編集機能は未実装です。レポート表示の一部ではサンプルデータを使用しています。

---

## 📷 Screenshots

### ホーム画面

（現在準備中）

### タスク作成画面

（現在準備中）

### タスク完了画面

（現在準備中）

### 積み上げログ画面

（現在準備中）

### 設定画面

（現在準備中）

---

## 🛠️ Technology Stack

- **Framework:** React Native
- **Language:** TypeScript
- **Development platform:** Expo
- **Navigation:** Expo Router / React Navigation
- **Local storage:** AsyncStorage
- **Version control:** Git / GitHub

---

## 🏗️ Application Design

Expo Routerによる画面遷移をベースに、画面・共通コンポーネント・状態管理・データ処理を分けて構成しています。

```text
app/                 画面ルーティング・タブ構成
src/
  components/        画面で利用するUIコンポーネント
  hooks/             タスク状態の管理
  screens/           各画面の表示・操作
  services/          タスク・レポート関連のデータ処理
  types/             タスク・ログの型定義
  mock/              サンプルデータ
```

タスクの状態はProviderとカスタムフックで共有し、データ処理はサービスに分離しています。完了ログはAsyncStorageに保存します。

---

## 🎨 UI/UX Design

「開きたくなる」「続けたくなる」体験を目指し、以下を意識して設計しました。

- 操作回数を抑え、迷わず使える画面構成
- タスク完了後に作業時間やコメントを記録できる導線
- 完了件数や作業時間をホーム画面で確認できる表示
- カレンダーやタイムラインで活動履歴を振り返れる構成

---

## 💡 Implementation Highlights

### 1. 積み上げログによる達成感の可視化

タスク完了時に作業時間やコメントを記録し、カレンダーやタイムラインで活動を振り返れるようにしました。日々の実績を見える形にすることで、「続けてきたこと」を実感できる体験を目指しています。

### 2. コンポーネント分割による保守性の確保

画面の役割に応じてコンポーネントを分割し、状態管理やデータ処理もそれぞれの責務に分けています。画面や機能を追加しやすく、変更の影響範囲を把握しやすい構成を意識しました。

---

## 🚀 Setup & Run

```bash
npm install
npm run start
```

起動後、Expoの案内に従って実行環境を選択してください。

```bash
npm run android
npm run ios
npm run web
```

---

## 🔗 Repository

[https://github.com/taiga-ui/Task-Manager](https://github.com/taiga-ui/Task-Manager)
