const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  PermissionsBitField,
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// =========================
// 🔐 IDS
// =========================
const CARGO_PERMITIDO = "1510756522328592585";

// =========================
// 🧠 SISTEMAS
// =========================
let filaNormal = [];
let filaInfinito = [];
let suporteTicket = {};
let suporte1v1 = {};

// =========================
// 🚀 BOT ONLINE
// =========================
client.once("ready", () => {
  console.log(`🔥 BOT ONLINE: ${client.user.tag}`);
});

// =========================
// ⚡ INTERAÇÕES
// =========================
client.on("interactionCreate", async (interaction) => {
  if (!interaction.member) return;

  const member = interaction.member;

  // =========================
  // ⚔️ 1V1 PAINEL
  // =========================
  if (interaction.commandName === "1v1") {
    const embed = new EmbedBuilder()
      .setTitle("⚔️ 1V1 COMPETITIVO")
      .setDescription("Escolha o modo ou saia da fila:")
      .setColor("Red");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("fila_normal")
        .setLabel("🧊 Normal")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId("fila_infinito")
        .setLabel("❄️ Infinito")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId("sair_fila")
        .setLabel("🚪 Sair da Fila")
        .setStyle(ButtonStyle.Danger)
    );

    return interaction.reply({
      embeds: [embed],
      components: [row],
    });
  }

  // =========================
  // 🧊 FILA NORMAL
  // =========================
  if (interaction.customId === "fila_normal") {
    if (filaNormal.includes(interaction.user.id)) {
      return interaction.reply({ content: "⚠️ Já está na fila!", ephemeral: true });
    }

    filaNormal.push(interaction.user.id);

    if (filaNormal.length >= 2) {
      const p1 = filaNormal.shift();
      const p2 = filaNormal.shift();
      criarPartida(interaction, p1, p2, "🧊 Gelo Normal");
    }

    return interaction.reply({ content: "⏳ Entrou na fila Normal", ephemeral: true });
  }

  // =========================
  // ❄️ FILA INFINITO
  // =========================
  if (interaction.customId === "fila_infinito") {
    if (filaInfinito.includes(interaction.user.id)) {
      return interaction.reply({ content: "⚠️ Já está na fila!", ephemeral: true });
    }

    filaInfinito.push(interaction.user.id);

    if (filaInfinito.length >= 2) {
      const p1 = filaInfinito.shift();
      const p2 = filaInfinito.shift();
      criarPartida(interaction, p1, p2, "❄️ Gelo Infinito");
    }

    return interaction.reply({ content: "⏳ Entrou na fila Infinito", ephemeral: true });
  }

  // =========================
  // 🚪 SAIR DA FILA
  // =========================
  if (interaction.customId === "sair_fila") {
    const id = interaction.user.id;

    filaNormal = filaNormal.filter((u) => u !== id);
    filaInfinito = filaInfinito.filter((u) => u !== id);

    return interaction.reply({
      content: "🚪 Você saiu da fila do 1v1.",
      ephemeral: true,
    });
  }

  // =========================
  // 🎫 ABRIR TICKET
  // =========================
  if (interaction.commandName === "ticket") {
    const embed = new EmbedBuilder()
      .setTitle("🎫 SUPORTE ORG FIRE")
      .setDescription("Clique para abrir ticket")
      .setColor("Blue");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("abrir_ticket")
        .setLabel("🎫 Abrir Ticket")
        .setStyle(ButtonStyle.Success)
    );

    return interaction.reply({ embeds: [embed], components: [row] });
  }

  // =========================
  // 🎫 CRIAR TICKET
  // =========================
  if (interaction.customId === "abrir_ticket") {
    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: interaction.user.id,
          allow: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: CARGO_PERMITIDO,
          allow: [PermissionsBitField.Flags.ViewChannel],
        },
      ],
    });

    const embed = new EmbedBuilder()
      .setTitle("🎫 TICKET ABERTO")
      .setDescription(`👤 ${interaction.user}`)
      .setColor("Blue");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("assumir_ticket")
        .setLabel("🛠️ Assumir")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId("sair_ticket")
        .setLabel("🚪 Sair")
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId("substituir_ticket")
        .setLabel("🔄 Substituir")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId("fechar_ticket")
        .setLabel("🔒 Fechar")
        .setStyle(ButtonStyle.Danger)
    );

    await channel.send({ embeds: [embed], components: [row] });

    return interaction.reply({
      content: `🎫 Criado: ${channel}`,
      ephemeral: true,
    });
  }

  // =========================
  // 🛠️ TICKET ASSUMIR
  // =========================
  if (interaction.customId === "assumir_ticket") {
    if (!member.roles.cache.has(CARGO_PERMITIDO)) {
      return interaction.reply({ content: "❌ Sem permissão", ephemeral: true });
    }

    suporteTicket[interaction.channel.id] = interaction.user.id;

    await interaction.channel.send(`🛠️ ${interaction.user} assumiu o ticket`);

    return interaction.reply({ content: "✔ OK", ephemeral: true });
  }

  // =========================
  // 🚪 TICKET SAIR
  // =========================
  if (interaction.customId === "sair_ticket") {
    if (!member.roles.cache.has(CARGO_PERMITIDO)) {
      return interaction.reply({ content: "❌ Sem permissão", ephemeral: true });
    }

    suporteTicket[interaction.channel.id] = null;

    await interaction.channel.send("🚪 Suporte saiu do ticket");

    return interaction.reply({ content: "✔ Saiu", ephemeral: true });
  }

  // =========================
  // 🔄 SUBSTITUIR
  // =========================
  if (interaction.customId === "substituir_ticket") {
    if (!member.roles.cache.has(CARGO_PERMITIDO)) {
      return interaction.reply({ content: "❌ Sem permissão", ephemeral: true });
    }

    const antigo = suporteTicket[interaction.channel.id];
    suporteTicket[interaction.channel.id] = interaction.user.id;

    await interaction.channel.send(
      `🔄 Substituído!\n👤 Antigo: <@${antigo}>\n👤 Novo: ${interaction.user}`
    );

    return interaction.reply({ content: "✔ OK", ephemeral: true });
  }

  // =========================
  // 🔒 FECHAR TICKET
  // =========================
  if (interaction.customId === "fechar_ticket") {
    if (!member.roles.cache.has(CARGO_PERMITIDO)) {
      return interaction.reply({ content: "❌ Sem permissão", ephemeral: true });
    }

    return interaction.channel.delete();
  }
});

// =========================
// ⚔️ CRIAR PARTIDA 1V1
// =========================
async function criarPartida(interaction, p1, p2, modo) {
  const channel = await interaction.guild.channels.create({
    name: `1v1-${Date.now()}`,
    type: ChannelType.GuildText,
    permissionOverwrites: [
      { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
      { id: p1, allow: [PermissionsBitField.Flags.ViewChannel] },
      { id: p2, allow: [PermissionsBitField.Flags.ViewChannel] },
      { id: CARGO_PERMITIDO, allow: [PermissionsBitField.Flags.ViewChannel] },
    ],
  });

  const embed = new EmbedBuilder()
    .setTitle("⚔️ MATCH ENCONTRADO")
    .setDescription(`${modo}\n\n<@${p1}> VS <@${p2}>`)
    .setColor("Red");

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("assumir_1v1")
      .setLabel("🛠️ Assumir")
      .setStyle(ButtonStyle.Success)
  );

  channel.send({ embeds: [embed], components: [row] });
}

// =========================
// 🔥 LOGIN (SEGURADO)
// =========================
client.login(process.env.TOKEN);
