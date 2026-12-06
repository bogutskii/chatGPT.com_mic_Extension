# Chrome Web Store Listing Translations

<!-- GENERATED FILE — do not edit by hand. Run `node generate-store-listing.mjs`. -->

Paste these into the Chrome Web Store Dashboard under the **Store listing** tab for each locale.

---

## English (en)

**Title**  
Voice input for AI chats

**Short description**  
Speak instead of typing in ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai and Perplexity. Auto-send on silence, voice commands, phrase replacements, push-to-talk.

**Full description**  
Voice typing for ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai and Perplexity — speech-to-text dictation right in the chat input field.

Turn your voice into text in your favorite AI chats. This speech recognition extension adds a floating microphone panel to the chat interface, so you can talk instead of type — no extra apps, accounts or cloud services, everything runs in your browser.

Dictation is up to three times faster than typing. It is perfect for writing long prompts hands-free — while walking, cooking or resting your hands — and for accessibility: dyslexia, RSI, arthritis or motor difficulties.

Voice commands control everything without touching the mouse: say "send", "clear", "undo" or "new paragraph", switch the recognition language, or set the silence auto-send timer — the message is sent automatically when you stop speaking. Custom phrase replacements fix the words the recognizer gets wrong, automatically and in any language.

Supports about 30 dictation languages — English, Russian, Spanish, French, German, Portuguese, Hindi, Korean, Chinese, Ukrainian and more — with instant switching between favorite languages mid-dictation.

Key features:
- Real-time speech-to-text in supported AI chat input fields
- Auto-send after a configurable silence delay — clickable countdown timer
- Push-to-Talk (walkie-talkie) mode — hold a key, speak, release to stop
- Collapsible floating panel and mic button — drag anywhere, position saved between sessions
- Adjustable ChatGPT content width (up to 300%)
- Light / Dark / System theme selector
- Voice punctuation commands in your dictation language (~30 languages)
- Word replacements in any language, case-insensitive
- Favorite languages with instant search picker
- Sound notification on auto-send
- Toolbar popup: center controls, open settings
- Support for multiple recognition languages

Your voice data never leaves your device. All processing happens inside the browser using the built-in Web Speech API.

**What’s New**

**Version 3.1**
- Added support for Kimi, Qwen, Grok, Z.ai and Perplexity: dictation, voice commands, phrase replacements, language switching and silence auto-send now use site-specific composer adapters.
- Added direct Lexical and Tiptap editor integration so multiline text is inserted, replaced and cleared reliably in modern chat composers.
- Site badges in settings now open the matching chat in a new tab.
- Kimi defaults to its English interface for non-Chinese browsers; new Qwen-only setting enables the site’s own dark theme.
- Fixed the “send” voice command leaking the command word into the sent message.

**Version 3.0**
- Voice commands: say "undo" to drop the last dictated phrase, "capital" to capitalize the next word, "paragraph" / "indent" for a line break or tab, "clear all" to empty the input, "stop" to stop the mic and "switch language" to cycle favorites. Commands work in dozens of languages and can be toggled in settings.

**Version 2.9**
- Fixed auto-send on ChatGPT and DeepSeek: the silence timer now performs a real send (pointer events + Enter fallback) instead of just clearing the input, and the picker can no longer hit the extension's own floating buttons instead of the site's send button.
- Interface language, mic position memory, edge-snapping and review prompts land together in this release.

**Version 2.8**
- One active microphone across tabs: starting dictation on ChatGPT or DeepSeek mutes the other — no more overlapping sessions.
- The silence countdown now only runs when there is text to send — an empty input never triggers an auto-send.
- Dictation into an empty field now starts with a capital letter.
- After your first dictation a one-time prompt may suggest leaving a Chrome Web Store review — a great place to request the next feature.
- Interface language selector — the settings panel can now be switched to any of the 9 UI languages regardless of the browser language.

**Version 2.7**
- New: dictation now works on DeepSeek (chat.deepseek.com) — microphone, auto-send, Push-to-Talk and voice punctuation are supported there too.
- Settings are now site-aware — options that only apply to ChatGPT (like content width) are hidden on DeepSeek.
- The popup notice now names both supported sites.
- Site badges in the settings header show which site's options you are editing — the inactive badge suggests switching to that site's tab.
- New option: warning beeps on the last seconds of the silence countdown — pick a 3s or 5s warning.

**Version 2.6**
- Fixed dictation on the redesigned ChatGPT interface — the extension now supports both the old and the new message composer.
- Microphone now retries automatically on network errors instead of silently stopping.
- The mic now turns off on the first click, even while a retry is pending.
- Content width control reworked for the new ChatGPT layout — applies instantly to new and streamed messages without flicker.
- New Reset button next to the content width slider restores the default 100%.
- Theme switching works again — ChatGPT's own page theme could lock the settings window in dark mode.
- Checkboxes are now clearly visible in dark mode (native ones were invisible on the new ChatGPT design).
- Settings made more compact: long hints are tucked behind ⓘ tooltips.
- Extension popup shows a clear notice when the active tab is not ChatGPT instead of failing silently.
- Note: OpenAI changed ChatGPT's interface under the hood. If a future redesign breaks dictation again, we will ship a fix as soon as possible.

**Version 2.5**
- Major performance optimization: smoother dragging, faster speech recognition rendering, and reduced main-thread work during ChatGPT streaming.
- Theme selector: Light / Dark / System — dark mode is fully restyled and follows your OS live.
- Voice punctuation commands now work in your dictation language (~30 languages) — say "comma" or "запятая" and get "," with no stray space.
- Word replacements now work in any language and ignore case.
- Language picker with instant search and a scrollable list.
- Content width slider extended to 300% and made resilient to ChatGPT layout changes.
- Extension popup: Center Mic, Center Panel, and Open Settings buttons.
- Floating controls reliably keep their position — offscreen positions are recovered and clamped to the viewport.
- Removed the obsolete "Auto continue" option.

**Version 2.4**
- Smoother interim speech recognition spacing — spaces appear as words are recognized instead of after finalization.
- Security and reliability hardening: tightened resource exposure and fixed message handler leaks.
- Settings modal visually refreshed: modern header, card layout, two-column language grid, and compact footer.

**Version 2.3**
- Line break support during dictation — press Shift+Enter while the microphone is on.
- Tip: pause briefly before inserting a line break to let the current text finalize.
- Fixed duplicate text that occurred when rebase happened during recognition.
- Manual edits are now preserved while dictation is active.
- Settings modal redesign: close button (X), cleaner layout.

**Version 2.2**
- Improved speech recognition reliability.
- Full i18n localization for EN, RU, ES, UK, ZH, KO, FR, PT, HI.
- Refined settings modal layout.
- Improved Push-to-Talk handling.


---

## Russian (ru)

**Title**  
Голосовой ввод для AI-чатов

**Short description**  
Говорите вместо печати в ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai и Perplexity. Автоотправка по тишине, голосовые команды, замены фраз, режим рации.

**Full description**  
Голосовой ввод для ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai и Perplexity — распознавание речи прямо в поле ввода чата.

Превращайте голос в текст в любимых AI-чатах. Расширение добавляет плавающую панель микрофона в интерфейс чата: вы говорите вместо того, чтобы печатать — без лишних приложений, аккаунтов и облачных сервисов, всё работает в браузере.

Набор голосом до трёх раз быстрее печати. Диктовка удобна для длинных запросов без рук — на прогулке, на кухне или когда хочется разгрузить кисти, — а также для доступности: дислексия, туннельный синдром, артрит или ограничения подвижности.

Голосовые команды управляют всем без кликов мыши: скажите «отправить», «очистить», «отменить» или «новый абзац», переключите язык распознавания или установите таймер автоотправки — сообщение отправится само, когда вы замолчите. Автозамены фраз исправляют слова, которые распознаватель пишет с ошибками, — автоматически и на любом языке.

Около 30 языков диктовки — русский, английский, испанский, французский, немецкий, португальский, хинди, корейский, китайский, украинский и другие — с мгновенным переключением между избранными прямо во время диктовки.

Основные возможности:
- Превращайте голос в текст прямо в полях ввода поддерживаемых AI-чатов
- Умная автоотправка после настраиваемой паузы — с кликабельным таймером
- Темы на выбор: светлая, тёмная или системная
- Избранные языки с мгновенным поиском — поддержка ~30 языков распознавания
- Настраиваемая ширина контента ChatGPT (до 300%)
- Хранение позиции плавающей панели и кнопки микрофона между сессиями
- Удобный режим рации (Push-to-Talk): зажмите клавишу, говорите, отпустите
- Йо-хо! Отпустили клавишу — запись остановилась, сообщение готово к отправке
- Локальная обработка голоса — ничего не уходит в облако
- Оповещения звуком при автоотправке и на последних секундах отсчёта
- Голосовые команды пунктуации на языке диктовки (~30 языков)
- Автозамена слов на любом языке без учёта регистра
- Popup в тулбаре: центрирование элементов, открытие настроек

Ваши голосовые данные не покидают устройство. Вся обработка происходит в браузере через встроенный Web Speech API.

**Что нового**

**Версия 3.1**
- Добавлена поддержка Kimi, Qwen, Grok, Z.ai и Perplexity: диктовка, голосовые команды, замены фраз, переключение языка и автоотправка теперь работают через адаптеры конкретных сайтов.
- Добавлена прямая интеграция с редакторами Lexical и Tiptap: многострочный текст надёжно вставляется, заменяется и очищается в современных полях ввода.
- Бейджи сайтов в настройках теперь открывают нужный чат в новой вкладке.
- Kimi по умолчанию открывается с английским интерфейсом для некитайских браузеров; новая настройка только для Qwen включает тёмную тему самого сайта.
- Исправлено попадание слова команды «отправить» в отправляемое сообщение.

**Версия 3.0**
- Голосовые команды: «отмена» — убрать последнюю фразу, «заглавное» — слово с большой буквы, «абзац» / «отступ» — перенос или табуляция, «очисти поле» — очистить поле, «стоп» — выключить микрофон, «сменить язык» — переключить язык. Работают на десятках языков, включаются в настройках.

