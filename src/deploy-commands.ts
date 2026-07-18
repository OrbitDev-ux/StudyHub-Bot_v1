import "dotenv/config";
import { REST, Routes } from "discord.js";
import * as setupCommand from "./commands/setup";
import * as announceCommand from "./commands/announce";
import * as warnCommand from "./commands/warn";
import * as warningsCommand from "./commands/warnings";
import * as kickCommand from "./commands/kick";
import * as banCommand from "./commands/ban";
import * as automodCommand from "./commands/automod";
import * as timeoutCommand from "./commands/timeout";
import * as serverCopyCommand from "./commands/serverCopy";
import * as serverTemplateCommand from "./commands/serverTemplate";

const commands = [
  setupCommand.data.toJSON(),
  announceCommand.data.toJSON(),
  warnCommand.data.toJSON(),
  warningsCommand.data.toJSON(),
  kickCommand.data.toJSON(),
  banCommand.data.toJSON(),
  automodCommand.data.toJSON(),
  timeoutCommand.data.toJSON(),
  serverCopyCommand.data.toJSON(),
  serverTemplateCommand.data.toJSON(),
];

const token = process.env.DISCORD_TOKEN!;
const clientId = process.env.CLIENT_ID!;
const guildId = process.env.GUILD_ID!;

if (!token || !clientId || !guildId) {
  console.error("DISCORD_TOKEN, CLIENT_ID, GUILD_ID를 .env에 먼저 채워주세요.");
  process.exit(1);
}

const rest = new REST({ version: "10" }).setToken(token);

(async () => {
  try {
    console.log("슬래시 명령어 등록 중...");
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log("✅ 슬래시 명령어 등록 완료 (서버 반영까지 몇 분 걸릴 수 있어요)");
  } catch (err) {
    console.error(err);
  }
})();
