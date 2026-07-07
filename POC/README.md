# Idea In Box

Idea In Box 是一個 local-first CLI。它幫你抓住突然出現的想法，然後回到現在真正重要的焦點。

> Every idea deserves a place. Not every idea deserves today.

## 需求

- Node.js 20 或更新版本
- npm

確認環境：

```powershell
node --version
npm --version
```

## 在專案內試用

```powershell
cd C:\MyProject\Idea-In-Box\POC
npm install
npm start
```

`npm install` 會安裝方向鍵選單所需的終端互動套件。

## 安裝成 `idea` 指令

在專案資料夾執行：

```powershell
npm link
```

之後可以在任何目錄輸入：

```powershell
idea
```

移除本機連結：

```powershell
npm unlink -g idea-in-box
```

## 階層操作

互動模式使用 `↑`、`↓` 方向鍵移動，按 Enter 確認。首頁刻意只保留三個核心動作：

```text
idea
├─ list    列出並選擇想法
├─ catch   抓住一個新想法
└─ post    展示目前 focus
```

選擇 `List` 後，以方向鍵選擇想法：

```text
list
├─ ↑ / ↓       選中想法
└─ back        回首頁
```

選中想法後才顯示對它可做的操作：

```text
idea/detail
├─ focus   設為唯一焦點
├─ add     補充資訊
├─ del     刪除想法
└─ back    回列表
```

輸入 `exit` 可離開程式。

## 建議試用流程

1. 用方向鍵選擇 `Catch`，新增兩個想法。
2. 輸入標題，再順手補充一段脈絡；補充資訊可按 Enter 略過。
3. 選擇 `List`，查看想法列表。
4. 選擇其中一個想法，再選擇 `Add` 補充背景。
5. 選擇 `Focus`，將它設為目前焦點。
6. 選擇 `Back` 回列表，再回首頁。
7. 選擇 `Post`，確認目前焦點。

## 直接指令

除了互動模式，也支援簡短指令：

```powershell
idea catch "研究桌面版介面"
idea list
idea post
```

## 資料位置

資料預設只儲存在目前使用者的本機目錄：

```text
~/.idea-in-box/ideas.json
```

Windows 通常會是：

```text
C:\Users\你的名稱\.idea-in-box\ideas.json
```

刪除想法是永久操作，CLI 會先要求輸入 `yes` 確認。

## 測試

```powershell
npm test
```

## 第一版邊界

目前沒有 AI、登入、雲端同步、標籤、專案與 TODO 系統。第一版只驗證三件事：能不能快速抓住想法、能不能清楚選擇焦點、能不能安心回到現在。
