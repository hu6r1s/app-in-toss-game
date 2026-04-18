# Apps In Toss Monorepo

앱인토스용 미니게임을 여러 개 운영하기 위한 npm workspaces 기반 모노레포입니다.

## Workspace

- `apps/palette-stack`: 첫 번째 모바일 세로형 퍼즐 게임 MVP

## Getting Started

```bash
npm install
npm run dev:palette-stack
```

앱인토스 샌드박스에서 실기기 테스트를 할 때는 `apps/palette-stack/granite.config.ts`의
`APPS_IN_TOSS_HOST` 환경변수를 현재 개발 머신의 로컬 IP로 맞춰주세요.

