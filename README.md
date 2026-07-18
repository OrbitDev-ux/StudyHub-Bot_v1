# StudyHub Discord Bot

StudyHub 커뮤니티 서버용 관리봇. 역할/채널 자동 세팅, 인증 패널, 티켓 패널, 입장/퇴장 로그를 제공합니다.

## 기능

- **`/setup-server`** — 관리자 전용 슬래시 명령어. 역할 15종, 채널/카테고리 전체, 인증 패널, 티켓 패널을 한 번에 생성합니다. 이미 있는 역할/채널은 건너뛰므로 여러 번 실행해도 안전합니다.
- **`/announce`** — 관리자 전용 슬래시 명령어. 제목/내용을 입력하면 지정한 채널(기본값: `#📌│공지사항`)에 공지 임베드를 게시합니다. `전체알림` 옵션을 켜면 `@everyone` 멘션을 함께 보냅니다.
- **모더레이션 명령어** (모더레이터/관리자 전용)
  - `/warn 유저 사유` — 경고 부여. 누적 횟수와 함께 `#🛡️│모더레이션-로그`에 기록됩니다.
  - `/warnings 유저` — 해당 유저의 경고 내역 조회 (본인만 보이는 응답).
  - `/kick 유저 [사유]` — 서버에서 강퇴.
  - `/ban 유저 [사유] [메시지삭제일수]` — 서버에서 밴 (최근 메시지 함께 삭제 가능).
  - `/automod add|remove|list 단어` — 관리자 전용. 자동 감지할 금지어를 등록/삭제/조회합니다.
  - `/timeout set 유저 시간 [사유]` / `/timeout remove 유저` — 유저를 지정 시간(분) 동안 타임아웃하거나 해제합니다.
