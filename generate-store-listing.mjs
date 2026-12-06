#!/usr/bin/env node
// Generates STORE_LISTING.md for every supported locale.
// The "What's New" sections are pulled from changelog.js automatically —
// add a version there, run `node generate-store-listing.mjs`, done.

import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {VERSIONS, getChangelog} from './changelog.js';

const ROOT = dirname(fileURLToPath(import.meta.url));

// Static listing copy per locale. Features lists live here; changelog
// entries do NOT — they come from changelog.js.
const LISTING = {
  en: {
    name: 'English',
    title: 'Voice input for AI chats',
    short: 'Speak instead of typing in ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai and Perplexity. Auto-send on silence, voice commands, phrase replacements, push-to-talk.',
    featuresHeader: 'Key features:',
    features: [
      'Real-time speech-to-text in supported AI chat input fields',
      'Auto-send after a configurable silence delay — clickable countdown timer',
      'Push-to-Talk (walkie-talkie) mode — hold a key, speak, release to stop',
      'Collapsible floating panel and mic button — drag anywhere, position saved between sessions',
      'Adjustable ChatGPT content width (up to 300%)',
      'Light / Dark / System theme selector',
      'Voice punctuation commands in your dictation language (~30 languages)',
      'Word replacements in any language, case-insensitive',
      'Favorite languages with instant search picker',
      'Sound notification on auto-send',
      'Toolbar popup: center controls, open settings',
      'Support for multiple recognition languages',
    ],
    intro: 'Voice typing for ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai and Perplexity — speech-to-text dictation right in the chat input field.',
    body: 'Turn your voice into text in your favorite AI chats. This speech recognition extension adds a floating microphone panel to the chat interface, so you can talk instead of type — no extra apps, accounts or cloud services, everything runs in your browser.\n\nDictation is up to three times faster than typing. It is perfect for writing long prompts hands-free — while walking, cooking or resting your hands — and for accessibility: dyslexia, RSI, arthritis or motor difficulties.\n\nVoice commands control everything without touching the mouse: say "send", "clear", "undo" or "new paragraph", switch the recognition language, or set the silence auto-send timer — the message is sent automatically when you stop speaking. Custom phrase replacements fix the words the recognizer gets wrong, automatically and in any language.\n\nSupports about 30 dictation languages — English, Russian, Spanish, French, German, Portuguese, Hindi, Korean, Chinese, Ukrainian and more — with instant switching between favorite languages mid-dictation.',
    privacy: 'Your voice data never leaves your device. All processing happens inside the browser using the built-in Web Speech API.',
    whatsNew: 'What’s New',
    versionLabel: (v) => `Version ${v}`,
  },
  ru: {
    name: 'Russian',
    title: 'Голосовой ввод для AI-чатов',
    short: 'Говорите вместо печати в ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai и Perplexity. Автоотправка по тишине, голосовые команды, замены фраз, режим рации.',
    featuresHeader: 'Основные возможности:',
    features: [
      'Превращайте голос в текст прямо в полях ввода поддерживаемых AI-чатов',
      'Умная автоотправка после настраиваемой паузы — с кликабельным таймером',
      'Темы на выбор: светлая, тёмная или системная',
      'Избранные языки с мгновенным поиском — поддержка ~30 языков распознавания',
      'Настраиваемая ширина контента ChatGPT (до 300%)',
      'Хранение позиции плавающей панели и кнопки микрофона между сессиями',
      'Удобный режим рации (Push-to-Talk): зажмите клавишу, говорите, отпустите',
      'Йо-хо! Отпустили клавишу — запись остановилась, сообщение готово к отправке',
      'Локальная обработка голоса — ничего не уходит в облако',
      'Оповещения звуком при автоотправке и на последних секундах отсчёта',
      'Голосовые команды пунктуации на языке диктовки (~30 языков)',
      'Автозамена слов на любом языке без учёта регистра',
      'Popup в тулбаре: центрирование элементов, открытие настроек',
    ],
    intro: 'Голосовой ввод для ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai и Perplexity — распознавание речи прямо в поле ввода чата.',
    body: 'Превращайте голос в текст в любимых AI-чатах. Расширение добавляет плавающую панель микрофона в интерфейс чата: вы говорите вместо того, чтобы печатать — без лишних приложений, аккаунтов и облачных сервисов, всё работает в браузере.\n\nНабор голосом до трёх раз быстрее печати. Диктовка удобна для длинных запросов без рук — на прогулке, на кухне или когда хочется разгрузить кисти, — а также для доступности: дислексия, туннельный синдром, артрит или ограничения подвижности.\n\nГолосовые команды управляют всем без кликов мыши: скажите «отправить», «очистить», «отменить» или «новый абзац», переключите язык распознавания или установите таймер автоотправки — сообщение отправится само, когда вы замолчите. Автозамены фраз исправляют слова, которые распознаватель пишет с ошибками, — автоматически и на любом языке.\n\nОколо 30 языков диктовки — русский, английский, испанский, французский, немецкий, португальский, хинди, корейский, китайский, украинский и другие — с мгновенным переключением между избранными прямо во время диктовки.',
    privacy: 'Ваши голосовые данные не покидают устройство. Вся обработка происходит в браузере через встроенный Web Speech API.',
    whatsNew: 'Что нового',
    versionLabel: (v) => `Версия ${v}`,
  },
  es: {
    name: 'Spanish',
    title: 'Dictado por voz para chats IA',
    short: 'Habla en vez de escribir en ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai y Perplexity. Envío automático tras silencio, comandos de voz, reemplazos de frases, modo walkie-talkie.',
    featuresHeader: 'Características principales:',
    features: [
      'Conversión de voz a texto en tiempo real en campos de entrada de chats de IA compatibles',
      'Envío automático tras un silencio configurable — temporizador con pausa al hacer clic',
      'Modo Push-to-Talk (walkie-talkie) — mantén pulsada una tecla, habla, suelta para detener',
      'Panel flotante y botón de micrófono plegables — arrastra donde quieras, posición guardada',
      'Ajuste del ancho de contenido de ChatGPT (hasta 300%)',
      'Selector de tema: claro / oscuro / sistema',
      'Comandos de puntuación por voz en tu idioma de dictado (~30 idiomas)',
      'Reemplazos de palabras en cualquier idioma, sin distinguir mayúsculas',
      'Idiomas favoritos con búsqueda instantánea',
      'Notificación sonora al enviar automáticamente',
      'Popup en la barra: centrar controles, abrir ajustes',
      'Soporte para múltiples idiomas de reconocimiento',
    ],
    intro: 'Escritura por voz para ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai y Perplexity — dictado de voz a texto directamente en el campo del chat.',
    body: 'Convierte tu voz en texto en tus chats de IA favoritos. Esta extensión de reconocimiento de voz añade un panel flotante de micrófono a la interfaz del chat: habla en lugar de escribir — sin aplicaciones extra, cuentas ni servicios en la nube, todo funciona en tu navegador.\n\nDictar es hasta tres veces más rápido que escribir. Perfecto para redactar prompts largos con manos libres — caminando, cocinando o descansando las manos — y para accesibilidad: dislexia, túnel carpiano, artritis o dificultades motoras.\n\nLos comandos de voz lo controlan todo sin tocar el ratón: di «enviar», «borrar», «deshacer» o «nuevo párrafo», cambia el idioma de reconocimiento o ajusta el temporizador de envío automático — el mensaje se envía solo cuando dejas de hablar. Los reemplazos de frases corrigen automáticamente las palabras que el reconocedor escribe mal, en cualquier idioma.\n\nUnos 30 idiomas de dictado — español, inglés, ruso, francés, alemán, portugués, hindi, coreano, chino, ucraniano y más — con cambio instantáneo entre idiomas favoritos durante el dictado.',
    privacy: 'Tus datos de voz nunca salen de tu dispositivo. Todo el procesamiento se realiza dentro del navegador mediante la API Web Speech integrada.',
    whatsNew: 'Novedades',
    versionLabel: (v) => `Versión ${v}`,
  },
  uk: {
    name: 'Ukrainian',
    title: 'Голосове введення для AI-чатів',
    short: 'Говоріть замість друкування в ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai та Perplexity. Автовідправка за тишею, голосові команди, заміни фраз, режим рації.',
    featuresHeader: 'Основні можливості:',
    features: [
      'Розпізнавання мови в реальному часі в полях введення підтримуваних AI-чатів',
      'Автовідправка після налаштовуваної паузи — таймер із паузою за кліком',
      'Режим Push-to-Talk (як рація) — затисніть клавішу, говоріть, відпустіть — запис зупиниться',
      'Згортна плаваюча панель і кнопка мікрофона — перетягування, позиція зберігається',
      'Регулювання ширини контенту ChatGPT (до 300%)',
      'Вибір теми: світла / темна / системна',
      'Голосові команди розділових знаків мовою диктування (~30 мов)',
      'Автозаміна слів будь-якою мовою без урахування регістру',
      'Обрані мови з миттєвим пошуком',
      'Звукове сповіщення при автовідправці',
      'Popup у тулбарі: центрування елементів, відкриття налаштувань',
      'Підтримка багатьох мов розпізнавання',
    ],
    intro: 'Голосове введення для ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai та Perplexity — розпізнавання мовлення прямо в полі вводу чату.',
    body: 'Перетворюйте голос на текст у улюблених AI-чатах. Розширення додає плаваючу панель мікрофона в інтерфейс чату: ви говорите замість того, щоб друкувати — без зайвих застосунків, акаунтів та хмарних сервісів, усе працює в браузері.\n\nДиктування до трьох разів швидше за друкування. Зручно для довгих запитів без рук — на прогулянці, на кухні або щоб розвантажити кисті, — а також для доступності: дислексія, тунельний синдром, артрит чи обмеження рухливості.\n\nГолосові команди керують усім без кліків миші: скажіть «надіслати», «очистити», «скасувати» або «новий абзац», перемкніть мову розпізнавання або встановіть таймер автонадсилання — повідомлення надійде саме, коли ви замовкнете. Автозаміни фраз виправляють слова, які розпізнавач пише з помилками, — автоматично та будь-якою мовою.\n\nБлизько 30 мов диктування — українська, англійська, російська, іспанська, французька, німецька, португальська, гінді, корейська, китайська та інші — з миттєвим перемиканням між обраними під час диктування.',
    privacy: 'Ваші голосові дані не залишають пристрій. Уся обробка відбувається в браузері через вбудований Web Speech API.',
    whatsNew: 'Що нового',
    versionLabel: (v) => `Версія ${v}`,
  },
  zh: {
    name: 'Chinese',
    title: 'AI 聊天语音输入',
    short: '在 ChatGPT、DeepSeek、Kimi、Qwen、Grok、Z.ai 和 Perplexity 中说话代替打字。静音自动发送、语音命令、短语替换、一键通模式。',
    featuresHeader: '主要功能：',
    features: [
      '支持的 AI 聊天输入框中的实时语音转文字',
      '可配置的静音后自动发送 — 可点击暂停的倒计时',
      '一键通（对讲机）模式 — 按住按键，说话，松开停止',
      '可折叠的浮动面板和麦克风按钮 — 随意拖动，位置自动保存',
      '调整 ChatGPT 内容宽度（最高300%）',
      '主题选择器：浅色 / 深色 / 系统',
      '听写语言中的语音标点命令（约30种语言）',
      '任意语言的单词替换，不区分大小写',
      '收藏语言并支持即时搜索',
      '自动发送时的声音提示',
      '工具栏弹窗：居中控件、打开设置',
      '支持多种识别语言',
    ],
    intro: '适用于 ChatGPT、DeepSeek、Kimi、Qwen、Grok、Z.ai 和 Perplexity 的语音输入——在聊天输入框中直接语音转文字。',
    body: '在您喜爱的 AI 聊天中将语音转换为文字。这款语音识别扩展在聊天界面中添加浮动麦克风面板，让您说话代替打字——无需额外应用、账号或云服务，一切都在浏览器中运行。\n\n听写比打字快三倍。无论是散步、做饭还是休息双手时免提编写长篇提示词都非常完美；对无障碍需求也很有帮助：阅读障碍、腕管综合征、关节炎或行动不便。\n\n语音命令让您无需触碰鼠标即可控制一切：说“发送”、“清除”、“撤销”或“新段落”，切换识别语言，或设置静音自动发送计时器——当您停止说话时消息会自动发送。自定义短语替换可以自动修正识别器写错的词，支持任何语言。\n\n支持约 30 种听写语言——中文、英语、俄语、西班牙语、法语、德语、葡萄牙语、印地语、韩语、乌克兰语等——并可在听写过程中即时切换常用语言。',
    privacy: '您的语音数据永远不会离开您的设备。所有处理都在浏览器内通过内置的 Web Speech API 完成。',
    whatsNew: '更新内容',
    versionLabel: (v) => `版本 ${v}`,
  },
  ko: {
    name: 'Korean',
    title: 'AI 채팅 음성 입력',
    short: 'ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai, Perplexity에서 타이핑 대신 말하세요. 침묵 시 자동 전송, 음성 명령, 구문 대체, 무전기 모드.',
    featuresHeader: '주요 기능:',
    features: [
      '지원되는 AI 채팅 입력 필드의 실시간 음성 인식',
      '구성 가능한 침묵 후 자동 전송 — 클릭으로 일시 정지 가능한 카운트다운',
      '푸시 투 토크(무전기) 모드 — 키를 누르고, 말하고, 놓으면 중지',
      '접이식 플로팅 패널과 마이크 버튼 — 자유롭게 드래그, 위치 자동 저장',
      'ChatGPT 콘텐츠 너비 조정(최대 300%)',
      '테마 선택기: 라이트 / 다크 / 시스템',
      '받아쓰기 언어의 음성 문장 부호 명령(~30개 언어)',
      '모든 언어의 단어 치환, 대소문자 무관',
      '즉시 검색 가능한 즐겨찾기 언어',
      '자동 전송 시 소리 알림',
      '툴바 팝업: 컨트롤 가운데 정렬, 설정 열기',
      '다양한 인식 언어 지원',
    ],
    intro: 'ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai, Perplexity용 음성 입력 — 채팅 입력란에서 바로 음성을 텍스트로 변환합니다.',
    body: '좋아하는 AI 채팅에서 음성을 텍스트로 변환하세요. 이 음성 인식 확장 프로그램은 채팅 인터페이스에 플로팅 마이크 패널을 추가하여 타이핑 대신 말할 수 있게 해줍니다. 추가 앱, 계정, 클라우드 서비스 없이 모든 것이 브라우저에서 실행됩니다.\n\n받아쓰기는 타이핑보다 최대 세 배 빠릅니다. 걷거나 요리하거나 손을 쉬면서 긴 프롬프트를 핸즈프리로 작성하기에 좋고, 난독증, 손목터널증후군, 관절염, 운동 장애가 있는 사용자의 접근성에도 도움이 됩니다.\n\n음성 명령으로 마우스 없이 모든 것을 제어하세요. “보내기”, “지우기”, “실행 취소”, “새 단락”이라고 말하거나, 인식 언어를 전환하거나, 자동 전송 타이머를 설정하세요. 말을 멈추면 메시지가 자동으로 전송됩니다. 사용자 지정 문구 대체는 인식기가 틀리게 쓰는 단어를 어떤 언어에서든 자동으로 고칩니다.\n\n한국어, 영어, 러시아어, 스페인어, 프랑스어, 독일어, 포르투갈어, 힌디어, 중국어, 우크라이나어 등 약 30개 받아쓰기 언어를 지원하며, 받아쓰기 중에도 즐겨찾는 언어로 즉시 전환할 수 있습니다.',
    privacy: '음성 데이터는 절대 기기를 떠나지 않습니다. 모든 처리는 내장된 Web Speech API를 사용하여 브라우저 내부에서 이루어집니다.',
    whatsNew: '업데이트 내용',
    versionLabel: (v) => `버전 ${v}`,
  },
  fr: {
    name: 'French',
    title: 'Dictée vocale pour les chats IA',
    short: 'Parlez au lieu de taper dans ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai et Perplexity. Envoi automatique en cas de silence, commandes vocales, remplacements de phrases, mode talkie-walkie.',
    featuresHeader: 'Fonctionnalités principales :',
    features: [
      'Reconnaissance vocale en temps réel dans les champs de chat IA pris en charge',
      'Envoi automatique après une pause configurable — minuteur cliquable',
      'Mode Push-to-Talk (talkie-walkie) — maintenez la touche, parlez, relâchez pour arrêter',
      'Panneau flottant et bouton micro pliables — glissez où vous voulez, position mémorisée',
      'Ajustement de la largeur du contenu ChatGPT (jusqu\'à 300%)',
      'Sélecteur de thème : clair / sombre / système',
      'Commandes vocales de ponctuation dans votre langue de dictée (~30 langues)',
      "Remplacements de mots dans n'importe quelle langue, insensible à la casse",
      'Langues favorites avec recherche instantanée',
      "Notification sonore lors de l'envoi automatique",
      'Popup dans la barre d\'outils : centrer les contrôles, ouvrir les paramètres',
      'Prise en charge de plusieurs langues de reconnaissance',
    ],
    intro: 'Saisie vocale pour ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai et Perplexity — dictée vocale directement dans le champ de saisie du chat.',
    body: 'Transformez votre voix en texte dans vos chats IA préférés. Cette extension de reconnaissance vocale ajoute un panneau micro flottant à l’interface du chat : parlez au lieu de taper — sans application, compte ni service cloud supplémentaire, tout fonctionne dans votre navigateur.\n\nLa dictée est jusqu’à trois fois plus rapide que la frappe. Idéale pour rédiger de longs prompts mains libres — en marchant, en cuisinant ou en reposant vos mains — et pour l’accessibilité : dyslexie, canal carpien, arthrite ou difficultés motrices.\n\nLes commandes vocales contrôlent tout sans toucher la souris : dites « envoyer », « effacer », « annuler » ou « nouveau paragraphe », changez la langue de reconnaissance ou réglez le minuteur d’envoi automatique — le message part tout seul quand vous vous taisez. Les remplacements de phrases corrigent automatiquement les mots mal reconnus, dans n’importe quelle langue.\n\nEnviron 30 langues de dictée — français, anglais, russe, espagnol, allemand, portugais, hindi, coréen, chinois, ukrainien et plus — avec bascule instantanée entre langues favorites pendant la dictée.',
    privacy: "Vos données vocales ne quittent jamais votre appareil. Tout le traitement s'effectue dans le navigateur via l'API Web Speech intégrée.",
    whatsNew: 'Nouveautés',
    versionLabel: (v) => `Version ${v}`,
  },
  pt: {
    name: 'Portuguese',
    title: 'Ditado por voz para chats de IA',
    short: 'Fale em vez de digitar no ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai e Perplexity. Envio automático em silêncio, comandos de voz, substituições de frases, modo rádio.',
    featuresHeader: 'Principais recursos:',
    features: [
      'Reconhecimento de voz em tempo real nos campos de entrada de chats de IA compatíveis',
      'Envio automático após uma pausa configurável — temporizador clicável',
      'Modo Push-to-Talk (rádio) — segure a tecla, fale, solte para parar',
      'Painel flutuante e botão de microfone dobráveis — arraste para onde quiser, posição salva',
      'Ajuste da largura do conteúdo do ChatGPT (até 300%)',
      'Seletor de tema: claro / escuro / sistema',
      'Comandos de pontuação por voz no seu idioma de ditado (~30 idiomas)',
      'Substituições de palavras em qualquer idioma, sem distinção de maiúsculas',
      'Idiomas favoritos com busca instantânea',
      'Notificação sonora ao enviar automaticamente',
      'Popup na barra de ferramentas: centralizar controles, abrir configurações',
      'Suporte a vários idiomas de reconhecimento',
    ],
    intro: 'Digitação por voz para ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai e Perplexity — reconhecimento de fala direto no campo de entrada do chat.',
    body: 'Transforme sua voz em texto nos seus chats de IA favoritos. Esta extensão de reconhecimento de fala adiciona um painel flutuante de microfone à interface do chat: fale em vez de digitar — sem aplicativos extras, contas ou serviços de nuvem, tudo funciona no seu navegador.\n\nDitar é até três vezes mais rápido que digitar. Perfeito para escrever prompts longos com as mãos livres — caminhando, cozinhando ou descansando as mãos — e para acessibilidade: dislexia, LER, artrite ou dificuldades motoras.\n\nOs comandos de voz controlam tudo sem tocar no mouse: diga “enviar”, “limpar”, “desfazer” ou “novo parágrafo”, mude o idioma de reconhecimento ou ajuste o temporizador de envio automático — a mensagem é enviada sozinha quando você para de falar. As substituições de frases corrigem automaticamente as palavras que o reconhecedor erra, em qualquer idioma.\n\nCerca de 30 idiomas de ditado — português, inglês, russo, espanhol, francês, alemão, hindi, coreano, chinês, ucraniano e mais — com troca instantânea entre idiomas favoritos durante o ditado.',
    privacy: 'Seus dados de voz nunca saem do seu dispositivo. Todo o processamento ocorre dentro do navegador usando a API Web Speech integrada.',
    whatsNew: 'Novidades',
    versionLabel: (v) => `Versão ${v}`,
  },
  hi: {
    name: 'Hindi',
    title: 'AI चैट के लिए वॉइस इनपुट',
    short: 'ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai और Perplexity में टाइपिंग के बजाय बोलें। शांति पर ऑटो-सेंड, वॉइस कमांड, फ्रेज़ रिप्लेसमेंट, वॉकी-टॉकी मोड।',
    featuresHeader: 'मुख्य विशेषताएँ:',
    features: [
      'समर्थित AI चैट इनपुट फ़ील्ड में रीयल-टाइम स्पीच रिकग्निशन',
      'कॉन्फ़िगर करने योग्य पॉज़ के बाद ऑटो-सेंड — क्लिक करने योग्य काउंटडाउन टाइमर',
      'पुश-टू-टॉक (वॉकी-टॉकी) मोड — कुंजी दबाएँ, बोलें, छोड़ें — रिकॉर्डिंग बंद',
      'फोल्डेबल फ्लोटिंग पैनल और माइक बटन — कहीं भी ड्रैग करें, स्थिति सहेजी जाती है',
      'ChatGPT सामग्री की चौड़ाई समायोजित करें (300% तक)',
      'थीम चयनकर्ता: लाइट / डार्क / सिस्टम',
      'आपकी डिक्टेशन भाषा में वॉइस विराम चिह्न कमांड (~30 भाषाएँ)',
      'किसी भी भाषा में शब्द प्रतिस्थापन, अपरकेस अनदेखा',
      'इंस्टेंट खोज के साथ पसंदीदा भाषाएँ',
      'ऑटो-सेंड पर ध्वनि सूचना',
      'टूलबार पॉपअप: कंट्रोल केंद्रित करें, सेटिंग्स खोलें',
      'कई रिकग्निशन भाषाओं का समर्थन',
    ],
    intro: 'ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai और Perplexity के लिए वॉइस टाइपिंग — चैट इनपुट में सीधे स्पीच-टू-टेक्स्ट डिक्टेशन।',
    body: 'अपने पसंदीदा AI चैट में अपनी आवाज़ को टेक्स्ट में बदलें। यह स्पीच रिकग्निशन एक्सटेंशन चैट इंटरफ़ेस में फ्लोटिंग माइक पैनल जोड़ता है: टाइप करने के बजाय बोलें — कोई अतिरिक्त ऐप, अकाउंट या क्लाउड सेवा नहीं, सब कुछ आपके ब्राउज़र में चलता है।\n\nडिक्टेशन टाइपिंग से तीन गुना तक तेज़ है। लंबे प्रॉम्प्ट हाथ खाली रखकर लिखने के लिए बेहतरीन — चलते हुए, खाना बनाते हुए या हाथों को आराम देते हुए — और एक्सेसिबिलिटी के लिए भी: डिस्लेक्सिया, RSI, गठिया या मोटर कठिनाइयाँ।\n\nवॉइस कमांड से माउस छुए बिना सब कुछ नियंत्रित करें: “भेजें”, “साफ़ करें”, “पूर्ववत करें” या “नया पैराग्राफ” कहें, रिकग्निशन भाषा बदलें या ऑटो-सेंड टाइमर सेट करें — बोलना बंद करते ही संदेश अपने आप भेजा जाता है। कस्टम फ्रेज़ रिप्लेसमेंट उन शब्दों को अपने आप ठीक करती हैं जो रिकग्नाइज़र से गलत लिखे जाते हैं — किसी भी भाषा में।\n\nलगभग 30 डिक्टेशन भाषाएँ — हिंदी, अंग्रेज़ी, रूसी, स्पेनिश, फ्रेंच, जर्मन, पुर्तगाली, कोरियाई, चीनी, यूक्रेनी और अधिक — डिक्टेशन के बीच में पसंदीदा भाषाओं के तुरंत स्विचिंग के साथ।',
    privacy: 'आपकी आवाज़ का डेटा कभी भी आपके डिवाइस को नहीं छोड़ता। सारी प्रोसेसिंग बिल्ट-इन Web Speech API के माध्यम से ब्राउज़र के अंदर होती है।',
    whatsNew: 'नया क्या है',
    versionLabel: (v) => `संस्करण ${v}`,
  },
};

