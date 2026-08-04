require("dotenv").config();

const express = require("express");
const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder
} = require("discord.js");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// --------------------
// Phone data
// --------------------

let phone = {
    online: false,
    battery: 0,
    charging: false,
    wifi: false,
    screen: false,
    lastSeen: null
};

// --------------------
// API
// --------------------

app.post("/heartbeat", (req, res) => {

    phone.online = true;
    phone.lastSeen = new Date();

    if (req.body.battery !== undefined)
        phone.battery = req.body.battery;

    if (req.body.charging !== undefined)
        phone.charging = req.body.charging;

    if (req.body.wifi !== undefined)
        phone.wifi = req.body.wifi;

    if (req.body.screen !== undefined)
        phone.screen = req.body.screen;

    res.json({
        success: true
    });

});

app.get("/", (req, res) => {
    res.send("RemoteM Bot Online");
});

app.listen(PORT, () => {
    console.log("HTTP Server running on port " + PORT);
});

// --------------------
// Discord
// --------------------

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds
    ]
});

client.once("clientReady", async () => {

    console.log(`Logged in as ${client.user.tag}`);

    const commands = [

        new SlashCommandBuilder()
            .setName("ping")
            .setDescription("Check phone status.")
            .toJSON(),

        new SlashCommandBuilder()
            .setName("status")
            .setDescription("Phone status.")
            .toJSON()

    ];

    const rest = new REST({
        version: "10"
    }).setToken(process.env.DISCORD_TOKEN);

    await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        {
            body: commands
        }
    );

    console.log("Commands registered.");

});

client.on("interactionCreate", async interaction => {

    if (!interaction.isChatInputCommand())
        return;

    if (interaction.commandName === "ping") {

        await interaction.reply(
            phone.online
                ? "🟢 Phone Online"
                : "🔴 Phone Offline"
        );

    }

    if (interaction.commandName === "status") {

        if (!phone.online) {

            await interaction.reply("🔴 Phone Offline");
            return;

        }

        await interaction.reply(
`📱 RemoteM

🔋 Battery: ${phone.battery}%
⚡ Charging: ${phone.charging ? "Yes" : "No"}
📶 WiFi: ${phone.wifi ? "Connected" : "Disconnected"}
📺 Screen: ${phone.screen ? "On" : "Off"}`
        );

    }

});

client.login(process.env.DISCORD_TOKEN);