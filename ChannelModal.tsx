/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { classNameFactory } from "@utils/css";
import { copyWithToast } from "@utils/discord";
import { Channel, RenderModalProps, Role } from "@vencord/discord-types";
import {
    ChannelStore,
    GuildRoleStore,
    Modal,
    openModal,
    PermissionsBits,
    PermissionStore,
    ReadStateStore,
    SnowflakeUtils,
    Timestamp,
    UserStore,
    VoiceStateStore
} from "@webpack/common";
import type { ReactNode } from "react";

const cl = classNameFactory("vc-ci-");

export function openChannelInsights(channel: Channel) {
    openModal(props => <ChannelModal channel={channel} modalProps={props} />);
}

// ───────────────────────── constants ─────────────────────────

const TYPES: Record<number, string> = {
    0: "Text", 2: "Voice", 4: "Category", 5: "Announcement", 10: "Announcement thread",
    11: "Public thread", 12: "Private thread", 13: "Stage", 14: "Directory", 15: "Forum", 16: "Media"
};
const VOICE_TYPES = new Set([2, 13]);
const THREAD_TYPES = new Set([10, 11, 12]);

// ───────────────────────── helpers ─────────────────────────

function duration(diff: number) {
    const days = Math.floor(diff / 86_400_000);
    if (days === 0) {
        const hours = Math.floor(diff / 3_600_000);
        return hours ? `${hours}h` : `${Math.max(1, Math.floor(diff / 60_000))} min`;
    }
    const years = Math.floor(days / 365);
    const months = Math.min(11, Math.floor((days % 365) / 30.44));
    const parts: string[] = [];
    if (years) parts.push(`${years}y`);
    if (months) parts.push(`${months}mo`);
    if (!years) parts.push(`${days % 30}d`);
    return parts.join(" ");
}

const ago = (ms: number) => `${duration(Date.now() - ms)} ago`;
const ts = (ms: number) => <Timestamp timestamp={new Date(ms)} />;
const has = (perms: bigint, bit: bigint) => (perms & bit) === bit;

