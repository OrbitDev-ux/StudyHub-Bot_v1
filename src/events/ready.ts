import { Client } from "discord.js";

export function onReady(client: Client<true>) {
  console.log(`✅ ${client.user.tag} 로그인 완료`);
  console.log(`서버 세팅이 필요하면 관리자가 /setup-server 명령어를 실행하세요.`);
}