**Версия 2.9**
- Исправлена автоотправка в ChatGPT и DeepSeek: таймер теперь реально отправляет сообщение (pointer-события + Enter), а не просто очищает поле, и больше не может кликнуть по нашим плавающим кнопкам вместо кнопки отправки сайта.
- В этот релиз вошли выбор языка интерфейса, запоминание позиции микрофона, прилипание к краям и призыв оценить расширение.

**Версия 2.8**
- Один активный микрофон на все вкладки: запуск диктовки в ChatGPT или DeepSeek выключает её на другой вкладке — сессии больше не пересекаются.
- Отсчёт по тишине теперь работает только когда есть что отправить — пустое поле не вызовет автоотправку.
- Диктовка в пустое поле теперь начинается с заглавной буквы.
- После первой диктовки один раз появится предложение оставить отзыв в Chrome Web Store — там можно и попросить новую фичу.
- Выбор языка интерфейса — панель настроек можно переключить на любой из 9 языков независимо от языка браузера.

**Версия 2.7**
- Новое: диктовка теперь работает в DeepSeek (chat.deepseek.com) — там тоже поддерживаются микрофон, авто-отправка, Push-to-Talk и голосовая пунктуация.
- Настройки теперь зависят от сайта — опции, относящиеся только к ChatGPT (например, ширина контента), скрыты на DeepSeek.
- Уведомление во всплывающем окне теперь называет оба поддерживаемых сайта.
- Плашки сайтов в шапке настроек показывают, чьи опции вы редактируете — неактивная подсказывает переключиться на её вкладку.
- Новая опция: звуковой отсчёт последних секунд перед автоотправкой — на выбор 3 или 5 секунд.

**Версия 2.6**
- Исправлена диктовка в обновлённом интерфейсе ChatGPT — расширение теперь поддерживает и старый, и новый вариант поля ввода.
- Микрофон теперь автоматически повторяет попытку при сетевых ошибках вместо тихой остановки.
- Микрофон выключается с первого клика, даже когда идёт повторная попытка подключения.
- Регулировка ширины контента переработана под новый интерфейс ChatGPT — применяется мгновенно к новым и стримящимся сообщениям без мерцания.
- Новая кнопка «Сбросить» рядом со слайдером ширины возвращает значение 100%.
- Переключение темы снова работает — тема самой страницы ChatGPT могла принудительно держать окно настроек в тёмном режиме.
- Чекбоксы теперь хорошо видны в тёмной теме (нативные были невидимы в новом оформлении ChatGPT).
- Настройки стали компактнее: длинные подсказки свернуты в тултипы за значком ⓘ.
- Popup расширения показывает понятное уведомление, если активная вкладка — не ChatGPT, вместо тихой ошибки.
- Важно: OpenAI изменила внутреннее устройство интерфейса ChatGPT. Если после будущих редизайнов диктовка снова сломается — мы выпустим исправление в кратчайшие сроки.

**Версия 2.5**
- Масштабная оптимизация производительности: более плавное перетаскивание, быстрая отрисовка распознавания речи, меньше нагрузки на главный поток при стриминге ChatGPT.
- Выбор темы: Светлая / Тёмная / Системная — тёмный режим полностью переработан и следует за ОС в реальном времени.
- Голосовые команды пунктуации теперь работают на языке диктовки (~30 языков) — скажите «запятая» или "comma" и получите «,» без лишнего пробела.
- Автозамена слов теперь работает на любом языке и не зависит от регистра.
- Выбор языка с мгновенным поиском и прокручиваемым списком.
- Слайдер ширины контента расширен до 300% и устойчив к изменениям вёрстки ChatGPT.
- Popup расширения: кнопки «Центрировать микрофон», «Центрировать панель» и «Открыть настройки».
- Плавающие элементы надёжно держат позицию — позиции за пределами экрана восстанавливаются и прижимаются к краям.
- Удалена устаревшая опция «Автопродолжение ответов».

**Версия 2.4**
- Более плавное распознавание речи — пробелы между словами появляются сразу, а не после финализации.
- Улучшения безопасности и надёжности: ограничен доступ к ресурсам расширения, исправлены утечки обработчиков сообщений.
- Окно настроек обновлено внешне: современный заголовок, карточки, двухколоночная сетка языков и компактный подвал.

**Версия 2.3**
- Поддержка переноса строки во время диктовки — нажмите Shift+Enter, пока микрофон включён.
- Совет: сделайте короткую паузу перед переносом строки, чтобы текущий текст применился.
- Исправлено дублирование текста при перебазировании во время распознавания.
- Ручные правки теперь сохраняются при активной диктовке.
- Переработано окно настроек: кнопка закрытия (X), улучшен макет.

**Версия 2.2**
- Улучшена надёжность распознавания речи.
- Полная мультиязычность: EN, RU, ES, UK, ZH, KO, FR, PT, HI.
- Улучшен макет окна настроек.
- Улучшена работа режима рации.


---

## Spanish (es)

**Title**  
Dictado por voz para chats IA

**Short description**  
Habla en vez de escribir en ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai y Perplexity. Envío automático tras silencio, comandos de voz, reemplazos de frases, modo walkie-talkie.

**Full description**  
Escritura por voz para ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai y Perplexity — dictado de voz a texto directamente en el campo del chat.

Convierte tu voz en texto en tus chats de IA favoritos. Esta extensión de reconocimiento de voz añade un panel flotante de micrófono a la interfaz del chat: habla en lugar de escribir — sin aplicaciones extra, cuentas ni servicios en la nube, todo funciona en tu navegador.

Dictar es hasta tres veces más rápido que escribir. Perfecto para redactar prompts largos con manos libres — caminando, cocinando o descansando las manos — y para accesibilidad: dislexia, túnel carpiano, artritis o dificultades motoras.

Los comandos de voz lo controlan todo sin tocar el ratón: di «enviar», «borrar», «deshacer» o «nuevo párrafo», cambia el idioma de reconocimiento o ajusta el temporizador de envío automático — el mensaje se envía solo cuando dejas de hablar. Los reemplazos de frases corrigen automáticamente las palabras que el reconocedor escribe mal, en cualquier idioma.

Unos 30 idiomas de dictado — español, inglés, ruso, francés, alemán, portugués, hindi, coreano, chino, ucraniano y más — con cambio instantáneo entre idiomas favoritos durante el dictado.

Características principales:
- Conversión de voz a texto en tiempo real en campos de entrada de chats de IA compatibles
- Envío automático tras un silencio configurable — temporizador con pausa al hacer clic
- Modo Push-to-Talk (walkie-talkie) — mantén pulsada una tecla, habla, suelta para detener
- Panel flotante y botón de micrófono plegables — arrastra donde quieras, posición guardada
- Ajuste del ancho de contenido de ChatGPT (hasta 300%)
- Selector de tema: claro / oscuro / sistema
- Comandos de puntuación por voz en tu idioma de dictado (~30 idiomas)
- Reemplazos de palabras en cualquier idioma, sin distinguir mayúsculas
- Idiomas favoritos con búsqueda instantánea
- Notificación sonora al enviar automáticamente
- Popup en la barra: centrar controles, abrir ajustes
- Soporte para múltiples idiomas de reconocimiento

Tus datos de voz nunca salen de tu dispositivo. Todo el procesamiento se realiza dentro del navegador mediante la API Web Speech integrada.

**Novedades**

**Versión 3.1**
- Añadido soporte para Kimi, Qwen, Grok, Z.ai y Perplexity: el dictado, los comandos de voz, los reemplazos, el cambio de idioma y el envío automático usan adaptadores específicos de cada sitio.
- Añadida integración directa con los editores Lexical y Tiptap para insertar, reemplazar y borrar texto multilínea de forma fiable.
- Las insignias de sitios en ajustes ahora abren el chat correspondiente en una pestaña nueva.
- Kimi usa por defecto su interfaz en inglés en navegadores no chinos; nuevo ajuste solo para Qwen activa el tema oscuro del propio sitio.
- Corregido: el comando de voz «enviar» ya no inserta la palabra del comando en el mensaje enviado.

**Versión 3.0**
- Comandos de voz: diga "deshacer" para eliminar la última frase, "mayúscula" para escribir la siguiente palabra con mayúscula, "párrafo" para un salto de línea y "sangría" para una tabulación. Funcionan en decenas de idiomas y se activan en los ajustes.

**Versión 2.9**
- Corregido el envío automático en ChatGPT y DeepSeek: el temporizador ahora envía de verdad (eventos pointer + Enter) en lugar de solo vaciar el campo, y ya no puede pulsar los botones flotantes de la extensión en lugar del botón de envío del sitio.
- Esta versión incluye selector de idioma de interfaz, memoria de posición del micrófono, ajuste a los bordes y solicitud de valoración.

**Versión 2.8**
- Un solo micrófono activo entre pestañas: iniciar el dictado en ChatGPT o DeepSeek silencia la otra — no más sesiones superpuestas.
- La cuenta atrás por silencio solo corre cuando hay texto que enviar — un campo vacío nunca dispara el envío automático.
- El dictado en un campo vacío ahora empieza con mayúscula.
- Tras tu primer dictado aparece una única invitación a dejar una reseña en Chrome Web Store — un buen lugar para pedir la próxima función.
- Selector de idioma de la interfaz — el panel de ajustes puede cambiarse a cualquiera de los 9 idiomas sin depender del navegador.

**Versión 2.7**
- Nuevo: el dictado ahora también funciona en DeepSeek (chat.deepseek.com), con micrófono, envío automático, Push-to-Talk y puntuación por voz.
- La configuración ahora depende del sitio: las opciones exclusivas de ChatGPT (como el ancho del contenido) se ocultan en DeepSeek.
- El aviso de la ventana emergente ahora menciona ambos sitios compatibles.
- Las insignias de sitio en el encabezado de ajustes muestran qué sitio estás editando — la inactiva sugiere cambiar a su pestaña.
- Nueva opción: pitidos de aviso en los últimos segundos de la cuenta atrás — aviso de 3 s o 5 s.

