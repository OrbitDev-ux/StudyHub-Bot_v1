import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { getWarnings } from "../utils/warnings";

export const data = new SlashCommandBuilder()
  .setName("warnings")
  .setDescription("유저의 경고 내역을 조회합니다 (모더레이터 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option.setName("유저").setDescription("조회할 유저").setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const target = interaction.options.getUser("유저", true);
  const warnings = getWarnings(guild.id, target.id);

  if (warnings.length === 0) {
    await interaction.reply({ content: `${target.tag} 님은 경고 내역이 없어요.`, ephemeral: true });
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle(`⚠️ ${target.tag} 경고 내역 (${warnings.length}회)`)
    .setColor(0xf39c12)
    .setDescription(
      warnings
        .map(
          (w, i) =>
            `**${i + 1}.** ${w.reason}\n> 집행: <@${w.moderatorId}> · <t:${Math.floor(
              w.timestamp / 1000
            )}:R>`
        )
        .join("\n\n")
    );

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
