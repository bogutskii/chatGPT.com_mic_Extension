// Changelog data per version and locale
const CHANGELOG_DATA = {
  '3.1.2': {
    en: [
      "New AI chats — Kimi, Qwen, Grok, Z.ai and Perplexity — now turn on individually: open the extension popup or Settings → Platforms and enable access. Chrome asks your approval once, and the extension is never disabled by updates again.",
      "Voice commands got smarter: \u201cundo three\u201d undoes several phrases at once, \u201cdelete five\u201d removes words one by one, and commands fire instantly without waiting for a pause.",
      "The extension now checks for updates itself and shows a badge when a new version is ready to install.",
    ],
    ru: [
      "Новые AI-чаты — Kimi, Qwen, Grok, Z.ai и Perplexity — теперь включаются по одному: откройте popup расширения или Настройки → Платформы и дайте доступ. Chrome один раз спросит разрешение, и обновления больше никогда не отключат расширение.",
      "Голосовые команды стали умнее: «отмена три» отменяет сразу несколько фраз, «удали пять» стирает слова по одному, а команды срабатывают мгновенно, не дожидаясь паузы.",
      "Расширение теперь само проверяет обновления и показывает значок, когда новая версия готова к установке.",
    ],
    uk: [
      "Нові AI-чати — Kimi, Qwen, Grok, Z.ai та Perplexity — тепер вмикаються окремо: відкрийте popup розширення або Налаштування → Платформи й надайте доступ. Chrome один раз запитає дозвіл, і оновлення більше ніколи не вимкнуть розширення.",
      "Голосові команди стали розумнішими: «скасувати три» скасовує одразу кілька фраз, «видали п'ять» стирає слова по одному, а команди спрацьовують миттєво, не чекаючи паузи.",
      "Розширення тепер саме перевіряє оновлення й показує значок, коли нова версія готова до встановлення.",
    ],
    es: [
      "Los nuevos chats de IA — Kimi, Qwen, Grok, Z.ai y Perplexity — ahora se activan individualmente: abre el popup de la extensión o Ajustes → Plataformas y permite el acceso. Chrome pide tu aprobación una vez, y las actualizaciones ya nunca desactivan la extensión.",
      "Los comandos de voz son más inteligentes: «deshacer tres» deshace varias frases a la vez, «borra cinco» elimina palabras una a una, y los comandos se ejecutan al instante sin esperar una pausa.",
      "La extensión ahora busca actualizaciones por sí misma y muestra una insignia cuando hay una nueva versión lista.",
    ],
    fr: [
      "Les nouveaux chats IA — Kimi, Qwen, Grok, Z.ai et Perplexity — s'activent désormais individuellement : ouvrez le popup de l'extension ou Réglages → Plateformes et autorisez l'accès. Chrome demande votre approbation une seule fois, et les mises à jour ne désactivent plus jamais l'extension.",
      "Les commandes vocales sont plus intelligentes : « annuler trois » annule plusieurs phrases d'un coup, « supprime cinq » efface les mots un par un, et les commandes s'exécutent instantanément sans attendre de pause.",
      "L'extension vérifie désormais elle-même les mises à jour et affiche un badge quand une nouvelle version est prête.",
    ],
    pt: [
      "Os novos chats de IA — Kimi, Qwen, Grok, Z.ai e Perplexity — agora são ativados individualmente: abra o popup da extensão ou Configurações → Plataformas e permita o acesso. O Chrome pede sua aprovação uma vez, e as atualizações nunca mais desativam a extensão.",
      "Os comandos de voz ficaram mais inteligentes: «desfazer três» desfaz várias frases de uma vez, «apagar cinco» remove palavras uma a uma, e os comandos disparam instantaneamente sem esperar uma pausa.",
      "A extensão agora verifica atualizações sozinha e mostra um selo quando uma nova versão está pronta.",
    ],
    hi: [
      "नई AI चैट — Kimi, Qwen, Grok, Z.ai और Perplexity — अब अलग-अलग चालू होती हैं: एक्सटेंशन popup या सेटिंग्स → प्लेटफ़ॉर्म खोलें और एक्सेस दें। Chrome एक बार स्वीकृति मांगता है, और अपडेट अब कभी एक्सटेंशन बंद नहीं करेंगे।",
      "वॉइस कमांड अब और बेहतर: «तीन पूर्ववत» एक साथ कई वाक्य पूर्ववत करती है, «पांच हटाओ» शब्द एक-एक करके मिटाती है, और कमांड बिना ठहराव की प्रतीक्षा किए तुरंत चलती हैं।",
      "एक्सटेंशन अब खुद अपडेट जांचता है और नया संस्करण तैयार होने पर बैज दिखाता है।",
    ],
    ko: [
      "새 AI 채팅 — Kimi, Qwen, Grok, Z.ai, Perplexity — 이제 개별적으로 켤 수 있습니다. 확장 프로그램 팝업 또는 설정 → 플랫폼에서 액세스를 허용하세요. Chrome이 한 번만 승인을 요청하며, 업데이트가 확장 프로그램을 다시 비활성화하지 않습니다.",
      "음성 명령이 더 똑똑해졌습니다: \u201c세 번 취소\u201d는 여러 문구를 한꺼번에 취소하고, \u201c다섯 단어 삭제\u201d는 단어를 하나씩 지우며, 명령은 멈춤을 기다리지 않고 즉시 실행됩니다.",
      "확장 프로그램이 스스로 업데이트를 확인하고 새 버전이 준비되면 배지를 표시합니다.",
    ],
    zh: [
      "新的 AI 聊天网站——Kimi、Qwen、Grok、Z.ai 和 Perplexity——现在可以单独启用：打开扩展弹窗或 设置 → 平台 并授予访问权限。Chrome 只会请求一次批准，更新再也不会禁用扩展。",
      "语音命令更智能：\u201c撤销三次\u201d一次撤销多个短语，\u201c删除五个\u201d逐词删除，命令立即执行，无需等待停顿。",
      "扩展现在会自动检查更新，并在新版本就绪时显示徽章。",
    ],
  },
  '3.1': {
    en: [
      "Added support for five new AI chats: dictation, voice commands, phrase replacements, language switching and silence auto-send now use site-specific composer adapters.",
      "Added direct Lexical and Tiptap editor integration so multiline text is inserted, replaced and cleared reliably in modern chat composers.",
      "Site badges in settings now open the matching chat in a new tab.",
      "Kimi defaults to its English interface for non-Chinese browsers; new Qwen-only setting enables the site’s own dark theme.",
      "Fixed the “send” voice command leaking the command word into the sent message.",
    ],
    ru: [
      "Добавлена поддержка пяти новых AI-чатов: диктовка, голосовые команды, замены фраз, переключение языка и автоотправка теперь работают через адаптеры конкретных сайтов.",
      "Добавлена прямая интеграция с редакторами Lexical и Tiptap: многострочный текст надёжно вставляется, заменяется и очищается в современных полях ввода.",
      "Бейджи сайтов в настройках теперь открывают нужный чат в новой вкладке.",
      "Kimi по умолчанию открывается с английским интерфейсом для некитайских браузеров; новая настройка только для Qwen включает тёмную тему самого сайта.",
      "Исправлено попадание слова команды «отправить» в отправляемое сообщение.",
    ],
    uk: [
      "Додано підтримку п'яти нових AI-чатів: диктування, голосові команди, заміни фраз, перемикання мови й автовідправка працюють через адаптери конкретних сайтів.",
      "Додано пряму інтеграцію з редакторами Lexical і Tiptap: багаторядковий текст надійно вставляється, замінюється й очищається в сучасних полях введення.",
      "Бейджі сайтів у налаштуваннях тепер відкривають потрібний чат у новій вкладці.",
      "Kimi за замовчуванням відкривається з англійським інтерфейсом для некитайських браузерів; нова настройка лише для Qwen вмикає темну тему самого сайту.",
      "Виправлено потрапляння слова команди «надіслати» в надіслане повідомлення.",
    ],
    es: [
      "Añadido soporte para cinco nuevos chats de IA: el dictado, los comandos de voz, los reemplazos, el cambio de idioma y el envío automático usan adaptadores específicos de cada sitio.",
      "Añadida integración directa con los editores Lexical y Tiptap para insertar, reemplazar y borrar texto multilínea de forma fiable.",
      "Las insignias de sitios en ajustes ahora abren el chat correspondiente en una pestaña nueva.",
      "Kimi usa por defecto su interfaz en inglés en navegadores no chinos; nuevo ajuste solo para Qwen activa el tema oscuro del propio sitio.",
      "Corregido: el comando de voz «enviar» ya no inserta la palabra del comando en el mensaje enviado.",
    ],
    fr: [
      "Ajout de la prise en charge de cinq nouveaux chats IA : dictée, commandes vocales, remplacements, changement de langue et envoi automatique utilisent des adaptateurs propres à chaque site.",
      "Ajout d’une intégration directe aux éditeurs Lexical et Tiptap pour insérer, remplacer et effacer le texte multiligne de façon fiable.",
      "Les badges de sites dans les réglages ouvrent désormais le chat correspondant dans un nouvel onglet.",
      "Kimi utilise par défaut son interface anglaise pour les navigateurs non chinois ; nouveau réglage réservé à Qwen activant le thème sombre du site lui-même.",
      "Correction : la commande vocale « envoyer » n’insère plus le mot de commande dans le message envoyé.",
    ],
    hi: [
      "पांच नई AI चैट के लिए समर्थन जोड़ा गया: डिक्टेशन, वॉइस कमांड, फ्रेज़ रिप्लेसमेंट, भाषा स्विचिंग और ऑटो-सेंड अब साइट-विशिष्ट कंपोज़र एडाप्टर इस्तेमाल करते हैं।",
      "Lexical और Tiptap एडिटर के लिए सीधा एकीकरण जोड़ा गया, जिससे मल्टीलाइन टेक्स्ट भरना, बदलना और साफ़ करना भरोसेमंद है।",
      "सेटिंग्स में साइट बैज अब संबंधित चैट को नए टैब में खोलते हैं।",
      "Kimi अब गैर-चीनी ब्राउज़र के लिए अंग्रेज़ी इंटरफ़ेस में खुलता है; केवल Qwen के लिए नई सेटिंग साइट की अपनी डार्क थीम चालू करती है।",
      "ठीक किया गया: “भेजें” वॉइस कमांड का शब्द अब भेजे गए संदेश में नहीं जुड़ता।",
    ],
    ko: [
      "5개의 새로운 AI 채팅 지원을 추가했습니다. 받아쓰기, 음성 명령, 문구 대체, 언어 전환, 무음 자동 전송이 사이트별 작성기 어댑터를 사용합니다.",
      "Lexical 및 Tiptap 편집기 직접 통합을 추가해 여러 줄 텍스트를 안정적으로 삽입, 교체, 삭제할 수 있습니다.",
      "설정의 사이트 배지를 클릭하면 해당 채팅이 새 탭에서 열립니다.",
      "Kimi가 중국어가 아닌 브라우저에서는 영어 인터페이스로 기본 설정됩니다. Qwen 전용 새 설정으로 사이트 자체의 다크 테마를 켤 수 있습니다.",
      "“보내기” 음성 명령이 전송된 메시지에 명령 단어를 포함하던 문제를 수정했습니다.",
    ],
    pt: [
      "Adicionado suporte para cinco novos chats de IA: ditado, comandos de voz, substituições, troca de idioma e envio automático usam adaptadores específicos de cada site.",
      "Adicionada integração direta com os editores Lexical e Tiptap para inserir, substituir e limpar texto multilinha de forma confiável.",
      "Os selos de sites nas configurações agora abrem o chat correspondente em uma nova guia.",
      "Kimi usa por padrão sua interface em inglês em navegadores não chineses; nova configuração exclusiva do Qwen ativa o tema escuro do próprio site.",
      "Corrigido: o comando de voz “enviar” não insere mais a palavra do comando na mensagem enviada.",
    ],
    zh: [
      "新增对五个新 AI 聊天服务的支持：听写、语音命令、短语替换、语言切换和静音自动发送现在都使用站点专用输入适配器。",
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

export const CURRENT_VERSION = '3.1.2';

export const VERSIONS = Object.keys(CHANGELOG_DATA).sort().reverse();

export const getChangelog = (version, locale) => {
  const data = CHANGELOG_DATA[version];
  if (!data) return [];
  return data[locale] || data.en || [];
};
