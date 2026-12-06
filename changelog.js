// Changelog data per version and locale
const CHANGELOG_DATA = {
  '3.1': {
    en: [
      "Added support for Kimi, Qwen, Grok, Z.ai and Perplexity: dictation, voice commands, phrase replacements, language switching and silence auto-send now use site-specific composer adapters.",
      "Added direct Lexical and Tiptap editor integration so multiline text is inserted, replaced and cleared reliably in modern chat composers.",
      "Site badges in settings now open the matching chat in a new tab.",
      "Kimi defaults to its English interface for non-Chinese browsers; new Qwen-only setting enables the site’s own dark theme.",
      "Fixed the “send” voice command leaking the command word into the sent message.",
    ],
    ru: [
      "Добавлена поддержка Kimi, Qwen, Grok, Z.ai и Perplexity: диктовка, голосовые команды, замены фраз, переключение языка и автоотправка теперь работают через адаптеры конкретных сайтов.",
      "Добавлена прямая интеграция с редакторами Lexical и Tiptap: многострочный текст надёжно вставляется, заменяется и очищается в современных полях ввода.",
      "Бейджи сайтов в настройках теперь открывают нужный чат в новой вкладке.",
      "Kimi по умолчанию открывается с английским интерфейсом для некитайских браузеров; новая настройка только для Qwen включает тёмную тему самого сайта.",
      "Исправлено попадание слова команды «отправить» в отправляемое сообщение.",
    ],
    uk: [
      "Додано підтримку Kimi, Qwen, Grok, Z.ai і Perplexity: диктування, голосові команди, заміни фраз, перемикання мови й автовідправка працюють через адаптери конкретних сайтів.",
      "Додано пряму інтеграцію з редакторами Lexical і Tiptap: багаторядковий текст надійно вставляється, замінюється й очищається в сучасних полях введення.",
      "Бейджі сайтів у налаштуваннях тепер відкривають потрібний чат у новій вкладці.",
      "Kimi за замовчуванням відкривається з англійським інтерфейсом для некитайських браузерів; нова настройка лише для Qwen вмикає темну тему самого сайту.",
      "Виправлено потрапляння слова команди «надіслати» в надіслане повідомлення.",
    ],
    es: [
      "Añadido soporte para Kimi, Qwen, Grok, Z.ai y Perplexity: el dictado, los comandos de voz, los reemplazos, el cambio de idioma y el envío automático usan adaptadores específicos de cada sitio.",
      "Añadida integración directa con los editores Lexical y Tiptap para insertar, reemplazar y borrar texto multilínea de forma fiable.",
      "Las insignias de sitios en ajustes ahora abren el chat correspondiente en una pestaña nueva.",
      "Kimi usa por defecto su interfaz en inglés en navegadores no chinos; nuevo ajuste solo para Qwen activa el tema oscuro del propio sitio.",
      "Corregido: el comando de voz «enviar» ya no inserta la palabra del comando en el mensaje enviado.",
    ],
    fr: [
      "Ajout de la prise en charge de Kimi, Qwen, Grok, Z.ai et Perplexity : dictée, commandes vocales, remplacements, changement de langue et envoi automatique utilisent des adaptateurs propres à chaque site.",
      "Ajout d’une intégration directe aux éditeurs Lexical et Tiptap pour insérer, remplacer et effacer le texte multiligne de façon fiable.",
      "Les badges de sites dans les réglages ouvrent désormais le chat correspondant dans un nouvel onglet.",
      "Kimi utilise par défaut son interface anglaise pour les navigateurs non chinois ; nouveau réglage réservé à Qwen activant le thème sombre du site lui-même.",
      "Correction : la commande vocale « envoyer » n’insère plus le mot de commande dans le message envoyé.",
    ],
    hi: [
      "Kimi, Qwen, Grok, Z.ai और Perplexity के लिए समर्थन जोड़ा गया: डिक्टेशन, वॉइस कमांड, फ्रेज़ रिप्लेसमेंट, भाषा स्विचिंग और ऑटो-सेंड अब साइट-विशिष्ट कंपोज़र एडाप्टर इस्तेमाल करते हैं।",
      "Lexical और Tiptap एडिटर के लिए सीधा एकीकरण जोड़ा गया, जिससे मल्टीलाइन टेक्स्ट भरना, बदलना और साफ़ करना भरोसेमंद है।",
      "सेटिंग्स में साइट बैज अब संबंधित चैट को नए टैब में खोलते हैं।",
      "Kimi अब गैर-चीनी ब्राउज़र के लिए अंग्रेज़ी इंटरफ़ेस में खुलता है; केवल Qwen के लिए नई सेटिंग साइट की अपनी डार्क थीम चालू करती है।",
      "ठीक किया गया: “भेजें” वॉइस कमांड का शब्द अब भेजे गए संदेश में नहीं जुड़ता।",
    ],
    ko: [
      "Kimi, Qwen, Grok, Z.ai, Perplexity 지원을 추가했습니다. 받아쓰기, 음성 명령, 문구 대체, 언어 전환, 무음 자동 전송이 사이트별 작성기 어댑터를 사용합니다.",
      "Lexical 및 Tiptap 편집기 직접 통합을 추가해 여러 줄 텍스트를 안정적으로 삽입, 교체, 삭제할 수 있습니다.",
      "설정의 사이트 배지를 클릭하면 해당 채팅이 새 탭에서 열립니다.",
      "Kimi가 중국어가 아닌 브라우저에서는 영어 인터페이스로 기본 설정됩니다. Qwen 전용 새 설정으로 사이트 자체의 다크 테마를 켤 수 있습니다.",
      "“보내기” 음성 명령이 전송된 메시지에 명령 단어를 포함하던 문제를 수정했습니다.",
    ],
    pt: [
      "Adicionado suporte para Kimi, Qwen, Grok, Z.ai e Perplexity: ditado, comandos de voz, substituições, troca de idioma e envio automático usam adaptadores específicos de cada site.",
      "Adicionada integração direta com os editores Lexical e Tiptap para inserir, substituir e limpar texto multilinha de forma confiável.",
      "Os selos de sites nas configurações agora abrem o chat correspondente em uma nova guia.",
      "Kimi usa por padrão sua interface em inglês em navegadores não chineses; nova configuração exclusiva do Qwen ativa o tema escuro do próprio site.",
      "Corrigido: o comando de voz “enviar” não insere mais a palavra do comando na mensagem enviada.",
    ],
    zh: [
      "新增对 Kimi、Qwen、Grok、Z.ai 和 Perplexity 的支持：听写、语音命令、短语替换、语言切换和静音自动发送现在都使用站点专用输入适配器。",
      "新增 Lexical 和 Tiptap 编辑器直接集成，可在现代聊天输入框中可靠插入、替换和清除多行文本。",
      "设置中的网站徽章现在会在新标签页中打开对应的聊天。",
      "Kimi 在非中文浏览器中默认使用英文界面；新增 Qwen 专用设置，可启用网站自身的深色主题。",
      "修复了“发送”语音命令会将命令词带入已发送消息的问题。",
    ],
  },
  '3.0': {
    en: [
      'Voice commands: say "undo" to drop the last dictated phrase, "capital" to capitalize the next word, "paragraph" / "indent" for a line break or tab, "clear all" to empty the input, "stop" to stop the mic and "switch language" to cycle favorites. Commands work in dozens of languages and can be toggled in settings.',
    ],
    ru: [
      'Голосовые команды: «отмена» — убрать последнюю фразу, «заглавное» — слово с большой буквы, «абзац» / «отступ» — перенос или табуляция, «очисти поле» — очистить поле, «стоп» — выключить микрофон, «сменить язык» — переключить язык. Работают на десятках языков, включаются в настройках.',
    ],
    uk: [
      'Голосові команди: скажіть «скасувати», щоб прибрати останню фразу, «заголовна» — наступне слово з великої літери, «абзац» — перенесення рядка, «відступ» — табуляція. Команди працюють десятками мов і вмикаються в налаштуваннях.',
    ],
    es: [
      'Comandos de voz: diga "deshacer" para eliminar la última frase, "mayúscula" para escribir la siguiente palabra con mayúscula, "párrafo" para un salto de línea y "sangría" para una tabulación. Funcionan en decenas de idiomas y se activan en los ajustes.',
    ],
    fr: [
      'Commandes vocales : dites "annuler" pour supprimer la dernière phrase, "majuscule" pour mettre le mot suivant en majuscule, "paragraphe" pour un saut de ligne et "retrait" pour une tabulation. Elles fonctionnent dans des dizaines de langues et s\'activent dans les réglages.',
    ],
    hi: [
      'वॉइस कमांड: "रद्द" कहकर अंतिम वाक्य हटाएं, "बड़ा अक्षर" से अगला शब्द बड़े अक्षर में, "पैराग्राफ" से नई पंक्ति और "इंडेंट" से टैब जोड़ें। ये दर्जनों भाषाओं में काम करती हैं और सेटिंग्स में चालू की जा सकती हैं।',
    ],
    ko: [
      '음성 명령: "취소"로 마지막 문구 삭제, "대문자"로 다음 단어를 대문자로, "단락"으로 줄 바꿈, "들여쓰기"로 탭을 삽입합니다. 수십 개 언어에서 작동하며 설정에서 켤 수 있습니다.',
    ],
    pt: [
      'Comandos de voz: diga "desfazer" para remover a última frase, "maiúscula" para escrever a próxima palavra com maiúscula, "parágrafo" para uma quebra de linha e "recuo" para uma tabulação. Funcionam em dezenas de idiomas e podem ser ativados nas configurações.',
    ],
    zh: [
      '语音命令：说"撤销"删除上一段，说"大写"让下一个词首字母大写，说"段落"换行，说"缩进"插入制表符。支持数十种语言，可在设置中开启。',
    ],
  },
  '2.9': {
    en: [
      'Fixed auto-send on ChatGPT and DeepSeek: the silence timer now performs a real send (pointer events + Enter fallback) instead of just clearing the input, and the picker can no longer hit the extension\'s own floating buttons instead of the site\'s send button.',
      'Interface language, mic position memory, edge-snapping and review prompts land together in this release.',
    ],
    ru: [
      'Исправлена автоотправка в ChatGPT и DeepSeek: таймер теперь реально отправляет сообщение (pointer-события + Enter), а не просто очищает поле, и больше не может кликнуть по нашим плавающим кнопкам вместо кнопки отправки сайта.',
      'В этот релиз вошли выбор языка интерфейса, запоминание позиции микрофона, прилипание к краям и призыв оценить расширение.',
    ],
    uk: [
      'Виправлено автовідправку в ChatGPT і DeepSeek: таймер тепер справді надсилає повідомлення (pointer-події + Enter), а не просто очищає поле, і більше не може клацнути по наших плаваючих кнопках замість кнопки надсилання сайту.',
      'У цей реліз увійшли вибір мови інтерфейсу, запам\'ятовування позиції мікрофона, прилипання до країв і прохання оцінити розширення.',
    ],
    es: [
      'Corregido el envío automático en ChatGPT y DeepSeek: el temporizador ahora envía de verdad (eventos pointer + Enter) en lugar de solo vaciar el campo, y ya no puede pulsar los botones flotantes de la extensión en lugar del botón de envío del sitio.',
      'Esta versión incluye selector de idioma de interfaz, memoria de posición del micrófono, ajuste a los bordes y solicitud de valoración.',
    ],
    fr: [
      'Correction de l\'envoi automatique sur ChatGPT et DeepSeek : le minuteur envoie désormais réellement (événements pointer + Enter) au lieu de vider le champ, et ne peut plus cliquer sur les boutons flottants de l\'extension à la place du bouton d\'envoi du site.',
      'Cette version inclut le sélecteur de langue, la mémorisation de la position du micro, l\'aimantation aux bords et l\'invitation à noter l\'extension.',
    ],
    hi: [
      'ChatGPT और DeepSeek पर ऑटो-सेंड ठीक किया गया: टाइमर अब वास्तव में भेजता है (pointer इवेंट + Enter फ़ॉलबैक), सिर्फ़ फ़ील्ड साफ़ नहीं करता, और अब साइट के भेजें बटन की जगह एक्सटेंशन के अपने फ़्लोटिंग बटन पर क्लिक नहीं हो सकता।',
      'इस रिलीज़ में इंटरफ़ेस भाषा चयन, माइक्रोफ़ोन स्थिति स्मृति, किनारों से स्नैप और रेटिंग अनुरोध शामिल हैं।',
    ],
    ko: [
      'ChatGPT와 DeepSeek 자동 전송 수정: 타이머가 입력을 지우기만 하는 대신 실제로 전송합니다(pointer 이벤트 + Enter 폴백). 이제 사이트의 전송 버튼 대신 확장 프로그램의 플로팅 버튼을 클릭할 수 없습니다.',
      '이번 릴리스에는 인터페이스 언어 선택, 마이크 위치 기억, 화면 가장자리 스냅, 리뷰 요청이 포함됩니다.',
    ],
    pt: [
      'Corrigido o envio automático no ChatGPT e DeepSeek: o temporizador agora envia de verdade (eventos de ponteiro + Enter) em vez de apenas limpar o campo, e não pode mais clicar nos botões flutuantes da extensão no lugar do botão de envio do site.',
      'Esta versão inclui seletor de idioma da interface, memória de posição do microfone, encaixe nas bordas e pedido de avaliação.',
    ],
    zh: [
      '修复了 ChatGPT 和 DeepSeek 上的自动发送：计时器现在会真正发送消息（指针事件 + Enter 回退），而不是只清空输入框，并且不会再误点扩展自身的浮动按钮而不是网站的发送按钮。',
      '此版本包含界面语言选择、麦克风位置记忆、屏幕边缘吸附和评分请求。',
    ],
  },
};

export const CURRENT_VERSION = '3.1';

export const VERSIONS = Object.keys(CHANGELOG_DATA).sort().reverse();

export const getChangelog = (version, locale) => {
  const data = CHANGELOG_DATA[version];
  if (!data) return [];
  return data[locale] || data.en || [];
};
