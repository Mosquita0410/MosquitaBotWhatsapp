
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs/promises');
const os = require('os');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: path.join(
            process.env.LOCALAPPDATA || process.cwd(),
            'BotWhatsapp',
            '.wwebjs_auth'
        ),
        rmMaxRetries: 10
    })
});

// Guarda a última imagem e o último vídeo de cada conversa
const imagens = new Map();
const videos = new Map();
// Identificador exclusivo da Ísis 
const ID_ISIS = '270591814848573@lid';

// QR Code
client.on('qr', (qr) => {
    console.log('Escaneie o QR Code:');
    qrcode.generate(qr, { small: true });
});

// Bot conectado
client.on('ready', () => {
    console.log('MOSQUITA STICKERS ESTÁ ONLINE! 💗');
});

client.on('authenticated', () => {
    console.log('WhatsApp autenticado.');
    client.pupPage.on('pageerror', (error) => {
        console.error('Erro na página do WhatsApp:', error);
    });
    client.pupPage.on('console', (message) => {
        if (message.type() === 'error') {
            console.error('Console do WhatsApp:', message.text());
        }
    });
});

client.on('loading_screen', (percent, message) => {
    console.log(`Carregando WhatsApp: ${percent}% ${message}`);
});

client.on('change_state', (state) => {
    console.log('Estado da conexão WhatsApp:', state);
});

client.on('auth_failure', (message) => {
    console.error('Falha na autenticação do WhatsApp:', message);
});

client.on('disconnected', (reason) => {
    console.error('WhatsApp desconectado:', reason);
});

