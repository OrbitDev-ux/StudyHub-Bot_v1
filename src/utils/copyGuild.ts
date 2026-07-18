import {
  CategoryChannel,
  ChannelType,
  Guild,
  NonThreadGuildBasedChannel,
  OverwriteResolvable,
  OverwriteType,
  PermissionsBitField,
  Role,
} from "discord.js";

export interface CopyResult {
  rolesCreated: number;
  categoriesCreated: number;
  channelsCreated: number;
}

/**
 * source 서버의 역할/카테고리/채널 구조를 target 서버에 복제합니다.
 * 이름이 이미 같은 역할/채널이 있으면 건너뛰므로 여러 번 실행해도 중복 생성되지 않습니다.
 * 유저별(멤버) 권한 오버라이트는 서버가 다르면 의미가 없으므로 복사하지 않고, 역할 기준 권한만 복사합니다.
 */
export async function copyGuildStructure(source: Guild, target: Guild): Promise<CopyResult> {
  const result: CopyResult = { rolesCreated: 0, categoriesCreated: 0, channelsCreated: 0 };

  const sourceRoles = await source.roles.fetch();
  const targetRoles = await target.roles.fetch();

  const roleMap = new Map<string, Role>();
  roleMap.set(source.roles.everyone.id, target.roles.everyone);

  const rolesToCopy = [...sourceRoles.values()]
    .filter((r) => r.id !== source.roles.everyone.id && !r.managed)
    .sort((a, b) => a.position - b.position);

  for (const role of rolesToCopy) {
    let targetRole = targetRoles.find((r) => r.name === role.name);
    if (!targetRole) {
      targetRole = await target.roles.create({
        name: role.name,
        color: role.color,
        hoist: role.hoist,
        mentionable: role.mentionable,
        permissions: new PermissionsBitField(role.permissions.bitfield),
        reason: "서버 복사",
      });
      result.rolesCreated += 1;
      targetRoles.set(targetRole.id, targetRole);
    }
    roleMap.set(role.id, targetRole);
  }

  function mapOverwrites(channel: NonThreadGuildBasedChannel): OverwriteResolvable[] {
    const overwrites: OverwriteResolvable[] = [];
    for (const ow of channel.permissionOverwrites.cache.values()) {
      if (ow.type !== OverwriteType.Role) continue; // 멤버별 오버라이트는 서버가 달라 제외
      const targetRole = roleMap.get(ow.id);
      if (!targetRole) continue;
      overwrites.push({ id: targetRole.id, allow: ow.allow.bitfield, deny: ow.deny.bitfield });
    }
    return overwrites;
  }

  const sourceChannelsRaw = await source.channels.fetch();
  const sourceChannels = [...sourceChannelsRaw.values()].filter(
    (c): c is NonThreadGuildBasedChannel => c !== null
  );
  const targetChannels = await target.channels.fetch();

  const categories = sourceChannels
    .filter((c): c is CategoryChannel => c.type === ChannelType.GuildCategory)
    .sort((a, b) => a.position - b.position);

  const categoryMap = new Map<string, string>();

  for (const category of categories) {
    let targetCategory = targetChannels.find(
      (c): c is CategoryChannel => c?.type === ChannelType.GuildCategory && c.name === category.name
    );
    if (!targetCategory) {
      targetCategory = await target.channels.create({
        name: category.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites: mapOverwrites(category),
        reason: "서버 복사",
      });
      result.categoriesCreated += 1;
      targetChannels.set(targetCategory.id, targetCategory);
    }
    categoryMap.set(category.id, targetCategory.id);
  }

  const otherChannels = sourceChannels
    .filter((c) => c.type !== ChannelType.GuildCategory)
    .sort((a, b) => a.position - b.position);

  for (const channel of otherChannels) {
    const targetParentId = channel.parentId ? categoryMap.get(channel.parentId) ?? null : null;
    const already = targetChannels.find(
      (c) => c !== null && c.name === channel.name && (c.parentId ?? null) === targetParentId
    );
    if (already) continue;

    const baseOptions = {
      name: channel.name,
      parent: targetParentId ?? undefined,
      permissionOverwrites: mapOverwrites(channel),
      reason: "서버 복사",
    };

    if (channel.type === ChannelType.GuildVoice) {
      await target.channels.create({
        ...baseOptions,
        type: ChannelType.GuildVoice,
        bitrate: channel.bitrate,
        userLimit: channel.userLimit,
      });
    } else if (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) {
      await target.channels.create({
        ...baseOptions,
        type: channel.type,
        topic: channel.topic ?? undefined,
        nsfw: channel.nsfw,
      });
    } else {
      continue; // 스테이지/포럼 등 그 외 채널 타입은 복사 범위에서 제외
    }
    result.channelsCreated += 1;
  }

  return result;
}
