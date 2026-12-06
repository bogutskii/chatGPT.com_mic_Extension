export const parseVoiceCommandList = (value) => {
  const seenCommands = new Set();

  return (value || "")
    .split(/[,;\n]+/)
    .map((command) => command.trim())
    .filter(Boolean)
    .filter((command) => {
      const normalizedCommand = command.toLowerCase();

      if (seenCommands.has(normalizedCommand)) {
        return false;
      }

      seenCommands.add(normalizedCommand);
      return true;
    });
};

export const undoCommandsByLanguage = {
  ru: [
    "отмена",
    "отменить",
    "удали последнее",
    "удалить последнее",
    "убрать последнее",
    "удалить последний кусок",
  ],
  en: [
    "cancel",
    "undo",
    "cancel last",
    "undo last",
    "delete last",
    "remove last",
    "delete last chunk",
    "remove last chunk",
  ],
  uk: [
    "скасувати",
    "скасувати останнє",
    "видалити останнє",
    "прибрати останнє",
    "видалити останній фрагмент",
  ],
  es: ["cancelar", "deshacer", "deshacer último", "eliminar último", "borrar último"],
  fr: ["annuler", "annuler le dernier", "supprimer le dernier"],
  de: ["abbrechen", "rückgängig", "letztes rückgängig", "letztes löschen"],
  it: ["annulla", "annulla ultimo", "elimina ultimo"],
  pt: ["cancelar", "desfazer", "desfazer último", "apagar último", "remover último"],
  zh: ["取消", "撤销", "撤消", "删除上一段", "删除最后一段"],
  yue: ["取消", "撤銷", "刪除上一段"],
  ja: ["キャンセル", "取り消し", "取消", "最後を削除", "前の部分を削除"],
  ko: ["취소", "실행 취소", "마지막 삭제", "마지막 부분 삭제"],
  af: ["kanselleer", "maak ongedaan", "verwyder laaste"],
  ar: ["إلغاء", "تراجع", "احذف الأخير"],
  bg: ["отмени", "отмяна", "изтрий последното"],
  ca: ["cancel·la", "desfés", "elimina l'últim"],
  cs: ["zrušit", "zpět", "smazat poslední"],
  el: ["ακύρωση", "αναίρεση", "διάγραψε το τελευταίο"],
  eu: ["utzi", "desegin", "ezabatu azkena"],
  fi: ["peruuta", "kumoa", "poista viimeinen"],
  gl: ["cancelar", "desfacer", "eliminar último"],
  he: ["בטל", "ביטול", "מחק את האחרון"],
  hi: ["रद्द", "पूर्ववत", "अंतिम हटाएं"],
  hr: ["otkaži", "poništi", "ukloni zadnje"],
  hu: ["mégse", "visszavonás", "utolsó törlése"],
  id: ["batalkan", "urungkan", "hapus terakhir"],
  is: ["hætta við", "afturkalla", "eyða síðasta"],
  ms: ["batal", "undur", "padam terakhir"],
  nb: ["avbryt", "angre", "slett siste"],
  nl: ["annuleren", "ongedaan maken", "verwijder laatste"],
  pl: ["anuluj", "cofnij", "usuń ostatnie"],
  ro: ["anulează", "revenire", "șterge ultimul"],
  sk: ["zrušiť", "späť", "odstrániť posledné"],
  sr: ["poništi", "поништи", "ukloni poslednje", "уклони последње"],
  sv: ["avbryt", "ångra", "ta bort sista"],
  th: ["ยกเลิก", "เลิกทำ", "ลบส่วนสุดท้าย"],
  tr: ["iptal", "geri al", "sonuncuyu sil"],
  vi: ["hủy", "hoàn tác", "xóa phần cuối"],
  zu: ["khansela", "buyisela emuva", "susa okokugcina"],
  am: ["ሰርዝ", "ተመልስ", "የመጨረሻውን አጥፋ"],
  az: ["ləğv et", "geri al", "sonuncunu sil"],
  bn: ["বাতিল", "পূর্বাবস্থায় ফেরাও", "শেষটি মুছুন"],
  da: ["annuller", "fortryd", "slet sidste"],
  fil: ["kanselahin", "ibalik", "tanggalin ang huli"],
  gu: ["રદ કરો", "પૂર્વવત કરો", "છેલ્લું કાઢી નાખો"],
  hy: ["չեղարկել", "հետ բերել", "ջնջել վերջինը"],
  jv: ["batal", "baleni", "busek pungkasan"],
  ka: ["გაუქმება", "დაბრუნება", "ბოლოს წაშლა"],
  km: ["បោះបង់", "មិនធ្វើវិញ", "លុបចុងក្រោយ"],
  kn: ["ರದ್ದುಮಾಡು", "ಪೂರ್ವಸ್ಥಿತಿಗೆ ತರಿ", "ಕೊನೆಯದನ್ನು ಅಳಿಸಿ"],
  la: ["rescinde", "revoca", "dele ultimum"],
  lo: ["ຍົກເລີກ", "ຍ້ອນກັບ", "ລຶບສ່ວນສຸດທ້າຍ"],
  lt: ["atšaukti", "grąžinti", "ištrinti paskutinį"],
  lv: ["atcelt", "atsaukt", "dzēst pēdējo"],
  ml: ["റദ്ദാക്കുക", "പിന്നാക്കം", "അവസാനത്തേത് നീക്കുക"],
  mr: ["रद्द करा", "पूर्ववत करा", "शेवटचे हटवा"],
  ne: ["रद्द गर्नुहोस्", "पूर्ववत गर्नुहोस्", "अन्तिम हटाउनुहोस्"],
  si: ["අවලංගු කරන්න", "පෙර පරිදි කරන්න", "අවසාන එක මකන්න"],
  sl: ["prekliči", "razveljavi", "izbriši zadnje"],
  su: ["bolay", "balikkeun", "hapus panungtungan"],
  sw: ["ghairi", "tendua", "futa ya mwisho"],
  ta: ["ரத்து செய்", "முன்னிலைக்கு கொண்டு செல்", "கடைசியை நீக்கு"],
  te: ["రద్దు చేయి", "పూర్వవత్ చేయి", "చివరిది తొలగించు"],
  ur: ["منسوخ کریں", "واپس لیں", "آخری حذف کریں"],
};