- **오토모더** — 일반 유저(운영진 제외)의 메시지에서 등록된 금지어를 감지하거나, 짧은 시간(7초) 안에 5개 이상 메시지를 보내면(도배) 자동으로 메시지 삭제 + 경고 부여 + 로그 기록. 경고가 3회 누적되면 자동으로 10분 타임아웃 처리됩니다.
- **인증 패널** (`#✅│인증하기`) — 버튼 클릭 시 `🚫 미인증` → `✅ 인증됨`으로 역할 교체. 인증 전엔 공지 카테고리 외 아무것도 안 보입니다.
- **티켓 패널** (`#🎫│문의하기`) — 일반/버그/결제/신고 4개 버튼. 클릭 시 본인 + 운영진만 보이는 비공개 채널 생성, 닫기 버튼으로 종료 시 `#🎟️│티켓-현황`에 대화 기록 저장 후 채널 삭제.
- **입장/퇴장 로그** (`#📥│입장-퇴장-로그`) — 입장 시 계정 생성일(7일 미만 경고 표시), 퇴장 시 강퇴/밴 여부와 사유(감사 로그 조회), 보유 역할을 자동 게시.
- **GitHub 커밋 → 패치노트 자동 게시** (`#🆕│패치노트`, 선택 기능) — 지정한 GitHub 레포에 커밋이 푸시되면 웹훅으로 실시간 감지해서 커밋 메시지/작성자/링크를 패치노트 채널에 자동 게시. 아래 "GitHub 웹훅 연동" 참고.
- **서버 복사** (관리자 전용)
  - `/server-copy 대상서버id` — 봇이 함께 참여 중인 다른 서버로 현재 서버의 역할/카테고리/채널 구조(권한 포함)를 복사합니다. 실행한 유저가 대상 서버에서도 관리자 권한이 있어야 하며, 이름이 같은 역할/채널은 건너뛰므로 여러 번 실행해도 안전합니다. 유저별 개별 권한(멤버 오버라이트)은 서버가 달라지면 의미가 없어 복사 대상에서 제외합니다.
  - `/server-template` — 이 서버의 [Discord 서버 템플릿](https://discord.new) 링크를 생성/갱신합니다. 링크를 가진 사람은 누구나 동일한 구조로 새 서버를 만들 수 있으니 신뢰할 수 있는 사람에게만 공유하세요.

## 준비물

1. [Discord Developer Portal](https://discord.com/developers/applications)에서 애플리케이션 생성 → Bot 탭에서 토큰 발급
2. **Bot > Privileged Gateway Intents**에서 `SERVER MEMBERS INTENT`(입장/퇴장 로그), `MESSAGE CONTENT INTENT`(오토모더 금지어/도배 감지) 둘 다 켜기
3. OAuth2 URL Generator에서 `bot`, `applications.commands` 스코프 + `Administrator` 권한으로 초대 링크 생성 후 서버에 봇 초대
4. 디스코드 앱에서 개발자 모드 켜고 서버 우클릭 → ID 복사 (`GUILD_ID`)

## 설치 및 실행

```bash
npm install
cp .env.example .env
# .env에 DISCORD_TOKEN, CLIENT_ID, GUILD_ID 채우기

npm run deploy-commands   # 슬래시 명령어를 서버에 등록 (최초 1회, 명령어 수정 시마다)
npm run dev               # 개발 실행 (ts-node)
# 또는
npm run build && npm start
```

서버에서 관리자 권한으로 `/setup-server`를 실행하면 역할·채널·패널이 전부 만들어집니다.

경고/금지어 데이터는 봇 실행 위치의 `data/` 폴더(`warnings.json`, `automod.json`)에 저장되며, 이 폴더는 `.gitignore`에 포함되어 있어 커밋되지 않습니다. 봇을 재배포/이전할 때는 이 폴더도 함께 옮겨야 기록이 유지됩니다.

## GitHub 웹훅 연동 (커밋 → 패치노트 자동 게시)

이 기능은 **실시간**으로 동작하기 때문에, GitHub이 봇에게 직접 요청을 보낼 수 있어야 합니다. 즉 봇이 떠 있는 서버가 외부에서 접속 가능한 주소를 가지고 있어야 해요 (고정 도메인/서버 호스팅, 또는 로컬 개발 중이라면 [ngrok](https://ngrok.com) 같은 터널링 도구로 임시 주소를 만들 수 있습니다).

1. `.env`에 아래 값 채우기
   ```
   WEBHOOK_PORT=3000
   WEBHOOK_SECRET=아무-무작위-문자열-직접-생성
   PATCHNOTES_REPO=owner/repo   # 예: OrbitDev-ux/StudyHubBot-UX (비워두면 모든 레포 허용)
   PATCHNOTES_BRANCH=main
   ```
2. 봇을 실행하면 `http://localhost:3000/webhook/github`에서 대기합니다 (콘솔에 로그로 확인 가능). 이 주소를 외부에서 접근 가능하게 노출해야 해요.
3. 감지하고 싶은 GitHub 레포 → **Settings > Webhooks > Add webhook**
   - Payload URL: `https://<외부에서-접근-가능한-주소>/webhook/github`
   - Content type: `application/json`
   - Secret: `.env`의 `WEBHOOK_SECRET`과 **동일한 값**
   - 이벤트: "Just the push event"만 선택
4. 저장하면 GitHub이 `ping` 이벤트를 한 번 보내는데, 봇 콘솔에 "GitHub 웹훅 ping 수신 - 연동 확인 완료"가 뜨면 정상 연동된 거예요.
5. 이후 `PATCHNOTES_BRANCH`로 지정한 브랜치(기본 `main`)에 푸시될 때마다 커밋이 `#🆕│패치노트`에 자동 게시됩니다.

`WEBHOOK_SECRET`을 비워두면 이 기능 자체가 꺼진 채로 봇이 실행됩니다 (서명 검증 없이 웹훅을 받으면 아무나 위조 요청으로 패치노트를 도배할 수 있어 위험하기 때문에, 시크릿 없이는 아예 서버를 켜지 않습니다).

## 다음 단계 (자동화 로드맵)

- XP 레벨 변경 시 `Bronze/Silver/Gold/Platinum` 역할 자동 갱신 → StudyHub `/api/cron`에서 이 봇으로 웹훅 전송
- 결제 플랜 변경 시 `Free/Basic/Pro` 역할 자동 갱신 → 동일한 웹훅 구조 재사용
- `#📚│스터디-인증` 인증 사진과 StudyHub 타이머 세션 매칭 자동화
- 매주 `#🏆│랭킹-자랑`에 주간 리더보드 자동 게시
