/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import definePlugin from "@utils/types";
import { Channel } from "@vencord/discord-types";
import { Menu } from "@webpack/common";

import { openChannelInsights } from "./ChannelModal";

export const AUTHOR = { name: "lucas.vmm", id: 418195992605884427n };

const patch: NavContextMenuPatchCallback = (children, { channel }: { channel?: Channel; }) => {
    if (!channel?.guild_id) return;

    children.push(
        <Menu.MenuItem
            id="vc-channel-insights"
            label="Channel Insights"
            action={() => openChannelInsights(channel)}
        />
    );
};

export default definePlugin({
    name: "ChannelInsights",
    description: "Detailed channel info: age, activity, slowmode, who can see and talk in it, permission overrides, threads and voice users.",
    tags: ["Servers", "Utility"],
    authors: [AUTHOR],
    searchTerms: ["channel", "info", "permissions", "stats"],

    contextMenus: {
        "channel-context": patch,
        "thread-context": patch
    }
});