function slowmode(seconds: number) {
    if (!seconds) return "Off";
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${seconds / 60} min`;
    return `${seconds / 3600}h`;
}

type Overwrites = Record<string, { id: string; type: number; allow: bigint; deny: bigint; }>;

function overwritesOf(channel: any): Overwrites {
    return channel?.permissionOverwrites ?? {};
}

/** What a member with only this role (plus @everyone) could do in the channel. */
function rolePermsInChannel(role: Role, everyone: Role | undefined, ow: Overwrites) {
    let perms = (everyone?.permissions ?? 0n) | role.permissions;
    if (has(perms, PermissionsBits.ADMINISTRATOR)) return -1n; // everything

    const apply = (o?: { allow: bigint; deny: bigint; }) => {
        if (o) perms = (perms & ~BigInt(o.deny)) | BigInt(o.allow);
    };
    apply(ow[role.guildId]);
    if (role.id !== role.guildId) apply(ow[role.id]);
    return perms;
}

function sameOverwrites(a: Overwrites, b: Overwrites) {
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every(k => b[k] && BigInt(a[k].allow) === BigInt(b[k].allow) && BigInt(a[k].deny) === BigInt(b[k].deny));
}

// ───────────────────────── UI pieces ─────────────────────────

function Section({ title, children }: { title: string; children: ReactNode; }) {
    return (
        <section className={cl("section")}>
            <h3 className={cl("section-title")}>{title}</h3>
            <div className={cl("grid")}>{children}</div>
        </section>
    );
}

function Field({ label, value, warn }: { label: string; value: ReactNode; warn?: boolean; }) {
    return (
        <div className={cl("field", { warn: !!warn })}>
            <span className={cl("label")}>{label}</span>
            <span className={cl("value")}>{value}</span>
        </div>
    );
}

function Chips({ title, items }: { title: string; items: ReactNode[]; }) {
    if (!items.length) return null;
    return (
        <section className={cl("section")}>
            <h3 className={cl("section-title")}>{title}</h3>
            <div className={cl("chips")}>{items}</div>
        </section>
    );
}

function RoleChip({ role }: { role: Role; }) {
    return (
        <span className={cl("chip", "role")} title={role.id}>
            <span className={cl("role-dot")} style={{ background: role.colorString ?? "var(--text-muted)" }} />
            {role.name}
        </span>
    );
}

// ───────────────────────── sections ─────────────────────────

function GeneralSection({ channel }: { channel: any; }) {
    const created = SnowflakeUtils.extractTimestamp(channel.id);
    const parent = channel.parent_id ? ChannelStore.getChannel(channel.parent_id) : null;
    const lastMessage = channel.lastMessageId ? SnowflakeUtils.extractTimestamp(channel.lastMessageId) : null;
    const lastPin = channel.lastPinTimestamp ? new Date(channel.lastPinTimestamp).getTime() : null;
    const isThread = THREAD_TYPES.has(channel.type);

    return (
        <Section title="General">
            <Field label="Type" value={TYPES[channel.type] ?? `Unknown (${channel.type})`} />
            <Field label="Channel ID" value={channel.id} />
            <Field label="Created" value={ts(created)} />
            <Field label="Age" value={duration(Date.now() - created)} />
            <Field label={isThread ? "Parent channel" : "Category"} value={parent ? parent.name : "-"} />
            <Field label="Last message" value={lastMessage ? ago(lastMessage) : "-"} warn={!!lastMessage && Date.now() - lastMessage > 180 * 86_400_000} />
            <Field label="Last pin" value={lastPin ? ago(lastPin) : "-"} />
            <Field label="Slowmode" value={slowmode(channel.rateLimitPerUser ?? 0)} />
            <Field label="Age-restricted" value={channel.nsfw ? "Yes 🔞" : "No"} />
            {VOICE_TYPES.has(channel.type) && <>
                <Field label="Bitrate" value={channel.bitrate ? `${channel.bitrate / 1000} kbps` : "-"} />
                <Field label="User limit" value={channel.userLimit ? channel.userLimit : "Unlimited"} />
                <Field label="Region" value={channel.rtcRegion ?? "Automatic"} />
            </>}
            {isThread && <>
                <Field label="Messages" value={channel.messageCount?.toLocaleString() ?? "-"} />
                <Field label="Members" value={channel.memberCount?.toLocaleString() ?? "-"} />
                <Field label="Archived" value={channel.threadMetadata?.archived ? "Yes" : "No"} />
                <Field label="Locked" value={channel.threadMetadata?.locked ? "Yes" : "No"} />
            </>}
            {!isThread && channel.defaultAutoArchiveDuration && <Field label="Threads auto-archive" value={duration(channel.defaultAutoArchiveDuration * 60_000)} />}
        </Section>
    );
}

function AccessSection({ channel }: { channel: any; }) {
    const roles = GuildRoleStore.getSortedRoles(channel.guild_id);
    const everyone = roles.find(r => r.id === channel.guild_id);
    // threads use their parent channel's permissions
    const permSource = THREAD_TYPES.has(channel.type) && channel.parent_id ? ChannelStore.getChannel(channel.parent_id) : channel;
    const ow = overwritesOf(permSource);
    const P = PermissionsBits;

    const canView: Role[] = [];
    const canSend: Role[] = [];
    for (const role of roles) {
        const perms = rolePermsInChannel(role, everyone, ow);
        const view = perms === -1n || has(perms, P.VIEW_CHANNEL);
        if (!view) continue;
        canView.push(role);
        const sendBit = VOICE_TYPES.has(channel.type) ? P.CONNECT : P.SEND_MESSAGES;
        if (perms === -1n || has(perms, sendBit)) canSend.push(role);
    }

    const everyoneView = !!everyone && canView.includes(everyone);
    const owList = Object.values(ow);
    const parent = permSource?.parent_id ? ChannelStore.getChannel(permSource.parent_id) : null;
    const synced = parent ? sameOverwrites(ow, overwritesOf(parent)) : null;
    const nonAdminViewers = canView.filter(r => !has(r.permissions, P.ADMINISTRATOR) && r.id !== channel.guild_id);

    return (
        <>
            <Section title="Who has access">
                <Field label="Visibility" value={everyoneView ? "🌐 Public (everyone)" : "🔒 Private"} />
                <Field label="Roles that can see it" value={`${canView.length} / ${roles.length}`} />
                <Field label={VOICE_TYPES.has(channel.type) ? "Roles that can join" : "Roles that can talk"} value={`${canSend.length} / ${roles.length}`} />
                <Field label="Read-only for @everyone" value={everyoneView && everyone && !canSend.includes(everyone) ? "Yes" : "No"} />
                <Field label="Role overrides" value={owList.filter(o => o.type === 0).length} />
                <Field label="Member overrides" value={owList.filter(o => o.type === 1).length} />
                <Field label="Synced with category" value={synced == null ? "No category" : synced ? "Yes" : "No"} />
            </Section>
            {!everyoneView && <Chips title="Roles that can see it (excluding admins)" items={nonAdminViewers.map(r => <RoleChip key={r.id} role={r} />)} />}
        </>
    );
}

function YouSection({ channel }: { channel: any; }) {
    const P = PermissionsBits;
    const mine = ([
        ["View", P.VIEW_CHANNEL],
        ["Send messages", P.SEND_MESSAGES],
        ["Attach files", P.ATTACH_FILES],
        ["Embed links", P.EMBED_LINKS],
        ["Add reactions", P.ADD_REACTIONS],
        ["Mention @everyone", P.MENTION_EVERYONE],
        ["Manage messages", P.MANAGE_MESSAGES],
        ["Manage channel", P.MANAGE_CHANNELS],
        ["Connect", P.CONNECT],
        ["Speak", P.SPEAK],
        ["Stream", P.STREAM]
    ] as const).filter(([, bit]) => PermissionStore.can(bit, channel)).map(([name]) => name);

    const mentions = ReadStateStore.getMentionCount(channel.id);
    const unread = ReadStateStore.hasUnread(channel.id);

    return (
        <>
            <Section title="You here">
                <Field label="Unread" value={unread ? "Yes" : "No"} />
                <Field label="Mentions" value={mentions} />
            </Section>
            <Chips title="Your permissions" items={mine.map(p => <span key={p} className={cl("chip")}>{p}</span>)} />
        </>
    );
}

function ActivitySection({ channel }: { channel: any; }) {
    if (VOICE_TYPES.has(channel.type)) {
        const states = Object.values(VoiceStateStore.getVoiceStatesForChannel(channel.id) ?? {});
        const names = states.map(s => UserStore.getUser(s.userId)?.username ?? s.userId);
        return (
            <>
                <Section title="Voice">
                    <Field label="Connected now" value={states.length} />
                    <Field label="Muted / deafened" value={`${states.filter((s: any) => s.selfMute || s.mute).length} / ${states.filter((s: any) => s.selfDeaf || s.deaf).length}`} />
                    <Field label="Streaming" value={states.filter((s: any) => s.selfStream).length} />
                    <Field label="Camera on" value={states.filter((s: any) => s.selfVideo).length} />
                </Section>
                <Chips title="In the call" items={names.map(n => <span key={n} className={cl("chip")}>{n}</span>)} />
            </>
        );
    }

    if (THREAD_TYPES.has(channel.type) || channel.type === 4) return null;
    const threads = ChannelStore.getAllThreadsForParent(channel.id) ?? [];
    if (!threads.length) return null;
    const active = threads.filter((t: any) => !t.threadMetadata?.archived);

    return (
        <Section title="Threads (loaded)">
            <Field label="Threads" value={threads.length} />
            <Field label="Active" value={active.length} />
            <Field label="Archived" value={threads.length - active.length} />
        </Section>
    );
}

// ───────────────────────── modal ─────────────────────────

function buildSummary(channel: any) {
    const created = SnowflakeUtils.extractTimestamp(channel.id);
    return [
        `<#${channel.id}> (${TYPES[channel.type] ?? "Channel"} · ${channel.id})`,
        `Created <t:${Math.floor(created / 1000)}:D> (<t:${Math.floor(created / 1000)}:R>)`,
        channel.topic ? `Topic: ${channel.topic}` : null,
        `Slowmode: ${slowmode(channel.rateLimitPerUser ?? 0)}`
    ].filter(Boolean).join("\n");
}

function ChannelModal({ channel, modalProps }: { channel: Channel; modalProps: RenderModalProps; }) {
    const c = channel as any;
    const icon = VOICE_TYPES.has(c.type) ? "🔊" : c.type === 4 ? "📁" : c.type === 15 ? "💬" : "#";

    return (
        <Modal
            {...modalProps}
            size="lg"
            title={`${icon} ${channel.name}`}
            subtitle={c.topic || undefined}
            actions={[
                { text: "Copy summary", variant: "secondary", onClick: () => copyWithToast(buildSummary(c), "Summary copied!") },
                { text: "Copy ID", variant: "secondary", onClick: () => copyWithToast(channel.id, "Channel ID copied!") },
                { text: "Close", variant: "primary", onClick: modalProps.onClose }
            ]}
        >
            <div className={cl("content")}>
                <GeneralSection channel={c} />
                <AccessSection channel={c} />
                <ActivitySection channel={c} />
                <YouSection channel={c} />
                <p className={cl("note")}>Role access is calculated from roles and overrides; per-member overrides are not included.</p>
            </div>
        </Modal>
    );
}
