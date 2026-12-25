# ChannelInsights

A [Vencord](https://vencord.dev) plugin. Detailed info about any Discord channel or thread: activity, access and permissions.

Right-click a channel or thread and pick **Channel Insights**.

🇧🇷 [Leia em português](#português)

## Features

- **General**: type, ID, creation date and age, category, last message (flagged when inactive for 6 months), last pin, slowmode, age restriction, voice bitrate, user limit and region, thread stats
- **Who has access**: public or private, how many roles can see it and talk in it, role and member overrides, whether it is synced with its category, and the non-admin roles that can see a private channel
- **Activity**: who is in a voice channel (muted, deafened, streaming, camera), and loaded threads
- **You here**: unread state, mentions and your permissions
- **Copy summary** and **Copy ID** buttons

> Role access is calculated from roles and overrides; per-member overrides are not counted.

## Installation

This is a third-party plugin, so Vencord has to be built from source ([official guide](https://docs.vencord.dev/installing/custom-plugins/)).

1. Install [Git](https://git-scm.com), [Node.js](https://nodejs.org) and pnpm (`npm i -g pnpm`).
2. Clone and set up Vencord:
   ```sh
   git clone https://github.com/Vendicated/Vencord
   cd Vencord
   pnpm install
   ```
3. Put this repository's files in `Vencord/src/userplugins/channelInsights/`.
4. Run `pnpm build`, then `pnpm inject`.
5. Restart Discord and turn the plugin on under Settings → Vencord → Plugins.

To update, replace the files, run `pnpm build` again and press Ctrl+R in Discord.

---

## Português

Plugin para o [Vencord](https://vencord.dev). Informações detalhadas de qualquer canal ou thread do Discord: atividade, acesso e permissões.

Clique com o botão direito em um canal ou thread e escolha **Channel Insights**.

### Instalação

Plugins de terceiros exigem o Vencord compilado a partir do código-fonte ([guia oficial](https://docs.vencord.dev/installing/custom-plugins/)).

1. Instale o [Git](https://git-scm.com), o [Node.js](https://nodejs.org) e o pnpm (`npm i -g pnpm`).
2. Baixe e prepare o Vencord:
   ```sh
   git clone https://github.com/Vendicated/Vencord
   cd Vencord
   pnpm install
   ```
3. Coloque os arquivos deste repositório em `Vencord/src/userplugins/channelInsights/`.
4. Rode `pnpm build` e depois `pnpm inject`.
5. Reinicie o Discord e ative o plugin em Configurações → Vencord → Plugins.

---

Part of the Insights series by **lucas.vmm**, with [ServerInsights](https://github.com/lvmmkkj/serverInsights), [ServerHealthCheck](https://github.com/lvmmkkj/serverHealthCheck), [UserInsights](https://github.com/lvmmkkj/userInsights), [ChannelInsights](https://github.com/lvmmkkj/channelInsights) and [ServerTimeline](https://github.com/lvmmkkj/serverTimeline).

Made with help from Claude Code. Licensed under [GPL-3.0](LICENSE).

---

<!-- assinatura -->
Feito por **Lucas Vinicius de Moura Medeiros** ([lvmmkkj](https://github.com/lvmmkkj) · yngs_ · yngskkj · yangss666 · lucas.vmm) · [yngs.dev](https://yngs.dev)
