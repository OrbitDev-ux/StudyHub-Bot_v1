import "dotenv/config";
import { Client, GatewayIntentBits, Partials } from "discord.js";
import { onReady } from "./events/ready";
import { onGuildMemberAdd } from "./events/guildMemberAdd";
import { onGuildMemberRemove } from "./events/guildMemberRemove";
import { onInteractionCreate } from "./events/interactionCreate";
import { onMessageCreate } from "./events/messageCreate";

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("DISCORD_TOKEN이 .env에 없어요. .env.example을 참고해서 .env를 만들어주세요.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // 입장/퇴장 감지에 필요 (개발자 포털에서 Server Members Intent 켜야 함)
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessages, // 오토모더(금지어/도배 감지)에 필요
    GatewayIntentBits.MessageContent, // 메시지 내용 검사에 필요 (개발자 포털에서 Message Content Intent 켜야 함)
  ],
  partials: [Partials.GuildMember],
});

client.once("ready", (c) => onReady(c));
client.on("guildMemberAdd", (member) => onGuildMemberAdd(member));
client.on("guildMemberRemove", (member) => onGuildMemberRemove(member));
client.on("interactionCreate", (interaction) => onInteractionCreate(interaction));
client.on("messageCreate", (message) => onMessageCreate(message).catch((err) => console.error("메시지 처리 중 오류:", err)));

client.login(token);