**Versión 2.6**
- Dictado corregido en la interfaz rediseñada de ChatGPT: la extensión ahora admite el campo de entrada antiguo y el nuevo.
- El micrófono ahora reintenta automáticamente tras errores de red en lugar de detenerse en silencio.
- El micrófono se apaga al primer clic, incluso con un reintento en curso.
- Control de ancho de contenido rediseñado para el nuevo ChatGPT: se aplica al instante a mensajes nuevos y en streaming, sin parpadeos.
- Nuevo botón Restablecer junto al control de ancho que devuelve el 100 % predeterminado.
- El selector de tema vuelve a funcionar: el tema de la propia página de ChatGPT podía forzar la ventana de ajustes a modo oscuro.
- Las casillas ahora son claramente visibles en modo oscuro (las nativas eran invisibles con el nuevo diseño de ChatGPT).
- Ajustes más compactos: las ayudas largas se ocultan tras el icono ⓘ.
- El popup de la extensión muestra un aviso claro cuando la pestaña activa no es ChatGPT en lugar de fallar en silencio.
- Nota: OpenAI cambió el diseño interno de ChatGPT. Si un rediseño futuro vuelve a romper el dictado, publicaremos una corrección lo antes posible.

**Versión 2.5**
- Optimización importante de rendimiento: arrastre más suave, renderizado de reconocimiento de voz más rápido y menos trabajo en el hilo principal durante el streaming de ChatGPT.
- Selector de tema: Claro / Oscuro / Sistema — el modo oscuro está completamente rediseñado y sigue al SO en tiempo real.
- Los comandos de puntuación por voz ahora funcionan en tu idioma de dictado (~30 idiomas) — di "coma" o "comma" y obtén "," sin espacio extra.
- Los reemplazos de palabras ahora funcionan en cualquier idioma e ignoran mayúsculas.
- Selector de idioma con búsqueda instantánea y lista desplazable.
- Deslizador de ancho de contenido ampliado al 300% y resistente a los cambios de diseño de ChatGPT.
- Popup de la extensión: botones Centrar micrófono, Centrar panel y Abrir ajustes.
- Los controles flotantes mantienen su posición de forma fiable — las posiciones fuera de pantalla se recuperan y se ajustan al viewport.
- Eliminada la opción obsoleta "Continuar automáticamente".

**Versión 2.4**
- Espaciado más fluido de los resultados intermedios de reconocimiento de voz: los espacios aparecen a medida que se reconocen las palabras, en lugar de después de la finalización.
- Mayor seguridad y fiabilidad: reducida la exposición de recursos y corregidas fugas de manejadores de mensajes.
- Modal de ajustes renovado visualmente: encabezado moderno, diseño de tarjetas, cuadrícula de idiomas en dos columnas y pie compacto.

**Versión 2.3**
- Soporte para saltos de línea durante la dictado — pulsa Shift+Enter con el micrófono activo.
- Consejo: haz una breve pausa antes de insertar un salto de línea.
- Corregida la duplicación de texto durante el reconocimiento de voz.
- Las ediciones manuales se conservan ahora durante la dictado.
- Rediseño del modal de ajustes: botón de cierre (X), diseño más limpio.

**Versión 2.2**
- Reconocimiento de voz más fiable.
- Localización completa: EN, RU, ES, UK, ZH, KO, FR, PT, HI.
- Diseño del modal de ajustes refinado.
- Mejorada la gestión de Push-to-Talk.


---

## Ukrainian (uk)

**Title**  
Голосове введення для AI-чатів

**Short description**  
Говоріть замість друкування в ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai та Perplexity. Автовідправка за тишею, голосові команди, заміни фраз, режим рації.

**Full description**  
Голосове введення для ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai та Perplexity — розпізнавання мовлення прямо в полі вводу чату.

Перетворюйте голос на текст у улюблених AI-чатах. Розширення додає плаваючу панель мікрофона в інтерфейс чату: ви говорите замість того, щоб друкувати — без зайвих застосунків, акаунтів та хмарних сервісів, усе працює в браузері.

Диктування до трьох разів швидше за друкування. Зручно для довгих запитів без рук — на прогулянці, на кухні або щоб розвантажити кисті, — а також для доступності: дислексія, тунельний синдром, артрит чи обмеження рухливості.

Голосові команди керують усім без кліків миші: скажіть «надіслати», «очистити», «скасувати» або «новий абзац», перемкніть мову розпізнавання або встановіть таймер автонадсилання — повідомлення надійде саме, коли ви замовкнете. Автозаміни фраз виправляють слова, які розпізнавач пише з помилками, — автоматично та будь-якою мовою.

Близько 30 мов диктування — українська, англійська, російська, іспанська, французька, німецька, португальська, гінді, корейська, китайська та інші — з миттєвим перемиканням між обраними під час диктування.

Основні можливості:
- Розпізнавання мови в реальному часі в полях введення підтримуваних AI-чатів
- Автовідправка після налаштовуваної паузи — таймер із паузою за кліком
- Режим Push-to-Talk (як рація) — затисніть клавішу, говоріть, відпустіть — запис зупиниться
- Згортна плаваюча панель і кнопка мікрофона — перетягування, позиція зберігається
- Регулювання ширини контенту ChatGPT (до 300%)
- Вибір теми: світла / темна / системна
- Голосові команди розділових знаків мовою диктування (~30 мов)
- Автозаміна слів будь-якою мовою без урахування регістру
- Обрані мови з миттєвим пошуком
- Звукове сповіщення при автовідправці
- Popup у тулбарі: центрування елементів, відкриття налаштувань
- Підтримка багатьох мов розпізнавання

Ваші голосові дані не залишають пристрій. Уся обробка відбувається в браузері через вбудований Web Speech API.

**Що нового**

**Версія 3.1**
- Додано підтримку Kimi, Qwen, Grok, Z.ai і Perplexity: диктування, голосові команди, заміни фраз, перемикання мови й автовідправка працюють через адаптери конкретних сайтів.
- Додано пряму інтеграцію з редакторами Lexical і Tiptap: багаторядковий текст надійно вставляється, замінюється й очищається в сучасних полях введення.
- Бейджі сайтів у налаштуваннях тепер відкривають потрібний чат у новій вкладці.
- Kimi за замовчуванням відкривається з англійським інтерфейсом для некитайських браузерів; нова настройка лише для Qwen вмикає темну тему самого сайту.
- Виправлено потрапляння слова команди «надіслати» в надіслане повідомлення.

**Версія 3.0**
- Голосові команди: скажіть «скасувати», щоб прибрати останню фразу, «заголовна» — наступне слово з великої літери, «абзац» — перенесення рядка, «відступ» — табуляція. Команди працюють десятками мов і вмикаються в налаштуваннях.

**Версія 2.9**
- Виправлено автовідправку в ChatGPT і DeepSeek: таймер тепер справді надсилає повідомлення (pointer-події + Enter), а не просто очищає поле, і більше не може клацнути по наших плаваючих кнопках замість кнопки надсилання сайту.
- У цей реліз увійшли вибір мови інтерфейсу, запам'ятовування позиції мікрофона, прилипання до країв і прохання оцінити розширення.

**Версія 2.8**
- Один активний мікрофон на всі вкладки: запуск диктування в ChatGPT або DeepSeek вимикає його на іншій вкладці — сесії більше не перетинаються.
- Відлік за тишею тепер працює лише коли є що надіслати — порожнє поле не викличе автовідправку.
- Диктування в порожнє поле тепер починається з великої літери.
- Після першого диктування один раз з'явиться пропозиція залишити відгук у Chrome Web Store — там можна й попросити нову функцію.
- Вибір мови інтерфейсу — панель налаштувань можна перемкнути на будь-яку з 9 мов незалежно від мови браузера.

**Версія 2.7**
- Нове: диктовка тепер працює і в DeepSeek (chat.deepseek.com) — там також підтримуються мікрофон, автовідправка, Push-to-Talk і голосова пунктуація.
- Налаштування тепер залежать від сайту — опції, які стосуються лише ChatGPT (наприклад, ширина контенту), приховані на DeepSeek.
- Сповіщення у спливаючому вікні тепер називає обидва підтримувані сайти.
- Плашки сайтів у шапці налаштувань показують, чиї опції ви редагуєте — неактивна підказує перейти на її вкладку.
- Нова опція: звуковий відлік останніх секунд перед автовідправкою — на вибір 3 або 5 секунд.

**Версія 2.6**
- Виправлено диктування в оновленому інтерфейсі ChatGPT — розширення тепер підтримує і старе, і нове поле вводу.
- Мікрофон тепер автоматично повторює спробу при мережевих помилках замість тихої зупинки.
- Мікрофон вимикається з першого кліка, навіть коли триває повторна спроба підключення.
- Регулювання ширини контенту перероблено під новий інтерфейс ChatGPT — застосовується миттєво до нових і повідомлень, що стрімляться, без мерехтіння.
- Нова кнопка «Скинути» біля слайдера ширини повертає значення 100%.
- Перемикання теми знову працює — тема самої сторінки ChatGPT могла примусово тримати вікно налаштувань у темному режимі.
- Чекбокси тепер добре видимі в темній темі (нативні були невидимі в новому оформленні ChatGPT).
- Налаштування стали компактнішими: довгі підказки згорнуто в тултипи за значком ⓘ.
- Popup розширення показує зрозуміле сповіщення, якщо активна вкладка — не ChatGPT, замість тихої помилки.
- Важливо: OpenAI змінила внутрішню будову інтерфейсу ChatGPT. Якщо після майбутніх редизайнів диктування знову зламається — ми випустимо виправлення найближчим часом.

