// Configuración de Supabase para Granex
const SUPABASE_URL = 'https://ixgthewulkrsczgxkwe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_BNg-zYtH-B8pQWWRuPG2CA_W4GgOTKO'; // Tu publishable key completa

// Inicializar cliente de Supabase
const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener('DOMContentLoaded', () => {
    // 1. Fecha actual en la sección de noticias
    const dateElement = document.getElementById('currentDate');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    
    if (dateElement) {
        dateElement.textContent = today.toLocaleDateString('es-ES', options);
    }

    // 2. Botón principal de descarga
    const downloadBtn = document.getElementById('downloadBtn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            alert('🚀 ¡Gracias por tu interés en Granex! La versión para Android e iOS estará disponible muy pronto.');
        });
    }

    // 3. Calculadora de Granos (Pizarra de Rosario)
    const grainSelect = document.getElementById('grainSelect');
    const tonAmount = document.getElementById('tonAmount');
    const dollarRate = document.getElementById('dollarRate');

    if (grainSelect && tonAmount && dollarRate) {
        grainSelect.addEventListener('change', calculateGrain);
        tonAmount.addEventListener('input', calculateGrain);
        dollarRate.addEventListener('input', calculateGrain);
    }
});

function calculateGrain() {
    const pricePerTonUSD = parseFloat(document.getElementById('grainSelect').value) || 0;
    const tons = parseFloat(document.getElementById('tonAmount').value) || 0;
    const arsRate = parseFloat(document.getElementById('dollarRate').value) || 0;

    const totalUSD = pricePerTonUSD * tons;
    const totalARS = totalUSD * arsRate;

    document.getElementById('resUSD').textContent = `US$ ${totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('resARS').textContent = `$ ${totalARS.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// 4. Lógica del Chat Flotante Agro-AI + Guardado en la tabla 'consultas' de Supabase
function toggleChat() {
    const chatBox = document.getElementById('chatBox');
    if (chatBox) {
        chatBox.classList.toggle('hidden');
    }
}

function handleKeyPress(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
}

function sendQuickMsg(text) {
    document.getElementById('userInput').value = text;
    sendMessage();
}

async function sendMessage() {
    const input = document.getElementById('userInput');
    const chatBody = document.getElementById('chatBody');
    const text = input.value.trim();

    if (text === '') return;

    // Mostrar mensaje del usuario en pantalla
    const userDiv = document.createElement('div');
    userDiv.className = 'msg user-msg';
    userDiv.textContent = text;
    chatBody.appendChild(userDiv);

    input.value = '';
    chatBody.scrollTop = chatBody.scrollHeight;

    // GUARDAR EN SUPABASE (Tabla: consultas)
    try {
        const { data, error } = await _supabase
            .from('consultas')
            .insert([{ mensaje: text }]);

        if (error) {
            console.error('Error al guardar en Supabase:', error.message);
        } else {
            console.log('Mensaje guardado con éxito en Supabase:', data);
        }
    } catch (err) {
        console.error('Error de conexión:', err);
    }

    // Respuesta inteligente del Bot
    setTimeout(() => {
        const botDiv = document.createElement('div');
        botDiv.className = 'msg bot-msg';
        
        const query = text.toLowerCase();
        if (query.includes('dolar') || query.includes('dólar')) {
            botDiv.textContent = '💵 Cotizaciones estimadas: Dólar Oficial ~$1480, Dólar Blue ~$1550, MEP ~$1536.8.';
        } else if (query.includes('soja') || query.includes('precio')) {
            botDiv.textContent = '🌾 La pizarra de Soja en Rosario cotiza a US$ 370,12 / Ton (~$547.778 ARS/Ton).';
        } else if (query.includes('lote') || query.includes('satelital')) {
            botDiv.textContent = '🛰️ El índice NDVI actual muestra buen nivel de vigor vegetativo en la zona núcleo.';
        } else {
            botDiv.textContent = '🤖 Consulta guardada correctamente en los servidores de Granex. ¿En qué más te ayudo?';
        }

        chatBody.appendChild(botDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }, 700);
}