export const paragraphCommandsByLanguage = {
  ru: ["абзац", "новый абзац", "новая строка", "перенос строки"],
  en: ["paragraph", "new paragraph", "new line", "line break"],
  uk: ["абзац", "новий абзац", "новий рядок", "перенесення рядка"],
  es: ["párrafo", "nuevo párrafo", "nueva línea", "salto de línea"],
  fr: ["paragraphe", "nouveau paragraphe", "nouvelle ligne", "saut de ligne"],
  de: ["Absatz", "neuer Absatz", "neue Zeile", "Zeilenumbruch"],
  it: ["paragrafo", "nuovo paragrafo", "nuova riga", "a capo"],
  pt: ["parágrafo", "novo parágrafo", "nova linha", "quebra de linha"],
  zh: ["段落", "新段落", "换行", "新的一行"],
  yue: ["段落", "新段落", "換行", "新的一行"],
  ja: ["段落", "新しい段落", "改行"],
  ko: ["단락", "새 단락", "줄 바꿈", "새 줄"],
  ar: ["فقرة", "فقرة جديدة", "سطر جديد", "انتقال لسطر جديد"],
};

export const universalUndoCommands = ["отмена", "undo", "cancel"];
export const universalParagraphCommands = [
  "абзац",
  "новая строка",
  "paragraph",
  "new line",
];
export const clearCommandsByLanguage = {
  ru: [
    "очисти поле",
    "очистить поле",
    "очисти всё",
    "очистить всё",
    "удали всё",
    "удалить всё",
    "стереть всё",
    "убрать всё",
  ],
  en: [
    "clear all",
    "clear everything",
    "clear field",
    "clear the field",
    "delete everything",
    "erase everything",
    "clear text",
  ],
  uk: [
    "очисти поле",
    "очистити поле",
    "очисти все",
    "видали все",
    "видалити все",
    "стерти все",
  ],
  es: ["borrar todo", "limpiar todo", "limpiar campo", "eliminar todo"],
  fr: ["tout effacer", "effacer tout", "vider le champ", "tout supprimer"],
  de: ["alles löschen", "feld löschen", "alles entfernen"],
  it: ["cancella tutto", "pulisci campo", "elimina tutto"],
  pt: ["limpar tudo", "apagar tudo", "limpar campo"],
  zh: ["清空", "全部清除", "清除全部", "删除所有内容"],
  ja: ["すべて削除", "全部消して", "クリア"],
  ko: ["모두 지우기", "전부 삭제", "지우기"],
};