**Версія 2.5**
- Масштабна оптимізація продуктивності: плавніше перетягування, швидший рендерінг розпізнавання мови, менше навантаження на головний потік під час стрімінгу ChatGPT.
- Вибір теми: Світла / Темна / Системна — темний режим повністю перероблено та він слідкує за ОС у реальному часі.
- Голосові команди розділових знаків тепер працюють мовою диктування (~30 мов) — скажіть «кома» або "comma" й отримайте «,» без зайвого пробілу.
- Автозаміна слів тепер працює будь-якою мовою та не залежить від регістру.
- Вибір мови з миттєвим пошуком та списком із прокручуванням.
- Слайдер ширини контенту розширено до 300% і він стійкий до змін верстки ChatGPT.
- Popup розширення: кнопки «Центрувати мікрофон», «Центрувати панель» та «Відкрити налаштування».
- Плаваючі елементи надійно тримають позицію — позиції за межами екрана відновлюються та притискаються до країв.
- Видалено застарілу опцію «Автопродовження відповідей».

**Версія 2.4**
- Більш плавне розпізнавання мови — пробіли між словами з’являються одразу, а не після фіналізації.
- Покращення безпеки та надійності: обмежено доступ до ресурсів розширення, виправлено витоки обробників повідомлень.
- Вікно налаштувань оновлено візуально: сучасний заголовок, картковий макет, двоколонкова сітка мов і компактний підвал.

**Версія 2.3**
- Підтримка перенесення рядка під час диктування — натисніть Shift+Enter, поки мікрофон увімкнено.
- Порада: зробіть коротку паузу перед переносом рядка, щоб текст застосувався.
- Виправлено дублювання тексту під час активного розпізнавання мови.
- Ручні правки тепер зберігаються під час диктування.
- Перероблено вікно налаштувань: кнопка закриття (X), покращений макет.

**Версія 2.2**
- Покращено надійність розпізнавання мови.
- Повна багатомовність: EN, RU, ES, UK, ZH, KO, FR, PT, HI.
- Удосконалено макет вікна налаштувань.
- Покращено роботу режиму рації.


---

## Chinese (zh)

**Title**  
AI 聊天语音输入

**Short description**  
在 ChatGPT、DeepSeek、Kimi、Qwen、Grok、Z.ai 和 Perplexity 中说话代替打字。静音自动发送、语音命令、短语替换、一键通模式。

**Full description**  
适用于 ChatGPT、DeepSeek、Kimi、Qwen、Grok、Z.ai 和 Perplexity 的语音输入——在聊天输入框中直接语音转文字。

在您喜爱的 AI 聊天中将语音转换为文字。这款语音识别扩展在聊天界面中添加浮动麦克风面板，让您说话代替打字——无需额外应用、账号或云服务，一切都在浏览器中运行。

听写比打字快三倍。无论是散步、做饭还是休息双手时免提编写长篇提示词都非常完美；对无障碍需求也很有帮助：阅读障碍、腕管综合征、关节炎或行动不便。

语音命令让您无需触碰鼠标即可控制一切：说“发送”、“清除”、“撤销”或“新段落”，切换识别语言，或设置静音自动发送计时器——当您停止说话时消息会自动发送。自定义短语替换可以自动修正识别器写错的词，支持任何语言。

支持约 30 种听写语言——中文、英语、俄语、西班牙语、法语、德语、葡萄牙语、印地语、韩语、乌克兰语等——并可在听写过程中即时切换常用语言。

主要功能：
- 支持的 AI 聊天输入框中的实时语音转文字
- 可配置的静音后自动发送 — 可点击暂停的倒计时
- 一键通（对讲机）模式 — 按住按键，说话，松开停止
- 可折叠的浮动面板和麦克风按钮 — 随意拖动，位置自动保存
- 调整 ChatGPT 内容宽度（最高300%）
- 主题选择器：浅色 / 深色 / 系统
- 听写语言中的语音标点命令（约30种语言）
- 任意语言的单词替换，不区分大小写
- 收藏语言并支持即时搜索
- 自动发送时的声音提示
- 工具栏弹窗：居中控件、打开设置
- 支持多种识别语言

您的语音数据永远不会离开您的设备。所有处理都在浏览器内通过内置的 Web Speech API 完成。

**更新内容**

**版本 3.1**
- 新增对 Kimi、Qwen、Grok、Z.ai 和 Perplexity 的支持：听写、语音命令、短语替换、语言切换和静音自动发送现在都使用站点专用输入适配器。
- 新增 Lexical 和 Tiptap 编辑器直接集成，可在现代聊天输入框中可靠插入、替换和清除多行文本。
- 设置中的网站徽章现在会在新标签页中打开对应的聊天。
- Kimi 在非中文浏览器中默认使用英文界面；新增 Qwen 专用设置，可启用网站自身的深色主题。
- 修复了“发送”语音命令会将命令词带入已发送消息的问题。

**版本 3.0**
- 语音命令：说"撤销"删除上一段，说"大写"让下一个词首字母大写，说"段落"换行，说"缩进"插入制表符。支持数十种语言，可在设置中开启。

**版本 2.9**
- 修复了 ChatGPT 和 DeepSeek 上的自动发送：计时器现在会真正发送消息（指针事件 + Enter 回退），而不是只清空输入框，并且不会再误点扩展自身的浮动按钮而不是网站的发送按钮。
- 此版本包含界面语言选择、麦克风位置记忆、屏幕边缘吸附和评分请求。

**版本 2.8**
- 各标签页只保留一个活跃麦克风：在 ChatGPT 或 DeepSeek 上开始听写会关闭另一页——会话不再重叠。
- 倒计时现在仅在有文本可发送时运行——空白输入框绝不会触发自动发送。
- 向空白输入框听写时现在会以大写字母开头。
- 首次听写后可能会显示一次性提示，邀请您在 Chrome 应用商店留下评价——这也是提出新功能建议的好地方。
- 界面语言选择器——设置面板可独立于浏览器语言切换为 9 种界面语言之一。

**版本 2.7**
- 新增：听写现在也可在 DeepSeek（chat.deepseek.com）上使用——麦克风、自动发送、按键说话和语音标点均已支持。
- 设置现在按站点显示——仅适用于 ChatGPT 的选项（如内容宽度）在 DeepSeek 上隐藏。
- 弹出窗口提示现在会列出两个受支持的网站。
- 设置标题栏中的站点徽章显示您正在编辑哪个站点的选项——未激活的徽章提示切换到其标签页。
- 新选项：倒计时最后几秒发出警告提示音——可选3秒或5秒警告。

**版本 2.6**
- 修复了重新设计的 ChatGPT 界面上的听写功能 — 扩展现在同时支持旧版和新版输入框。
- 麦克风在网络错误时现在会自动重试，而不是静默停止。
- 即使在重试等待期间，麦克风也能一键关闭。
- 针对新 ChatGPT 布局重做了内容宽度控制 — 对新消息和流式消息即时生效，无闪烁。
- 内容宽度滑块旁新增"重置"按钮，可恢复默认的 100%。
- 主题切换恢复正常 — ChatGPT 页面自身的主题可能会强制设置窗口为深色模式。
- 复选框现在在深色模式下清晰可见（在 ChatGPT 新设计中原生复选框不可见）。
- 设置界面更简洁：长提示收起至 ⓘ 图标的工具提示中。
- 当活动标签页不是 ChatGPT 时，扩展弹出菜单会显示明确提示，而不是静默失败。
- 注意：OpenAI 更改了 ChatGPT 的内部设计。如果未来的改版再次导致听写失效，我们将尽快发布修复。

**版本 2.5**
- 重大性能优化：更流畅的拖拽、更快的语音识别渲染，以及减少 ChatGPT 流式传输期间的主线程工作。
- 主题选择器：浅色 / 深色 / 系统 — 深色模式全面重新设计并实时跟随操作系统。
- 语音标点命令现在支持您的听写语言（约30种语言）— 说"逗号"或"comma"即可得到","，不会有多余空格。
- 单词替换现在支持任何语言且不区分大小写。
- 语言选择器支持即时搜索和滚动列表。
- 内容宽度滑块扩展至300%，并能适应 ChatGPT 布局变化。
- 扩展弹出菜单：居中麦克风、居中面板和打开设置按钮。
- 浮动控件可靠地保持位置 — 超出屏幕的位置会被恢复并限制在视口内。
- 移除了过时的"自动继续"选项。

**版本 2.4**
- 更流畅的临时语音识别间距 — 空格会在识别单词时立即出现，而不是等到最终确定后才显示。
- 安全性与可靠性增强：收紧资源暴露范围，并修复消息处理程序泄漏。
- 设置窗口视觉升级：现代标题、卡片布局、双列语言网格、紧凑页脚。

**版本 2.3**
- 口述时支持换行 — 麦克风开启时按 Shift+Enter。
- 提示：插入换行前先短暂暂停，让当前文本生效。
- 修复了语音识别过程中重新定位时出现的文本重复问题。
- 口述时手动编辑现在会被保留。
- 设置窗口重新设计：关闭按钮 (X)，更简洁的布局。

**版本 2.2**
- 语音识别可靠性提高。
- 完整国际化支持：英语、俄语、西班牙语、乌克兰语、中文、韩语、法语、葡萄牙语、印地语。
- 设置窗口布局优化。
- 一键通（对讲机）处理改进。


---

## Korean (ko)

**Title**  
AI 채팅 음성 입력

**Short description**  
ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai, Perplexity에서 타이핑 대신 말하세요. 침묵 시 자동 전송, 음성 명령, 구문 대체, 무전기 모드.

**Full description**  
ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai, Perplexity용 음성 입력 — 채팅 입력란에서 바로 음성을 텍스트로 변환합니다.

좋아하는 AI 채팅에서 음성을 텍스트로 변환하세요. 이 음성 인식 확장 프로그램은 채팅 인터페이스에 플로팅 마이크 패널을 추가하여 타이핑 대신 말할 수 있게 해줍니다. 추가 앱, 계정, 클라우드 서비스 없이 모든 것이 브라우저에서 실행됩니다.

받아쓰기는 타이핑보다 최대 세 배 빠릅니다. 걷거나 요리하거나 손을 쉬면서 긴 프롬프트를 핸즈프리로 작성하기에 좋고, 난독증, 손목터널증후군, 관절염, 운동 장애가 있는 사용자의 접근성에도 도움이 됩니다.