const out = [
  '# Chrome Web Store Listing Translations',
  '',
  '<!-- GENERATED FILE — do not edit by hand. Run `node generate-store-listing.mjs`. -->',
  '',
  'Paste these into the Chrome Web Store Dashboard under the **Store listing** tab for each locale.',
];

for (const [locale, l] of Object.entries(LISTING)) {
  out.push('', '---', '', `## ${l.name} (${locale})`, '');
  out.push('**Title**  ', l.title, '');
  out.push('**Short description**  ', l.short, '');
  out.push('**Full description**  ');
  out.push(l.intro, '', l.body, '');
  out.push(l.featuresHeader);
  l.features.forEach((f) => out.push(`- ${f}`));
  out.push('', l.privacy, '');
  out.push(`**${l.whatsNew}**`, '');
  for (const v of VERSIONS) {
    const entries = getChangelog(v, locale);
    if (!entries.length) continue;
    out.push(`**${l.versionLabel(v)}**`);
    entries.forEach((e) => out.push(`- ${e}`));
    out.push('');
  }
}

out.push(
  '---',
  '',
  '## How to add a new language',
  '',
  '1. Create `_locales/<lang>/messages.json` (e.g. `_locales/de/messages.json`).',
  '2. Copy the structure from `_locales/en/messages.json` and translate every `message` field.',
  '3. Add the locale\'s static copy to `LISTING` in `generate-store-listing.mjs` and changelog entries to `changelog.js`.',
  '4. Add the same locale in the Chrome Web Store Dashboard under **Store listing → Add a language**.',
  '5. Re-run `node generate-store-listing.mjs` and paste the localized title, short description, and full description into the Dashboard fields.',
  '6. Chrome will automatically pick the locale that matches the user’s browser language and fall back to `default_locale` (English) for missing keys.',
  '',
);

writeFileSync(join(ROOT, 'STORE_LISTING.md'), out.join('\n'));
console.log(`STORE_LISTING.md generated for ${Object.keys(LISTING).length} locales, versions: ${VERSIONS.join(', ')}`);