// Processa mensagens
const processMessage = async (message) => {
    try {
        if (message.fromMe || message.isStatus) return;
        const chat = await message.getChat();
        const chatId = chat.id._serialized;
        const comando = (message.body || '').toLowerCase().trim();
        console.log('Mensagem recebida em uma conversa.');

        // MODO ÍSIS 
const ehIsis =
    message.from === ID_ISIS ||
    chat.id._serialized === ID_ISIS;
const comandosIsis = [
    '/amor',
    '/beijinho',
    '/carinho',
    '/surpresa',
    '/bomdia'
];

if (comandosIsis.includes(comando) && !ehIsis) {
    await chat.sendMessage(
        'Esse cantinho é exclusivo pra minha namorada linda!!!'
    );
    return;
}
// RESPOSTAS EXCLUSIVAS DA ÍSIS 
if (ehIsis && comandosIsis.includes(comando)) {

    const mensagens = {

        '/amor': [
            'Você é o meu pedacinho favorito do universo.',
            'Eu te escolheria em todas as vidas, Ísis.',
            'Só queria lembrar que você é muito amada!',
            'Meu mundo fica mais bonito porque você existe.'
        ],

        '/beijinho': [
            'MUAHHHH! 💋 Um beijinho bem demorado pra você!',
            'Beijinho na testa, no nariz e na bochecha!',
            'Receba uma chuva de beijinhos!'
        ],

        '/carinho': [
            'Vem cá, meu amor. Queria te dar um abraço bem apertado.',
            'Você merece todo o carinho do mundo!',
            'Passando para fazer cafuné virtual em você.'
        ],

        '/surpresa': [
            'SURPRESAAAA! Você acaba de ganhar um vale-abraço infinito!',
            'Você é a minha pessoa favorita. Essa é a surpresa!',
            'Um passarinho me contou que você é extremamente linda.'
        ],

        '/bomdia': [
            'BOM DIA, MEU AMOR! Que seu dia seja tão lindo quanto você!',
            'Acorda, princesa! Tem alguém aqui torcendo pela sua felicidade.',
            'Espero que hoje você encontre muitos motivos para sorrir!'
        ]

    };

    const opcoes = mensagens[comando];
    const resposta = opcoes[Math.floor(Math.random() * opcoes.length)];

    await chat.sendMessage(resposta);
    return;
}

        // RECEBE IMAGENS
        if (message.hasMedia && message.type === 'image') {
            const media = await message.downloadMedia();

            if (media && media.mimetype.startsWith('image/')) {
                imagens.set(chatId, Buffer.from(media.data, 'base64'));

                await chat.sendMessage(
                    'Imagem recebida! Agora digite /figurinha para converter. 💗'
                );
            }
        }

        // RECEBE VÍDEOS
        if (message.hasMedia && message.type === 'video') {
            const media = await message.downloadMedia();

            if (media && media.mimetype.startsWith('video/')) {
                videos.set(chatId, Buffer.from(media.data, 'base64'));

                await chat.sendMessage(
                    'Vídeo recebido! 🎬\nAgora digite /video para criar sua figurinha animada.'
                );
            }
        }

        // MENU GERAL
if (comando === '/menu') {
    console.log('Comando /menu recebido.');

    await chat.sendMessage(
        '💗 MOSQUITA STICKERS 💗\n\n' +
        '📌 COMANDOS GERAIS:\n\n' +
        '/menu - Mostrar menu\n' +
        '/ajuda - Como utilizar\n' +
        '/figurinha - Criar figurinha com foto\n' +
        '/video - Criar figurinha animada\n\n' +
        '💕 CANTINHO ESPECIAL:\n' +
        '/amor\n' +
        '/beijinho\n' +
        '/carinho\n' +
        '/surpresa\n' +
        '/bomdia\n\n' +
        'Feito com carinho! 🌷'
    );

    console.log('Menu enviado com sucesso.');
    return;
}

        // AJUDA
        if (comando === '/ajuda') {
            await chat.sendMessage(
                '🌷 COMO CRIAR FIGURINHAS:\n\n' +
                '📷 FIGURINHA NORMAL:\n' +
                '1. Envie uma foto.\n' +
                '2. Digite /figurinha.\n\n' +
                '🎬 FIGURINHA ANIMADA:\n' +
                '1. Envie um vídeo.\n' +
                '2. Digite /video.\n\n' +
                'Prontinho! 💗'
            );
        }

        // CONVERSOR DE IMAGENS
        if (comando === '/figurinha') {
            const imagem = imagens.get(chatId);

            if (!imagem) {
                await chat.sendMessage(
                    '❌ Não encontrei uma imagem!\nEnvie uma foto primeiro.'
                );
                return;
            }

            await chat.sendMessage('⏳ Criando sua figurinha...');
            

            const figurinha = await sharp(imagem)
                .rotate()
                .resize(512, 512, {
                    fit: 'contain',
                    background: {
                        r: 0,
                        g: 0,
                        b: 0,
                        alpha: 0
                    }
                })
                .webp({
                    quality: 65,
                    effort: 6
                })
                .toBuffer();

            const sticker = new MessageMedia(
                'image/webp',
                figurinha.toString('base64'),
                'figurinha.webp',
                figurinha.length
            );

            await chat.sendMessage(sticker, {
                sendMediaAsSticker: true
            });

            console.log('Figurinha criada com sucesso! 💗');
        }

        // CONVERSOR DE VÍDEOS
        if (comando === '/video') {
            const video = videos.get(chatId);

            if (!video) {
                await chat.sendMessage(
                    '❌ Não encontrei um vídeo!\nEnvie um vídeo primeiro.'
                );
                return;
            }

            await chat.sendMessage(
                '⏳ Transformando seu vídeo em figurinha animada... 🎬'
            );

            const pastaTemp = await fs.mkdtemp(
                path.join(os.tmpdir(), 'mosquita-stickers-')
            );

            try {
                const entrada = path.join(pastaTemp, 'video.mp4');
                const saida = path.join(pastaTemp, 'figurinha.webp');

                await fs.writeFile(entrada, video);

                // Tenta diferentes níveis de compressão
                const tentativas = [
                    { duracao: 10, fps: 10, qualidade: 50 },
                    { duracao: 8, fps: 9, qualidade: 45 },
                    { duracao: 6, fps: 8, qualidade: 35 }
                ];

                let figurinhaBuffer = null;

                for (const tentativa of tentativas) {
                    await fs.rm(saida, { force: true });

                    await execFileAsync('ffmpeg', [
                        '-y',
                        '-loglevel', 'error',
                        '-i', entrada,
                        '-t', String(tentativa.duracao),
                        '-vf',
                        `fps=${tentativa.fps},scale=512:512:force_original_aspect_ratio=decrease:flags=lanczos,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p`,
                        '-an',
                        '-c:v', 'libwebp_anim',
                        '-quality', String(tentativa.qualidade),
                        '-compression_level', '6',
                        '-loop', '0',
                        saida
                    ], {
                        windowsHide: true,
                        maxBuffer: 10 * 1024 * 1024
                    });

                    const arquivo = await fs.readFile(saida);

                    if (arquivo.length <= 500 * 1024) {
                        figurinhaBuffer = arquivo;
                        break;
                    }
                }

                if (!figurinhaBuffer) {
                    await chat.sendMessage(
                        '😿 O vídeo ficou muito pesado!\n' +
                        'Tente enviar um vídeo mais curto ou com menos detalhes.'
                    );
                    return;
                }

                const sticker = new MessageMedia(
                    'image/webp',
                    figurinhaBuffer.toString('base64'),
                    'figurinha-animada.webp',
                    figurinhaBuffer.length
                );

                await chat.sendMessage(sticker, {
                    sendMediaAsSticker: true
                });

                console.log('Figurinha animada criada com sucesso! 💗');

            } finally {
                await fs.rm(pastaTemp, {
                    recursive: true,
                    force: true
                });
            }
        }

    } catch (error) {
        console.error('Erro no bot:', error);

        try {
            await message.reply(
                'Ops! Não consegui processar essa mensagem. Tente novamente.'
            );
        } catch (replyError) {
            console.error('Não foi possível enviar a mensagem de erro:', replyError);
        }
    }
};

client.on('message', processMessage);

// Inicializa
client.initialize().catch((error) => {
    console.error('Não foi possível iniciar o bot:', error);
    process.exitCode = 1;
});
