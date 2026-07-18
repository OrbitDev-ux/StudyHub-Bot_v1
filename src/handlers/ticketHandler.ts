import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ButtonInteraction,
  ChannelType,
  EmbedBuilder,
  PermissionsBitField,
  TextChannel,
} from "discord.js";
import { ROLE_DEFS, TICKET_CATEGORIES } from "../config";
import { TICKET_BUTTON_PREFIX, TICKET_CLOSE_BUTTON_ID } from "../panels/ticketPanel";
import { findChannelByKey } from "../utils/setupGuild";

function sanitize(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9가-힣]/g, "-").slice(0, 20);
}

export async function handleTicketOpen(interaction: ButtonInteraction) {
  const guild = interaction.guild!;
  const catId = interaction.customId.replace(TICKET_BUTTON_PREFIX, "");
  const catDef = TICKET_CATEGORIES.find((c) => c.id === catId);
  if (!catDef) return;

  const adminRole = guild.roles.cache.find((r) => r.name === ROLE_DEFS.find((d) => d.key === "admin")!.name);
  const modRole = guild.roles.cache.find((r) => r.name === ROLE_DEFS.find((d) => d.key === "moderator")!.name);
  const supportRole = guild.roles.cache.find((r) => r.name === ROLE_DEFS.find((d) => d.key === "support")!.name);

  const existing = guild.channels.cache.find(
    (c) => c.name === `ticket-${sanitize(interaction.user.username)}` && c.type === ChannelType.GuildText
  );
  if (existing) {
    await interaction.reply({ content: `이미 열려있는 문의가 있어요: <#${existing.id}>`, ephemeral: true });
    return;
  }

  const parent = interaction.channel && "parentId" in interaction.channel ? interaction.channel.parentId : null;

  const overwrites = [
    { id: guild.roles.everyone.id, deny: [PermissionsBitField.Flags.ViewChannel] },
    {
      id: interaction.user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    },
  ];
  if (adminRole) overwrites.push({ id: adminRole.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] });
  if (modRole) overwrites.push({ id: modRole.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] });
  if (supportRole) overwrites.push({ id: supportRole.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] });

  const ticketChannel = await guild.channels.create({
    name: `ticket-${sanitize(interaction.user.username)}`,
    type: ChannelType.GuildText,
    parent: parent ?? undefined,
    permissionOverwrites: overwrites as any,
    reason: `${interaction.user.tag}의 티켓 (${catDef.label})`,
  });

  const embed = new EmbedBuilder()
    .setTitle(`${catDef.emoji} ${catDef.label} 문의`)
    .setDescription(`${interaction.user}님, 문의 내용을 자세히 남겨주세요. 운영진이 확인 후 답변드려요.`)
    .setColor(0x1abc9c)
    .setTimestamp();

  const closeRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(TICKET_CLOSE_BUTTON_ID)
      .setLabel("닫기")
      .setEmoji("🔒")
      .setStyle(ButtonStyle.Danger)
  );

  const pingRoles = [adminRole, catDef.id === "payment" ? adminRole : supportRole]
    .filter(Boolean)
    .map((r) => `<@&${r!.id}>`)
    .filter((v, i, a) => a.indexOf(v) === i)
    .join(" ");

  await ticketChannel.send({ content: pingRoles || undefined, embeds: [embed], components: [closeRow] });
  await interaction.reply({ content: `문의 채널이 생성됐어요: <#${ticketChannel.id}>`, ephemeral: true });
}

export async function handleTicketClose(interaction: ButtonInteraction) {
  const channel = interaction.channel as TextChannel;
  const guild = interaction.guild!;

  await interaction.reply({ content: "🔒 5초 후 티켓이 종료되고 기록이 저장됩니다..." });

  const messages = await channel.messages.fetch({ limit: 100 });
  const transcript = [...messages.values()]
    .reverse()
    .map((m) => `[${m.createdAt.toLocaleString("ko-KR")}] ${m.author.tag}: ${m.content || "(첨부/임베드)"}`)
    .join("\n")
    .slice(0, 3800);

  const archiveChannel = findChannelByKey(guild, "ticket-archive") as TextChannel | null;
  if (archiveChannel) {
    const embed = new EmbedBuilder()
      .setTitle(`🎟️ 종료된 티켓: ${channel.name}`)
      .setDescription("```" + (transcript || "(대화 없음)") + "```")
      .setColor(0x95a5a6)
      .setTimestamp();
    await archiveChannel.send({ embeds: [embed] });
  }

  setTimeout(() => {
    channel.delete("티켓 종료").catch(() => {});
  }, 5000);
}