음성 명령으로 마우스 없이 모든 것을 제어하세요. “보내기”, “지우기”, “실행 취소”, “새 단락”이라고 말하거나, 인식 언어를 전환하거나, 자동 전송 타이머를 설정하세요. 말을 멈추면 메시지가 자동으로 전송됩니다. 사용자 지정 문구 대체는 인식기가 틀리게 쓰는 단어를 어떤 언어에서든 자동으로 고칩니다.

한국어, 영어, 러시아어, 스페인어, 프랑스어, 독일어, 포르투갈어, 힌디어, 중국어, 우크라이나어 등 약 30개 받아쓰기 언어를 지원하며, 받아쓰기 중에도 즐겨찾는 언어로 즉시 전환할 수 있습니다.

주요 기능:
- 지원되는 AI 채팅 입력 필드의 실시간 음성 인식
- 구성 가능한 침묵 후 자동 전송 — 클릭으로 일시 정지 가능한 카운트다운
- 푸시 투 토크(무전기) 모드 — 키를 누르고, 말하고, 놓으면 중지
- 접이식 플로팅 패널과 마이크 버튼 — 자유롭게 드래그, 위치 자동 저장
- ChatGPT 콘텐츠 너비 조정(최대 300%)
- 테마 선택기: 라이트 / 다크 / 시스템
- 받아쓰기 언어의 음성 문장 부호 명령(~30개 언어)
- 모든 언어의 단어 치환, 대소문자 무관
- 즉시 검색 가능한 즐겨찾기 언어
- 자동 전송 시 소리 알림
- 툴바 팝업: 컨트롤 가운데 정렬, 설정 열기
- 다양한 인식 언어 지원

음성 데이터는 절대 기기를 떠나지 않습니다. 모든 처리는 내장된 Web Speech API를 사용하여 브라우저 내부에서 이루어집니다.

**업데이트 내용**

**버전 3.1**
- Kimi, Qwen, Grok, Z.ai, Perplexity 지원을 추가했습니다. 받아쓰기, 음성 명령, 문구 대체, 언어 전환, 무음 자동 전송이 사이트별 작성기 어댑터를 사용합니다.
- Lexical 및 Tiptap 편집기 직접 통합을 추가해 여러 줄 텍스트를 안정적으로 삽입, 교체, 삭제할 수 있습니다.
- 설정의 사이트 배지를 클릭하면 해당 채팅이 새 탭에서 열립니다.
- Kimi가 중국어가 아닌 브라우저에서는 영어 인터페이스로 기본 설정됩니다. Qwen 전용 새 설정으로 사이트 자체의 다크 테마를 켤 수 있습니다.
- “보내기” 음성 명령이 전송된 메시지에 명령 단어를 포함하던 문제를 수정했습니다.

**버전 3.0**
- 음성 명령: "취소"로 마지막 문구 삭제, "대문자"로 다음 단어를 대문자로, "단락"으로 줄 바꿈, "들여쓰기"로 탭을 삽입합니다. 수십 개 언어에서 작동하며 설정에서 켤 수 있습니다.

**버전 2.9**
- ChatGPT와 DeepSeek 자동 전송 수정: 타이머가 입력을 지우기만 하는 대신 실제로 전송합니다(pointer 이벤트 + Enter 폴백). 이제 사이트의 전송 버튼 대신 확장 프로그램의 플로팅 버튼을 클릭할 수 없습니다.
- 이번 릴리스에는 인터페이스 언어 선택, 마이크 위치 기억, 화면 가장자리 스냅, 리뷰 요청이 포함됩니다.

**버전 2.8**
- 모든 탭에서 마이크는 하나만 활성화됩니다: ChatGPT 또는 DeepSeek에서 받아쓰기를 시작하면 다른 탭은 꺼집니다 — 세션이 겹치지 않습니다.
- 이제 카운트다운은 보낼 텍스트가 있을 때만 작동합니다 — 빈 입력란은 자동 전송을 유발하지 않습니다.
- 빈 필드에 받아쓰기를 시작하면 첫 글자가 대문자로 입력됩니다.
- 첫 받아쓰기 후 Chrome 웹 스토어 리뷰를 남기라는 안내가 한 번 표시될 수 있습니다 — 다음 기능을 요청하기 좋은 곳입니다.
- 인터페이스 언어 선택 — 브라우저 언어와 관계없이 설정 패널을 9개 UI 언어 중 하나로 전환할 수 있습니다.

**버전 2.7**
- 신규: DeepSeek(chat.deepseek.com)에서도 받아쓰기가 작동합니다 — 마이크, 자동 전송, Push-to-Talk, 음성 문장 부호 모두 지원됩니다.
- 설정이 이제 사이트에 따라 표시됩니다 — 콘텐츠 너비처럼 ChatGPT 전용 옵션은 DeepSeek에서 숨겨집니다.
- 팝업 안내에 이제 지원되는 두 사이트가 모두 표시됩니다.
- 설정 헤더의 사이트 배지가 현재 편집 중인 사이트를 표시합니다 — 비활성 배지는 해당 탭으로 전환하라고 안내합니다.
- 새 옵션: 카운트다운 마지막 몇 초에 경고음 — 3초 또는 5초 경고 선택 가능.

**버전 2.6**
- 새로 디자인된 ChatGPT 인터페이스에서 받아쓰기 수정 — 확장 프로그램이 이제 이전 및 새 입력 필드를 모두 지원합니다.
- 네트워크 오류 시 마이크가 조용히 멈추지 않고 자동으로 재시도합니다.
- 재시도 대기 중에도 마이크가 첫 클릭에 꺼집니다.
- 새 ChatGPT 레이아웃에 맞게 콘텐츠 너비 컨트롤을 재작업 — 새 메시지와 스트리밍 메시지에 깜빡임 없이 즉시 적용됩니다.
- 콘텐츠 너비 슬라이더 옆에 기본값 100%로 되돌리는 새 "초기화" 버튼이 추가되었습니다.
- 테마 전환 다시 작동 — ChatGPT 페이지 자체 테마가 설정 창을 다크 모드로 고정할 수 있었습니다.
- 체크박스가 이제 다크 모드에서도 선명하게 보입니다(새 ChatGPT 디자인에서 기본 체크박스는 보이지 않았습니다).
- 설정이 더 간결해졌습니다: 긴 힌트는 ⓘ 아이콘의 툴팁으로 이동했습니다.
- 활성 탭이 ChatGPT가 아닐 때 확장 프로그램 팝업이 조용히 실패하는 대신 명확한 안내를 표시합니다.
- 참고: OpenAI가 ChatGPT의 내부 디자인을 변경했습니다. 향후 리디자인으로 받아쓰기가 다시 중단되면 최대한 빨리 수정을 배포하겠습니다.

**버전 2.5**
- 주요 성능 최적화: 더 부드러운 드래그, 더 빠른 음성 인식 렌더링, ChatGPT 스트리밍 중 메인 스레드 작업 감소.
- 테마 선택기: 라이트 / 다크 / 시스템 — 다크 모드가 완전히 새로 디자인되고 OS를 실시간으로 따릅니다.
- 음성 문장 부호 명령이 이제 받아쓰기 언어로 작동합니다(~30개 언어) — "쉼표" 또는 "comma"라고 말하면 불필요한 공백 없이 ","가 입력됩니다.
- 단어 치환이 이제 모든 언어에서 작동하며 대소문자를 구분하지 않습니다.
- 즉시 검색과 스크롤 목록이 있는 언어 선택기.
- 콘텐츠 너비 슬라이더가 300%까지 확장되고 ChatGPT 레이아웃 변경에 강해졌습니다.
- 확장 프로그램 팝업: 마이크 가운데 정렬, 패널 가운데 정렬, 설정 열기 버튼.
- 플로팅 컨트롤이 위치를 안정적으로 유지 — 화면 밖 위치는 복구되어 뷰포트 안으로 제한됩니다.
- 더 이상 사용되지 않는 "자동 계속" 옵션을 제거했습니다.

**버전 2.4**
- 더 부드러운 중간 음성 인식 간격 — 단어가 인식되는 즉시 공백이 표시되어 최종 변환 후에만 나타나지 않습니다.
- 보안 및 안정성 강화: 리소스 노출을 줄이고 메시지 핸들러 누수를 수정했습니다.
- 설정 모달 UI 개선: 현대적인 헤더, 카드 레이아웃, 2열 언어 그리드, 컴팩트한 푸터.

**버전 2.3**
- 받아쓰기 중 줄 바꿈 지원 — 마이크가 켜져 있을 때 Shift+Enter를 누르세요.
- 팁: 줄 바꿈을 삽입하기 전에 현재 텍스트가 적용되도록 잠시 멈추세요.
- 진행 중인 음성 인식 중 재기본화가 발생할 때 발생하던 텍스트 중복 문제를 수정했습니다.
- 받아쓰기 중 수동 편집이 이제 보존됩니다.
- 설정 창 재설계: 닫기 버튼(X), 더 깔끔한 레이아웃.

**버전 2.2**
- 음성 인식 안정성 향상.
- 완전한 i18n 지역화: 영어, 러시아어, 스페인어, 우크라이나어, 중국어, 한국어, 프랑스어, 포르투갈어, 힌디어.
- 설정 모달 레이아웃 개선.
- 푸시 투 토크 처리 개선.


---

## French (fr)

**Title**  
Dictée vocale pour les chats IA

**Short description**  
Parlez au lieu de taper dans ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai et Perplexity. Envoi automatique en cas de silence, commandes vocales, remplacements de phrases, mode talkie-walkie.

**Full description**  
Saisie vocale pour ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai et Perplexity — dictée vocale directement dans le champ de saisie du chat.

Transformez votre voix en texte dans vos chats IA préférés. Cette extension de reconnaissance vocale ajoute un panneau micro flottant à l’interface du chat : parlez au lieu de taper — sans application, compte ni service cloud supplémentaire, tout fonctionne dans votre navigateur.

La dictée est jusqu’à trois fois plus rapide que la frappe. Idéale pour rédiger de longs prompts mains libres — en marchant, en cuisinant ou en reposant vos mains — et pour l’accessibilité : dyslexie, canal carpien, arthrite ou difficultés motrices.