export const stopCommandsByLanguage = {
  ru: [
    "стоп микрофон",
    "выключи микрофон",
    "отключи микрофон",
    "останови микрофон",
    "останови запись",
    "выключи запись",
  ],
  en: [
    "stop listening",
    "stop microphone",
    "stop recording",
    "mic off",
    "microphone off",
    "turn off microphone",
  ],
  uk: [
    "стоп мікрофон",
    "вимкни мікрофон",
    "зупини мікрофон",
    "зупини запис",
  ],
  es: ["detener micrófono", "apagar micrófono", "detener grabación", "parar micrófono"],
  fr: ["couper le micro", "arrêter le micro", "arrêter l'enregistrement", "éteindre le micro"],
  de: ["mikrofon aus", "mikrofon stoppen", "aufnahme stoppen", "mikrofon ausschalten"],
  it: ["spegni microfono", "ferma microfono", "disattiva microfono"],
  pt: ["desligar microfone", "parar microfone", "parar gravação"],
  zh: ["关闭麦克风", "停止录音", "关掉麦克风"],
  ja: ["マイクを止めて", "マイクをオフ", "録音を停止"],
  ko: ["마이크 끄기", "마이크 중지", "녹음 중지"],
};

export const switchLanguageCommandsByLanguage = {
  ru: [
    "сменить язык",
    "смени язык",
    "переключить язык",
    "переключи язык",
    "другой язык",
    "следующий язык",
  ],
  en: [
    "switch language",
    "change language",
    "next language",
    "switch the language",
  ],
  uk: [
    "змінити мову",
    "зміни мову",
    "переключити мову",
    "інша мова",
    "наступна мова",
  ],
  es: ["cambiar idioma", "cambia idioma", "siguiente idioma"],
  fr: ["changer de langue", "changer la langue", "langue suivante"],
  de: ["sprache wechseln", "sprache ändern", "nächste sprache"],
  it: ["cambia lingua", "cambiare lingua", "lingua successiva"],
  pt: ["mudar idioma", "trocar idioma", "próximo idioma"],
  zh: ["切换语言", "更换语言", "下一个语言"],
  ja: ["言語を変更", "言語切り替え", "次の言語"],
  ko: ["언어 변경", "언어 전환", "다음 언어"],
};

export const universalClearCommands = ["очисти поле", "clear all"];
export const universalStopCommands = ["выключи микрофон", "stop listening"];
export const universalSwitchLanguageCommands = ["сменить язык", "switch language"];

export const sendCommandsByLanguage = {
  en: ["send", "send it", "send message"],
  ru: ["отправь", "отправить", "отправь сообщение"],
  uk: ["надішли", "відправ", "надіслати"],
  es: ["enviar", "envía", "enviar mensaje"],
  fr: ["envoyer", "envoie", "envoyer le message"],
  de: ["senden", "sende", "nachricht senden"],
  it: ["invia", "inviare", "invia messaggio"],
  pt: ["enviar", "envie", "enviar mensagem"],
  zh: ["发送", "发出去"],
  ja: ["送信"],
  ko: ["전송", "보내"],
};

