# Tweak English - ChatGPT App

AI 영어학습 앱 Tweak의 ChatGPT App 버전. MCP 서버 + React 위젯으로 ChatGPT 대화 안에서 인터랙티브 영어 학습 제공.

## Features

- **퀴즈 위젯**: 한국어 → 영어 번역 퀴즈 (카드 UI, 즉시 피드백, 결과 요약)
- **문법 교정 위젯**: 영문 입력 → 교정 + 문법 설명
- **학습 통계 위젯**: 정답률, 카테고리별 분석, 학습 기록

## Tech Stack

- **MCP Server**: `@modelcontextprotocol/sdk` + Node.js
- **Widgets**: React 19 + Tailwind CSS 4 + `@openai/apps-sdk-ui`
- **Build**: Vite + TypeScript

## Development

```bash
# Install
npm install

# Build widgets
npm run build:widgets

# Start MCP server (dev)
npm run dev

# Expose for ChatGPT testing
ngrok http 8787
```

## ChatGPT Integration

1. ChatGPT Settings → Apps & Connectors → Advanced → Enable Developer Mode
2. Connectors → Add connector → Enter ngrok URL + `/mcp`
3. New chat → More menu → Add connector
4. Ask: "영어 퀴즈 풀고 싶어"

## Project Structure

```
src/
├── server.ts              # MCP server (tools + resources)
├── types.ts               # Shared TypeScript types
├── tools/
│   └── quiz-data.ts       # Quiz question bank
└── widgets/
    ├── hooks.ts           # React hooks for ChatGPT bridge
    ├── QuizWidget.tsx     # Quiz UI component
    ├── GrammarWidget.tsx  # Grammar check UI
    ├── StatsWidget.tsx    # Learning stats UI
    ├── main.css           # Tailwind + OpenAI UI styles
    └── *.html / *-entry.tsx  # Widget entry points
```