Les commandes vocales contrôlent tout sans toucher la souris : dites « envoyer », « effacer », « annuler » ou « nouveau paragraphe », changez la langue de reconnaissance ou réglez le minuteur d’envoi automatique — le message part tout seul quand vous vous taisez. Les remplacements de phrases corrigent automatiquement les mots mal reconnus, dans n’importe quelle langue.

Environ 30 langues de dictée — français, anglais, russe, espagnol, allemand, portugais, hindi, coréen, chinois, ukrainien et plus — avec bascule instantanée entre langues favorites pendant la dictée.

Fonctionnalités principales :
- Reconnaissance vocale en temps réel dans les champs de chat IA pris en charge
- Envoi automatique après une pause configurable — minuteur cliquable
- Mode Push-to-Talk (talkie-walkie) — maintenez la touche, parlez, relâchez pour arrêter
- Panneau flottant et bouton micro pliables — glissez où vous voulez, position mémorisée
- Ajustement de la largeur du contenu ChatGPT (jusqu'à 300%)
- Sélecteur de thème : clair / sombre / système
- Commandes vocales de ponctuation dans votre langue de dictée (~30 langues)
- Remplacements de mots dans n'importe quelle langue, insensible à la casse
- Langues favorites avec recherche instantanée
- Notification sonore lors de l'envoi automatique
- Popup dans la barre d'outils : centrer les contrôles, ouvrir les paramètres
- Prise en charge de plusieurs langues de reconnaissance

Vos données vocales ne quittent jamais votre appareil. Tout le traitement s'effectue dans le navigateur via l'API Web Speech intégrée.

**Nouveautés**

**Version 3.1**
- Ajout de la prise en charge de Kimi, Qwen, Grok, Z.ai et Perplexity : dictée, commandes vocales, remplacements, changement de langue et envoi automatique utilisent des adaptateurs propres à chaque site.
- Ajout d’une intégration directe aux éditeurs Lexical et Tiptap pour insérer, remplacer et effacer le texte multiligne de façon fiable.
- Les badges de sites dans les réglages ouvrent désormais le chat correspondant dans un nouvel onglet.
- Kimi utilise par défaut son interface anglaise pour les navigateurs non chinois ; nouveau réglage réservé à Qwen activant le thème sombre du site lui-même.
- Correction : la commande vocale « envoyer » n’insère plus le mot de commande dans le message envoyé.

**Version 3.0**
- Commandes vocales : dites "annuler" pour supprimer la dernière phrase, "majuscule" pour mettre le mot suivant en majuscule, "paragraphe" pour un saut de ligne et "retrait" pour une tabulation. Elles fonctionnent dans des dizaines de langues et s'activent dans les réglages.

**Version 2.9**
- Correction de l'envoi automatique sur ChatGPT et DeepSeek : le minuteur envoie désormais réellement (événements pointer + Enter) au lieu de vider le champ, et ne peut plus cliquer sur les boutons flottants de l'extension à la place du bouton d'envoi du site.
- Cette version inclut le sélecteur de langue, la mémorisation de la position du micro, l'aimantation aux bords et l'invitation à noter l'extension.

**Version 2.8**
- Un seul micro actif entre les onglets : lancer la dictée sur ChatGPT ou DeepSeek coupe l'autre — fini les sessions qui se chevauchent.
- Le compte à rebours ne tourne que s'il y a du texte à envoyer — un champ vide ne déclenche jamais l'envoi automatique.
- La dictée dans un champ vide commence désormais par une majuscule.
- Après votre première dictée, une invitation unique peut vous proposer de laisser un avis sur le Chrome Web Store — l'endroit idéal pour demander une fonctionnalité.
- Sélecteur de langue de l'interface — le panneau de réglages peut passer sur l'une des 9 langues indépendamment du navigateur.

**Version 2.7**
- Nouveau : la dictée fonctionne désormais aussi sur DeepSeek (chat.deepseek.com) — micro, envoi automatique, Push-to-Talk et ponctuation vocale inclus.
- Les réglages dépendent désormais du site : les options propres à ChatGPT (comme la largeur du contenu) sont masquées sur DeepSeek.
- La notification de la fenêtre contextuelle mentionne désormais les deux sites pris en charge.
- Les badges de site dans l'en-tête des réglages indiquent quel site vous modifiez — le badge inactif suggère de basculer sur son onglet.
- Nouvelle option : bips d'avertissement sur les dernières secondes du compte à rebours — avertissement de 3 s ou 5 s.

**Version 2.6**
- Dictée corrigée sur la nouvelle interface de ChatGPT — l'extension prend désormais en charge l'ancien et le nouveau champ de saisie.
- Le micro retente automatiquement en cas d'erreur réseau au lieu de s'arrêter silencieusement.
- Le micro s'éteint dès le premier clic, même pendant une tentative de reconnexion.
- Réglage de la largeur du contenu repensé pour la nouvelle interface de ChatGPT — s'applique instantanément aux messages nouveaux et en streaming, sans scintillement.
- Nouveau bouton Réinitialiser à côté du curseur de largeur pour revenir à 100 %.
- Le sélecteur de thème refonctionne — le thème de la page ChatGPT pouvait forcer la fenêtre de réglages en mode sombre.
- Les cases à cocher sont désormais bien visibles en mode sombre (les natives étaient invisibles avec le nouveau design de ChatGPT).
- Réglages plus compacts : les longues aides sont regroupées derrière une icône ⓘ.
- Le popup de l'extension affiche un message clair quand l'onglet actif n'est pas ChatGPT au lieu d'échouer silencieusement.
- Remarque : OpenAI a modifié la conception interne de ChatGPT. Si un futur redesign casse à nouveau la dictée, nous publierons un correctif au plus vite.

**Version 2.5**
- Optimisation majeure des performances : glisser plus fluide, rendu plus rapide de la reconnaissance vocale et moins de travail sur le thread principal pendant le streaming de ChatGPT.
- Sélecteur de thème : Clair / Sombre / Système — le mode sombre est entièrement restylé et suit l'OS en temps réel.
- Les commandes vocales de ponctuation fonctionnent désormais dans votre langue de dictée (~30 langues) — dites « virgule » ou "comma" et obtenez « , » sans espace superflu.
- Les remplacements de mots fonctionnent désormais dans n'importe quelle langue et ignorent la casse.
- Sélecteur de langue avec recherche instantanée et liste défilante.
- Curseur de largeur de contenu étendu à 300 % et résistant aux changements de mise en page de ChatGPT.
- Popup de l'extension : boutons Centrer le micro, Centrer le panneau et Ouvrir les paramètres.
- Les contrôles flottants conservent leur position de façon fiable — les positions hors écran sont récupérées et limitées au viewport.
- Suppression de l'option obsolète « Continuer automatiquement ».

**Version 2.4**
- Espacement plus fluide des résultats intermédiaires de reconnaissance vocale — les espaces apparaissent au fur et à mesure que les mots sont reconnus, au lieu d'apparaître après finalisation.
- Renforcement de la sécurité et de la fiabilité : exposition des ressources réduite et fuites de gestionnaires de messages corrigées.
- Modal des paramètres rafraîchi visuellement : en-tête moderne, disposition en cartes, grille de langues sur deux colonnes et pied de page compact.

**Version 2.3**
- Prise en charge des sauts de ligne pendant la dictée — appuyez sur Shift+Entrée pendant que le micro est allumé.
- Conseil : faites une courte pause avant d'insérer un saut de ligne pour que le texte actuel soit appliqué.
- Correction de la duplication de texte lors du rebasing pendant la reconnaissance vocale.
- Les éditions manuelles sont désormais conservées pendant la dictée.
- Redesign du modal des paramètres : bouton de fermeture (X), mise en page plus propre.

**Version 2.2**
- Fiabilité de la reconnaissance vocale améliorée.
- Localisation i18n complète : EN, RU, ES, UK, ZH, KO, FR, PT, HI.
- Mise en page du modal de paramètres affinée.
- Gestion du Push-to-Talk améliorée.


---

## Portuguese (pt)

**Title**  
Ditado por voz para chats de IA

**Short description**  
Fale em vez de digitar no ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai e Perplexity. Envio automático em silêncio, comandos de voz, substituições de frases, modo rádio.

**Full description**  
Digitação por voz para ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai e Perplexity — reconhecimento de fala direto no campo de entrada do chat.

Transforme sua voz em texto nos seus chats de IA favoritos. Esta extensão de reconhecimento de fala adiciona um painel flutuante de microfone à interface do chat: fale em vez de digitar — sem aplicativos extras, contas ou serviços de nuvem, tudo funciona no seu navegador.

Ditar é até três vezes mais rápido que digitar. Perfeito para escrever prompts longos com as mãos livres — caminhando, cozinhando ou descansando as mãos — e para acessibilidade: dislexia, LER, artrite ou dificuldades motoras.

Os comandos de voz controlam tudo sem tocar no mouse: diga “enviar”, “limpar”, “desfazer” ou “novo parágrafo”, mude o idioma de reconhecimento ou ajuste o temporizador de envio automático — a mensagem é enviada sozinha quando você para de falar. As substituições de frases corrigem automaticamente as palavras que o reconhecedor erra, em qualquer idioma.

Cerca de 30 idiomas de ditado — português, inglês, russo, espanhol, francês, alemão, hindi, coreano, chinês, ucraniano e mais — com troca instantânea entre idiomas favoritos durante o ditado.

Principais recursos:
- Reconhecimento de voz em tempo real nos campos de entrada de chats de IA compatíveis
- Envio automático após uma pausa configurável — temporizador clicável
- Modo Push-to-Talk (rádio) — segure a tecla, fale, solte para parar
- Painel flutuante e botão de microfone dobráveis — arraste para onde quiser, posição salva
- Ajuste da largura do conteúdo do ChatGPT (até 300%)
- Seletor de tema: claro / escuro / sistema
- Comandos de pontuação por voz no seu idioma de ditado (~30 idiomas)
- Substituições de palavras em qualquer idioma, sem distinção de maiúsculas
- Idiomas favoritos com busca instantânea
- Notificação sonora ao enviar automaticamente
- Popup na barra de ferramentas: centralizar controles, abrir configurações
- Suporte a vários idiomas de reconhecimento

Seus dados de voz nunca saem do seu dispositivo. Todo o processamento ocorre dentro do navegador usando a API Web Speech integrada.

**Novidades**

**Versão 3.1**
- Adicionado suporte para Kimi, Qwen, Grok, Z.ai e Perplexity: ditado, comandos de voz, substituições, troca de idioma e envio automático usam adaptadores específicos de cada site.
- Adicionada integração direta com os editores Lexical e Tiptap para inserir, substituir e limpar texto multilinha de forma confiável.
- Os selos de sites nas configurações agora abrem o chat correspondente em uma nova guia.
- Kimi usa por padrão sua interface em inglês em navegadores não chineses; nova configuração exclusiva do Qwen ativa o tema escuro do próprio site.
- Corrigido: o comando de voz “enviar” não insere mais a palavra do comando na mensagem enviada.

**Versão 3.0**
- Comandos de voz: diga "desfazer" para remover a última frase, "maiúscula" para escrever a próxima palavra com maiúscula, "parágrafo" para uma quebra de linha e "recuo" para uma tabulação. Funcionam em dezenas de idiomas e podem ser ativados nas configurações.

**Versão 2.9**
- Corrigido o envio automático no ChatGPT e DeepSeek: o temporizador agora envia de verdade (eventos de ponteiro + Enter) em vez de apenas limpar o campo, e não pode mais clicar nos botões flutuantes da extensão no lugar do botão de envio do site.
- Esta versão inclui seletor de idioma da interface, memória de posição do microfone, encaixe nas bordas e pedido de avaliação.

**Versão 2.8**
- Um único microfone ativo entre abas: iniciar o ditado no ChatGPT ou DeepSeek silencia a outra — sem sessões sobrepostas.
- A contagem regressiva só corre quando há texto para enviar — um campo vazio nunca dispara o envio automático.
- O ditado num campo vazio agora começa com letra maiúscula.
- Após seu primeiro ditado, um convite único pode sugerir deixar uma avaliação na Chrome Web Store — um ótimo lugar para pedir o próximo recurso.
- Seletor de idioma da interface — o painel de configurações pode ser alternado para qualquer um dos 9 idiomas independentemente do navegador.

**Versão 2.7**
- Novo: o ditado agora também funciona no DeepSeek (chat.deepseek.com) — com microfone, envio automático, Push-to-Talk e pontuação por voz.
- As configurações agora dependem do site — opções exclusivas do ChatGPT (como a largura do conteúdo) ficam ocultas no DeepSeek.
- O aviso do popup agora menciona os dois sites suportados.
- Os selos de site no cabeçalho das configurações mostram qual site você está editando — o selo inativo sugere trocar para a aba dele.
- Nova opção: bipes de aviso nos últimos segundos da contagem regressiva — aviso de 3 s ou 5 s.

**Versão 2.6**
- Ditado corrigido na interface redesenhada do ChatGPT — a extensão agora suporta o campo de entrada antigo e o novo.
- O microfone agora tenta novamente automaticamente em erros de rede em vez de parar silenciosamente.
- O microfone desliga no primeiro clique, mesmo com uma nova tentativa em andamento.
- Controle de largura de conteúdo reformulado para o novo ChatGPT — aplica-se instantaneamente a mensagens novas e em streaming, sem piscar.
- Novo botão Redefinir ao lado do controle de largura que volta ao padrão de 100%.
- O seletor de tema voltou a funcionar — o tema da própria página do ChatGPT podia forçar a janela de configurações para o modo escuro.
- As caixas de seleção agora são claramente visíveis no modo escuro (as nativas eram invisíveis no novo design do ChatGPT).
- Configurações mais compactas: dicas longas foram recolhidas em tooltips atrás do ícone ⓘ.
- O popup da extensão mostra um aviso claro quando a aba ativa não é o ChatGPT em vez de falhar silenciosamente.
- Nota: a OpenAI mudou o design interno do ChatGPT. Se um redesign futuro quebrar o ditado de novo, publicaremos uma correção o quanto antes.

**Versão 2.5**
- Otimização importante de desempenho: arrasto mais suave, renderização mais rápida do reconhecimento de voz e menos trabalho na thread principal durante o streaming do ChatGPT.
- Seletor de tema: Claro / Escuro / Sistema — o modo escuro foi totalmente reformulado e segue o SO em tempo real.
- Comandos de pontuação por voz agora funcionam no seu idioma de ditado (~30 idiomas) — diga "vírgula" ou "comma" e obtenha "," sem espaço extra.
- Substituições de palavras agora funcionam em qualquer idioma e ignoram maiúsculas.
- Seletor de idioma com busca instantânea e lista rolável.
- Controle de largura de conteúdo estendido até 300% e resistente às mudanças de layout do ChatGPT.
- Popup da extensão: botões Centralizar microfone, Centralizar painel e Abrir configurações.
- Controles flutuantes mantêm a posição de forma confiável — posições fora da tela são recuperadas e limitadas ao viewport.
- Removida a opção obsoleta "Continuar automaticamente".

**Versão 2.4**
- Espaçamento mais suave dos resultados intermediários de reconhecimento de voz — os espaços aparecem à medida que as palavras são reconhecidas, em vez de só após a finalização.
- Endurecimento de segurança e confiabilidade: exposição de recursos reduzida e vazamentos de manipuladores de mensagens corrigidos.
- Modal de configurações renovado visualmente: cabeçalho moderno, layout em cartões, grade de idiomas em duas colunas e rodapé compacto.

**Versão 2.3**
- Suporte a quebra de linha durante a ditado — pressione Shift+Enter enquanto o microfone está ligado.
- Dica: faça uma breve pausa antes de inserir uma quebra de linha para que o texto atual seja aplicado.
- Corrigida a duplicação de texto que ocorria durante o reconhecimento de voz.
- As edições manuais agora são preservadas durante o ditado.
- Redesign do modal de configurações: botão de fechar (X), layout mais limpo.

**Versão 2.2**
- Confiabilidade do reconhecimento de voz aprimorada.
- Localização i18n completa: EN, RU, ES, UK, ZH, KO, FR, PT, HI.
- Layout do modal de configurações refinado.
- Manuseio do Push-to-Talk aprimorado.


---

## Hindi (hi)

**Title**  
AI चैट के लिए वॉइस इनपुट

**Short description**  
ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai और Perplexity में टाइपिंग के बजाय बोलें। शांति पर ऑटो-सेंड, वॉइस कमांड, फ्रेज़ रिप्लेसमेंट, वॉकी-टॉकी मोड।

**Full description**  
ChatGPT, DeepSeek, Kimi, Qwen, Grok, Z.ai और Perplexity के लिए वॉइस टाइपिंग — चैट इनपुट में सीधे स्पीच-टू-टेक्स्ट डिक्टेशन।

अपने पसंदीदा AI चैट में अपनी आवाज़ को टेक्स्ट में बदलें। यह स्पीच रिकग्निशन एक्सटेंशन चैट इंटरफ़ेस में फ्लोटिंग माइक पैनल जोड़ता है: टाइप करने के बजाय बोलें — कोई अतिरिक्त ऐप, अकाउंट या क्लाउड सेवा नहीं, सब कुछ आपके ब्राउज़र में चलता है।

डिक्टेशन टाइपिंग से तीन गुना तक तेज़ है। लंबे प्रॉम्प्ट हाथ खाली रखकर लिखने के लिए बेहतरीन — चलते हुए, खाना बनाते हुए या हाथों को आराम देते हुए — और एक्सेसिबिलिटी के लिए भी: डिस्लेक्सिया, RSI, गठिया या मोटर कठिनाइयाँ।

वॉइस कमांड से माउस छुए बिना सब कुछ नियंत्रित करें: “भेजें”, “साफ़ करें”, “पूर्ववत करें” या “नया पैराग्राफ” कहें, रिकग्निशन भाषा बदलें या ऑटो-सेंड टाइमर सेट करें — बोलना बंद करते ही संदेश अपने आप भेजा जाता है। कस्टम फ्रेज़ रिप्लेसमेंट उन शब्दों को अपने आप ठीक करती हैं जो रिकग्नाइज़र से गलत लिखे जाते हैं — किसी भी भाषा में।

लगभग 30 डिक्टेशन भाषाएँ — हिंदी, अंग्रेज़ी, रूसी, स्पेनिश, फ्रेंच, जर्मन, पुर्तगाली, कोरियाई, चीनी, यूक्रेनी और अधिक — डिक्टेशन के बीच में पसंदीदा भाषाओं के तुरंत स्विचिंग के साथ।

मुख्य विशेषताएँ:
- समर्थित AI चैट इनपुट फ़ील्ड में रीयल-टाइम स्पीच रिकग्निशन
- कॉन्फ़िगर करने योग्य पॉज़ के बाद ऑटो-सेंड — क्लिक करने योग्य काउंटडाउन टाइमर
- पुश-टू-टॉक (वॉकी-टॉकी) मोड — कुंजी दबाएँ, बोलें, छोड़ें — रिकॉर्डिंग बंद
- फोल्डेबल फ्लोटिंग पैनल और माइक बटन — कहीं भी ड्रैग करें, स्थिति सहेजी जाती है
- ChatGPT सामग्री की चौड़ाई समायोजित करें (300% तक)
- थीम चयनकर्ता: लाइट / डार्क / सिस्टम
- आपकी डिक्टेशन भाषा में वॉइस विराम चिह्न कमांड (~30 भाषाएँ)
- किसी भी भाषा में शब्द प्रतिस्थापन, अपरकेस अनदेखा
- इंस्टेंट खोज के साथ पसंदीदा भाषाएँ
- ऑटो-सेंड पर ध्वनि सूचना
- टूलबार पॉपअप: कंट्रोल केंद्रित करें, सेटिंग्स खोलें
- कई रिकग्निशन भाषाओं का समर्थन

आपकी आवाज़ का डेटा कभी भी आपके डिवाइस को नहीं छोड़ता। सारी प्रोसेसिंग बिल्ट-इन Web Speech API के माध्यम से ब्राउज़र के अंदर होती है।

**नया क्या है**

**संस्करण 3.1**
- Kimi, Qwen, Grok, Z.ai और Perplexity के लिए समर्थन जोड़ा गया: डिक्टेशन, वॉइस कमांड, फ्रेज़ रिप्लेसमेंट, भाषा स्विचिंग और ऑटो-सेंड अब साइट-विशिष्ट कंपोज़र एडाप्टर इस्तेमाल करते हैं।
- Lexical और Tiptap एडिटर के लिए सीधा एकीकरण जोड़ा गया, जिससे मल्टीलाइन टेक्स्ट भरना, बदलना और साफ़ करना भरोसेमंद है।
- सेटिंग्स में साइट बैज अब संबंधित चैट को नए टैब में खोलते हैं।
- Kimi अब गैर-चीनी ब्राउज़र के लिए अंग्रेज़ी इंटरफ़ेस में खुलता है; केवल Qwen के लिए नई सेटिंग साइट की अपनी डार्क थीम चालू करती है।
- ठीक किया गया: “भेजें” वॉइस कमांड का शब्द अब भेजे गए संदेश में नहीं जुड़ता।

**संस्करण 3.0**
- वॉइस कमांड: "रद्द" कहकर अंतिम वाक्य हटाएं, "बड़ा अक्षर" से अगला शब्द बड़े अक्षर में, "पैराग्राफ" से नई पंक्ति और "इंडेंट" से टैब जोड़ें। ये दर्जनों भाषाओं में काम करती हैं और सेटिंग्स में चालू की जा सकती हैं।

**संस्करण 2.9**
- ChatGPT और DeepSeek पर ऑटो-सेंड ठीक किया गया: टाइमर अब वास्तव में भेजता है (pointer इवेंट + Enter फ़ॉलबैक), सिर्फ़ फ़ील्ड साफ़ नहीं करता, और अब साइट के भेजें बटन की जगह एक्सटेंशन के अपने फ़्लोटिंग बटन पर क्लिक नहीं हो सकता।
- इस रिलीज़ में इंटरफ़ेस भाषा चयन, माइक्रोफ़ोन स्थिति स्मृति, किनारों से स्नैप और रेटिंग अनुरोध शामिल हैं।

**संस्करण 2.8**
- टैबों में एक ही सक्रिय माइक्रोफ़ोन: ChatGPT या DeepSeek पर डिक्टेशन शुरू करने से दूसरा टैब म्यूट हो जाता है — सत्र अब ओवरलैप नहीं होते।
- टाइमर अब केवल तभी चलता है जब भेजने के लिए टेक्स्ट हो — खाली फ़ील्ड कभी ऑटो-सेंड नहीं करती।
- खाली फ़ील्ड में डिक्टेशन अब बड़े अक्षर से शुरू होती है।
- पहली डिक्टेशन के बाद एक बार Chrome Web Store पर समीक्षा छोड़ने का सुझाव आ सकता है — वहाँ आप अगली सुविधा का अनुरोध भी कर सकते हैं।
- इंटरफ़ेस भाषा चयनकर्ता — सेटिंग्स पैनल को ब्राउज़र भाषा से स्वतंत्र रूप से 9 UI भाषाओं में से किसी पर बदला जा सकता है।

**संस्करण 2.7**
- नया: डिक्टेशन अब DeepSeek (chat.deepseek.com) पर भी काम करता है — वहां भी माइक्रोफ़ोन, ऑटो-सेंड, Push-to-Talk और वॉइस विराम-चिह्न समर्थित हैं।
- सेटिंग्स अब साइट के अनुसार दिखती हैं — केवल ChatGPT के लिए विकल्प (जैसे कंटेंट चौड़ाई) DeepSeek पर छिपी रहती हैं।
- पॉपअप सूचना अब दोनों समर्थित साइटों के नाम बताती है।
- सेटिंग हेडर में साइट बैज दिखाते हैं कि आप किस साइट की सेटिंग्स बदल रहे हैं — निष्क्रिय बैज उस टैब पर जाने का सुझाव देता है।
- नया विकल्प: काउंटडाउन के अंतिम सेकंडों पर चेतावनी बीप — 3s या 5s चेतावनी चुनें।

**संस्करण 2.6**
- नए डिज़ाइन किए गए ChatGPT इंटरफ़ेस में डिक्टेशन ठीक किया गया — एक्सटेंशन अब पुराने और नए दोनों इनपुट फ़ील्ड सपोर्ट करता है।
- माइक्रोफ़ोन अब नेटवर्क एरर पर अपने आप फिर से कोशिश करता है, चुपचाप बंद नहीं होता।
- रीट्राई के दौरान भी माइक्रोफ़ोन पहले ही क्लिक में बंद हो जाता है।
- नए ChatGPT लेआउट के लिए कंटेंट चौड़ाई कंट्रोल नया — नए और स्ट्रीम होते मैसेज पर बिना फ़्लिकर के तुरंत लागू होता है।
- कंटेंट चौड़ाई स्लाइडर के पास नया "रीसेट" बटन डिफ़ॉल्ट 100% पर लौटाता है।
- थीम स्विचर फिर से काम करता है — ChatGPT पेज की अपनी थीम सेटिंग्स विंडो को डार्क मोड में लॉक कर सकती थी।
- चेकबॉक्स अब डार्क मोड में साफ़ दिखते हैं (नए ChatGPT डिज़ाइन में नेटिव चेकबॉक्स अदृश्य थे)।
- सेटिंग्स अब ज़्यादा कॉम्पैक्ट: लंबे हिंट ⓘ आइकन के टूलटिप में छिपे हैं।
- जब सक्रिय टैब ChatGPT न हो तो एक्सटेंशन पॉपअप साफ़ सूचना दिखाता है, चुपचाप फेल नहीं होता।
- नोट: OpenAI ने ChatGPT का आंतरिक डिज़ाइन बदल दिया है। अगर भविष्य के रीडिज़ाइन से डिक्टेशन फिर टूटे, तो हम जल्द से जल्द फिक्स जारी करेंगे।

**संस्करण 2.5**
- प्रमुख प्रदर्शन अनुकूलन: अधिक सहज ड्रैगिंग, तेज़ भाषण पहचान रेंडरिंग, और ChatGPT स्ट्रीमिंग के दौरान कम मेन-थ्रेड कार्य।
- थीम चयनकर्ता: लाइट / डार्क / सिस्टम — डार्क मोड पूरी तरह नया है और OS को रीयल-टाइम में फ़ॉलो करता है।
- वॉइस विराम चिह्न कमांड अब आपकी डिक्टेशन भाषा में काम करती हैं (~30 भाषाएँ) — "comma" या "अल्पविराम" बोलें और बिना अतिरिक्त स्पेस के "," पाएँ।
- शब्द प्रतिस्थापन अब किसी भी भाषा में काम करते हैं और अपरकेस/लोअरकेस को अनदेखा करते हैं।
- तुरंत खोज और स्क्रॉल करने योग्य सूची के साथ भाषा चयनकर्ता।
- कंटेंट चौड़ाई स्लाइडर 300% तक बढ़ाया गया और ChatGPT लेआउट बदलावों के प्रति मज़बूत बनाया गया।
- एक्सटेंशन पॉपअप: माइक्रोफ़ोन केंद्रित करें, पैनल केंद्रित करें और सेटिंग्स खोलें बटन।
- फ़्लोटिंग कंट्रोल अपनी स्थिति विश्वसनीय रूप से बनाए रखते हैं — स्क्रीन से बाहर की स्थितियाँ पुनर्प्राप्त होकर व्यूपोर्ट तक सीमित होती हैं।
- अप्रचलित "ऑटो कंटिन्यू" विकल्प हटा दिया गया।

**संस्करण 2.4**
- अंतरिम भाषण पहचान में अधिक सहज जगह — शब्द पहचानते ही स्पेस दिखाई देते हैं, अंतिम रूप देने के बाद नहीं।
- सुरक्षा और विश्वसनीयता में सुधार: संसाधन एक्सपोज़र कड़ा किया गया और संदेश हैंडलर लीक ठीक किए गए।
- सेटिंग्स मोडल को दिखने में नया रूप दिया गया: आधुनिक हेडर, कार्ड लेआउट, दो-कॉलम भाषा ग्रिड और कॉम्पैक्ट फुटर।

**संस्करण 2.3**
- डिक्टेशन के दौरान लाइन ब्रेक सहायता — माइक्रोफ़ोन चालू होने पर Shift+Enter दबाएँ।
- टिप: लाइन ब्रेक डालने से पहले थोड़ा रुकें ताकि मौजूदा टेक्स्ट लागू हो सके।
- स्पीच रिकग्निशन के दौरान रीबेस होने पर टेक्स्ट डुप्लीकेट की समस्या ठीक की गई।
- डिक्टेशन के दौरान मैन्युअल एडिट्स अब सुरक्षित रहेंगे।
- सेटिंग्स मोडल का पुनर्डिज़ाइन: बंद करें बटन (X), साफ-सुथरा लेआउट।

**संस्करण 2.2**
- स्पीच रिकग्निशन की विश्वसनीयता में सुधार।
- पूर्ण i18n लोकलाइज़ेशन: EN, RU, ES, UK, ZH, KO, FR, PT, HI।
- सेटिंग्स मोडल लेआउट को बेहतर बनाया गया।
- पुश-टू-टॉक हैंडलिंग में सुधार।

---

## How to add a new language

1. Create `_locales/<lang>/messages.json` (e.g. `_locales/de/messages.json`).
2. Copy the structure from `_locales/en/messages.json` and translate every `message` field.
3. Add the locale's static copy to `LISTING` in `generate-store-listing.mjs` and changelog entries to `changelog.js`.
4. Add the same locale in the Chrome Web Store Dashboard under **Store listing → Add a language**.
5. Re-run `node generate-store-listing.mjs` and paste the localized title, short description, and full description into the Dashboard fields.
6. Chrome will automatically pick the locale that matches the user’s browser language and fall back to `default_locale` (English) for missing keys.