export const universalSendCommands = ["send", "отправь"];

export const setTimerCommandsByLanguage = {
  en: ["set timer", "set the timer", "add timer", "enable timer", "start timer"],
  ru: ["установи таймер", "установить таймер", "поставь таймер", "добавь таймер", "добавить таймер", "включи таймер"],
  uk: ["встанови таймер", "встановити таймер", "додай таймер", "увімкни таймер"],
  es: ["poner temporizador", "establecer temporizador", "activar temporizador", "añadir temporizador"],
  fr: ["mettre le minuteur", "régler le minuteur", "ajouter minuteur", "activer le minuteur"],
  de: ["timer stellen", "timer setzen", "timer hinzufügen", "timer aktivieren"],
  it: ["imposta timer", "impostare il timer", "aggiungi timer", "attiva timer"],
  pt: ["definir temporizador", "configurar temporizador", "adicionar temporizador", "ativar temporizador"],
  zh: ["设置计时器", "添加计时器", "开启计时器"],
  ja: ["タイマーを設定", "タイマー設定", "タイマーを追加"],
  ko: ["타이머 설정", "타이머 추가", "타이머 켜기"],
};

export const removeTimerCommandsByLanguage = {
  en: ["remove timer", "remove the timer", "disable timer", "timer off", "turn off timer", "stop timer", "stop the timer", "stop"],
  ru: ["убери таймер", "убрать таймер", "отключи таймер", "выключи таймер", "удали таймер", "отключить таймер", "стоп", "стоп таймер", "останови таймер", "останови", "остановить"],
  uk: ["прибери таймер", "вимкни таймер", "видали таймер", "вимкнути таймер", "стоп", "стоп таймер", "зупини таймер"],
  es: ["quitar temporizador", "desactivar temporizador", "eliminar temporizador"],
  fr: ["enlever le minuteur", "désactiver le minuteur", "supprimer le minuteur"],
  de: ["timer entfernen", "timer deaktivieren", "timer ausschalten"],
  it: ["rimuovi timer", "disattiva timer", "elimina timer"],
  pt: ["remover temporizador", "desativar temporizador", "eliminar temporizador"],
  zh: ["关闭计时器", "移除计时器", "取消计时器"],
  ja: ["タイマーを削除", "タイマーをオフ", "タイマー削除"],
  ko: ["타이머 제거", "타이머 끄기", "타이머 해제"],
};

export const universalSetTimerCommands = ["set timer", "установи таймер"];
export const universalRemoveTimerCommands = ["remove timer", "убери таймер", "стоп", "stop", "стоп таймер", "stop timer"];

// Default phrase lists per action for a given base language — used to
// pre-fill the settings inputs so users see (and can edit) what the
// built-in commands are.
const ACTION_COMMAND_SOURCES = {
  undo: () => [universalUndoCommands, undoCommandsByLanguage],
  paragraph: () => [universalParagraphCommands, paragraphCommandsByLanguage],
  clear: () => [universalClearCommands, clearCommandsByLanguage],
  stop: () => [universalStopCommands, stopCommandsByLanguage],
  switchLanguage: () => [universalSwitchLanguageCommands, switchLanguageCommandsByLanguage],
  send: () => [universalSendCommands, sendCommandsByLanguage],
  setTimer: () => [universalSetTimerCommands, setTimerCommandsByLanguage],
  removeTimer: () => [universalRemoveTimerCommands, removeTimerCommandsByLanguage],
};

export const getDefaultCommandsForAction = (action, lang) => {
  const source = ACTION_COMMAND_SOURCES[action];
  if (!source) {
    return [];
  }
  const [universal, byLanguage] = source();
  return [...new Set([...universal, ...((byLanguage && byLanguage[lang]) || [])])];
};
