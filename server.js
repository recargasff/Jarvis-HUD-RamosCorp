const express = require('express');
const path = require('path');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ruta principal para procesar la voz premium de ElevenLabs
app.post('/api/speak', async (req, res) => {
    try {
        const { text, userApiKey } = req.body;
        
        // Estrategia de seguridad ejecutiva: Usa la clave manual del HUD o la del sistema
        const activeKey = userApiKey || process.env.ELEVENLABS_API_KEY || "sk_72e4ce7bbe53e8dc492235024978577d614830ec9b8bb2be";
        const voiceId = "jfIS2w2yJi0grJZPyEsk"; // Su ID verificado con j minúscula

        if (!activeKey) {
            return res.status(400).json({ error: "Falta la API Key de ElevenLabs." });
        }

        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'xi-api-key': activeKey
            },
            body: JSON.stringify({
                text: text,
                model_id: "eleven_multilingual_v2",
                voice_settings: { stability: 0.5, similarity_boost: 0.75 }
            })
        });

        if (!response.ok) {
            const errData = await response.json();
            return res.status(response.status).json({ error: errData.detail?.status || "Error en ElevenLabs" });
        }

        // Transmitir el flujo de audio directamente al HUD del teléfono
        res.setHeader('Content-Type', 'audio/mpeg');
        response.body.pipe(res);

    } catch (error) {
        console.error("Error en servidor:", error);
        res.status(500).json({ error: "Error interno del servidor de Ramos Corp" });
    }
});

// Telemetría en vivo para Caracas
app.get('/api/telemetry', (req, res) => {
    res.json({
        location: "Caracas, VE",
        accessTier: "Ejecutivo • Propietario for Señor Ramos",
        systemStatus: "ONLINE",
        coreVersion: "v3.1.0"
    });
});

app.listen(PORT, () => {
    console.log(`[RAMOS CORP OS] Servidor activo en puerto ${PORT}`);
});
