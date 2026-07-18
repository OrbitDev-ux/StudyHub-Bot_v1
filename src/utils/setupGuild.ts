import {
  Guild,
  PermissionsBitField,
  OverwriteResolvable,
  ChannelType,
  Role,
} from "discord.js";
import { CATEGORY_DEFS, ROLE_DEFS, RoleKey, SUPPORT_EXTRA_CHANNEL_KEYS } from "../config";

export type RoleMap = Record<RoleKey, Role>;

/**
 * ROLE_DEFS에 정의된 역할이 서버에 없으면 생성하고, 있으면 재사용합니다.
 * 여러 번 실행해도 중복 생성되지 않습니다 (이름 기준 매칭).
 */
export async function ensureRoles(guild: Guild): Promise<RoleMap> {
  const existing = await guild.roles.fetch();
  const map = {} as RoleMap;

  for (const def of ROLE_DEFS) {
    let role = existing.find((r) => r.name === def.name);
    if (!role) {
      role = await guild.roles.create({
        name: def.name,
        color: def.color,
        hoist: def.hoist,
        permissions: new PermissionsBitField(def.permissions as any),
        reason: "StudyHub 서버 초기 세팅",
      });
      console.log(`역할 생성: ${def.name}`);
    }
    map[def.key] = role;
  }
  return map;
}

/**
 * CATEGORY_DEFS에 정의된 카테고리/채널이 없으면 생성합니다.
 * 카테고리별 access 목록을 기준으로 채널 권한(누가 볼 수 있는지)을 설정합니다.
 */
export async function ensureChannels(guild: Guild, roles: RoleMap) {
  const existingChannels = await guild.channels.fetch();
  const supportRole = roles["support"];

  for (const cat of CATEGORY_DEFS) {
    let category = existingChannels.find(
      (c) => c?.type === ChannelType.GuildCategory && c.name === cat.name
    );

    const overwrites: OverwriteResolvable[] = [
      { id: guild.roles.everyone.id, deny: [PermissionsBitField.Flags.ViewChannel] },
    ];
    for (const accessKey of cat.access) {
      if (accessKey === "everyone") {
        overwrites[0] = {
          id: guild.roles.everyone.id,
          allow: [PermissionsBitField.Flags.ViewChannel],
        };
      } else {
        overwrites.push({
          id: roles[accessKey].id,
          allow: [PermissionsBitField.Flags.ViewChannel],
        });
      }
    }
    // 관리자 전용 카테고리는 Support에게 별도로 티켓-현황만 열어줄 것이므로
    // 여기서는 카테고리 자체엔 Support를 추가하지 않음 (채널 단위에서 처리)

    if (!category) {
      category = await guild.channels.create({
        name: cat.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites: overwrites,
        reason: "StudyHub 서버 초기 세팅",
      });
      console.log(`카테고리 생성: ${cat.name}`);
    }

    for (const chDef of cat.channels) {
      const already = existingChannels.find(
        (c) => c?.parentId === category!.id && c.name === chDef.name
      );
      if (already) continue;

      const chOverwrites: OverwriteResolvable[] = [...overwrites];

      // readonly 채널(공지, 규칙, 인증, 패치노트, 로그 등)은 일반 유저 메시지 작성 금지
      if ("readonly" in chDef && chDef.readonly) {
        chOverwrites.push({
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.SendMessages],
        });
      }

      // 관리자 전용 카테고리의 티켓-현황 채널만 Support에게도 공개
      if (cat.key === "admin-only" && SUPPORT_EXTRA_CHANNEL_KEYS.includes(chDef.key)) {
        chOverwrites.push({
          id: supportRole.id,
          allow: [PermissionsBitField.Flags.ViewChannel],
          deny: [PermissionsBitField.Flags.SendMessages],
        });
      }

      const created = await guild.channels.create({
        name: chDef.name,
        type: chDef.type,
        parent: category.id,
        permissionOverwrites: chOverwrites,
        reason: "StudyHub 서버 초기 세팅",
      });
      console.log(`채널 생성: ${chDef.name}`);

      // 새로 만든 채널 참조를 캐시에 추가 (같은 실행 중 중복 생성 방지)
      existingChannels.set(created.id, created as any);
    }
  }
}

/** 채널 key로 실제 채널을 찾는 헬퍼 (이름의 emoji│ 부분까지 포함해 매칭) */
export function findChannelByKey(guild: Guild, key: string) {
  for (const cat of CATEGORY_DEFS) {
    const chDef = cat.channels.find((c) => c.key === key);
    if (chDef) {
      return guild.channels.cache.find((c) => c.name === chDef.name) ?? null;
    }
  }
  return null;
}
