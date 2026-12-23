/* Internationalization (English | Hindi | Gujarati) */
window.Bio = window.Bio || {};

const BIO_TEXT = {
  title: 'Marriage Biodata|विवाह बायोडाटा|લગ્ન બાયોડેટા',
  selectBioLang: 'Select language for your biodata|अपने बायोडाटा के लिए भाषा चुनें|તમારા બાયોડેટા માટે ભાષા પસંદ કરો',
  selectBioLangSub: 'Choose the language you want to fill and show your biodata in.|जिस भाषा में आप अपना बायोडाटा भरना और दिखाना चाहते हैं उसे चुनें।|જે ભાષામાં તમારો બાયોડેટા ભરવો અને બતાવવો હોય તે પસંદ કરો.',
  createBiodata: 'Create Biodata|बायोडाटा बनाएं|બાયોડેટા બનાવો',
  backHome: 'Back to Home|होम पर वापस|હોમ પર પાછા',
  next: 'Next|आगे|આગળ',
  preview: 'Preview|प्रीव्यू|પ્રીવ્યૂ',
  edit: 'Edit|बदलें|સુધારો',
  publish: 'Publish|पब्लिश करें|પબ્લિશ કરો',
  wait: 'Publishing…|पब्लिश हो रहा है…|પબ્લિશ થાય છે…',
  need: 'Fill the red boxes|लाल खाने भरें|લાલ ખાના ભરો',
  opt: 'Optional|वैकल्पिक|મરજિયાત',
  sel: 'Tap to select|चुनने के लिए दबाएं|પસંદ કરવા દબાવો',
  ok: 'Done|ठीक है|બરાબર',
  clear: 'Remove|हटाएं|કાઢી નાખો',
  time: 'Add only if you remember it, otherwise click the "Don\'t know" button.|याद हो तो ही डालें, वरना "पता नहीं" बटन पर क्लिक कर दें।|યાદ હોય તો જ નાખો, નહીંતર "ખબર નથી" બટન પર ક્લિક કરી દો.',
  dontKnow: "Don't know|पता नहीं|ખબર નથી",
  timeHidden: 'Birth time will not be shown in the biodata.|जन्म समय बायोडाटा में नहीं दिखेगा।|જન્મ સમય બાયોડેટામાં નહીં દેખાય.',
  more: 'Add more|और जोड़ें|વધુ ઉમેરો',
  head: 'Title|शीर्षक|શીર્ષક',
  info: 'Information|जानकारी|માહિતી',
  photo: 'Photo|फोटो|ફોટો',
  name: 'Name|नाम|નામ',
  about: 'Occupation|व्यवसाय|વ્યવસાય',
  fa: 'Father|पिता|પિતા',
  mo: 'Mother|माता|માતા',
  sis: 'Sister|बहन|બહેન',
  bro: 'Brother|भाई|ભાઈ',
  gal: 'Photo gallery|फोटो गैलरी|ફોટો ગેલેરી',
  all: 'All photos|सभी फोटो|બધા ફોટા',
  morePics: 'More pictures|और फोटो|વધુ ફોટા',
  call: 'Call the family|परिवार को फोन करें|પરિવારને ફોન કરો',
  copy: 'Copy|कॉपी|કોપી',
  done: 'Copied|कॉपी हो गया|કોપી થયું',
  live: 'Your link is ready. Send it to relatives.|लिंक तैयार है। रिश्तेदारों को भेजें।|લિંક તૈયાર છે. સગાને મોકલો.',
  agree: 'Anyone with the link can see these details and photos.|लिंक वाला कोई भी यह जानकारी देख सकता है।|લિંક હોય તે કોઈ પણ આ માહિતી જોઈ શકશે.',
  fail: 'Could not publish. Try again.|पब्लिश नहीं हुआ, फिर कोशिश करें।|પબ્લિશ ન થયું, ફરી પ્રયત્ન કરો.',
  setup: 'Publishing is not set up yet.|पब्लिश अभी सेट नहीं है।|પબ્લિશ હજી સેટ નથી.',
  unpublish: 'Unpublish|अनपब्लिश करें|અનપબ્લિશ કરો',
  unpublishing: 'Unpublishing…|अनपब्लिश हो रहा है…|અનપબ્લિશ થાય છે…',
  unpublished: 'Your biodata is unpublished. The public link no longer works. You can delete it below.|आपका बायोडाटा अनपब्लिश हो गया है। लिंक अब काम नहीं करेगा। नीचे से इसे डिलीट कर सकते हैं।|તમારો બાયોડેટા અનપબ્લિશ થયો છે. પબ્લિક લિંક હવે બંધ છે. તમે નીચેથી ડિલીટ કરી શકો છો.',
  unpubFail: 'Could not unpublish. Try again.|अनपब्लिश नहीं हुआ, फिर कोशिश करें।|અનપબ્લિશ ન થયું, ફરી પ્રયત્ન કરો.',
  unpubConfirmTitle: 'Unpublish biodata?|बायोडाटा अनपब्लिश करें?|બાયોડેટા અનપબ્લિશ કરવો છે?',
  unpubConfirmMsg: 'Your public link will stop working immediately. Relatives will no longer be able to view it.|आपका पब्लिक लिंक तुरंत बंद हो जाएगा। रिश्तेदार इसे नहीं देख पाएंगे।|તમારી પબ્લિક લિંક તરત જ બંધ થઈ જશે. સગા તેને જોઈ શકશે નહીં.',
  delete: 'Delete biodata|बायोडाटा डिलीट करें|બાયોડેટા ડિલીટ કરો',
  deleteConfirmTitle: 'Delete biodata permanently?|बायोडाटा हमेशा के लिए डिलीट करें?|બાયોડેટા કાયમ માટે ડિલીટ કરવો છે?',
  deleteConfirmMsg: 'All your details and uploaded photos will be removed from this device.|आपकी सारी जानकारी और फोटो इस डिवाइस से हट जाएंगे।|તમારી બધી માહિતી અને અપલોડ કરેલા ફોટા આ ડિવાઇસમાંથી કાયમ માટે હટી જશે.',
  cancel: 'Cancel|रद्द करें|રદ કરો',
  notFound: 'Biodata not found|बायोडाटा नहीं मिला|બાયોડેટા મળ્યો નથી',
};

window.Bio.i18n = {
  dict: BIO_TEXT,

  tr(str) {
    const lang = window.Bio.store.lang;
    return String(str ?? '').split('|')[lang] || '';
  },

  t(key) {
    return this.tr(BIO_TEXT[key] || key);
  },

  hint(label) {
    const lang = window.Bio.store.lang;
    return [`Write your ${label} here`, `यहाँ ${label} लिखें`, `અહીં ${label} લખો`][lang];
  },

  langCode() {
    return window.Bio.CONFIG.LANG_CODES[window.Bio.store.lang] || 'en';
  },

  applyDocLang() {
    document.documentElement.lang = this.langCode();
  },
};
