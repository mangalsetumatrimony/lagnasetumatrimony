/* Rich SEO & AdSense-friendly Landing Page view (#home) */
window.Bio = window.Bio || {};
window.Bio.views = window.Bio.views || {};

window.Bio.views.landing = {
  render() {
    const { CONFIG, store, i18n } = window.Bio;
    const { tr } = i18n;
    const lang = store.lang;

    const langButtons = CONFIG.LANG_NAMES.map((name, i) =>
      `<button type="button" data-a="site-lang" data-i="${i}" class="${i === lang ? 'on' : ''}">${name}</button>`
    ).join('');

    const features = [
      ['mobile-screen-button', 'Mobile-First Digital Link|मोबाइल-फ्रेंडली डिजिटल लिंक|મોબાઇલ-ફ્રેન્ડલી ડિજિટલ લિંક', 'Share one clean link on WhatsApp instead of heavy PDF files. Relatives can open and read it smoothly on any phone.|भारी PDF फाइल के बजाय WhatsApp पर एक साफ़ लिंक भेजें। रिश्तेदार इसे किसी भी फोन पर आसानी से खोल सकते हैं।|ભારે PDF ફાઇલને બદલે WhatsApp પર એક જ સુંદર લિંક મોકલો. સગા કોઈ પણ ફોનમાં સરળતાથી જોઈ શકે છે.'],
      ['language', '3 Languages Built-In|3 भाषाओं का सपोर्ट|3 ભાષાઓનો સપોર્ટ', 'Switch between English, Hindi, and Gujarati right on the page so elders and younger family members can read comfortably.|English, हिन्दी और ગુજરાતી के बीच तुरंत भाषा बदलें ताकि बड़े और युवा सभी आसानी से पढ़ सकें।|English, हिन्दी અને ગુજરાતી વચ્ચે તરત ભાષા બદલો જેથી વડીલો અને યુવાનો બધા સરળતાથી વાંચી શકે.'],
      ['images', 'Modern Photo Gallery|मॉडर्न फोटो गैलरी|મોડર્ન ફોટો ગેલેરી', 'Upload 4 required photos plus extra photos with a smooth hero slideshow, blurred carousel, full grid view, and zoom lightbox.|4 ज़रूरी फोटो के साथ अतिरिक्त फोटो जोड़ें—स्लाइडशो, ग्रिड व्यू और ज़ूम लाइटबॉक्स के साथ।|4 ફરજિયાત ફોટા ઉપરાંત વધારાના ફોટા ઉમેરો—સ્લાઇડશો, ગ્રીડ વ્યૂ અને ઝૂમ લાઇટબોક્સ સાથે.'],
      ['shield-halved', 'Privacy Control (Unpublish & Delete)|प्राइवेसी कंट्रोल (अनपब्लिश और डिलीट)|પ્રાઇવસી કંટ્રોલ (અનપબ્લિશ અને ડિલીટ)', 'When your match is fixed or you no longer want your link active, unpublish it anytime and permanently delete your draft data.|रिश्ता तय होने पर या ज़रूरत न होने पर कभी भी लिंक अनपब्लिश करें और अपना डेटा डिलीट करें।|સગપણ નક્કી થાય કે જરૂર ન હોય ત્યારે ગમે ત્યારે લિંક અનપબ્લિશ કરો અને બધો ડેટા ડિલીટ કરો.'],
      ['floppy-disk', 'Auto-Save Drafts|ऑटो-सेव ड्राफ्ट|ઓટો-સેવ ડ્રાફ્ટ', 'Your details and uploaded photos save safely in your browser so even if you close or refresh the tab, nothing is lost.|आपकी जानकारी और फोटो आपके ब्राउज़र में सेव रहते हैं, पेज रिफ्रेश करने पर भी डेटा नहीं खोता।|તમારી માહિતી અને ફોટા બ્રાઉઝરમાં જ સેવ રહે છે, પેજ રિફ્રેશ કરવાથી પણ ડેટા ગુમાવતા નથી.'],
      ['bolt', 'Fast, Free & Easy|तेज़, फ्री और आसान|ઝડપી, ફ્રી અને સરળ', 'No complicated design software needed. Follow 6 guided steps and get a polished modern marriage biodata in minutes.|किसी डिज़ाइन सॉफ्टवेयर की ज़रूरत नहीं। 6 आसान स्टेप्स में कुछ ही मिनटों में मॉडर्न बायोडाटा बनाएं।|કોઈ ડિઝાઇન સોફ્ટવેરની જરૂર નથી. 6 સરળ સ્ટેપ્સમાં થોડી જ મિનિટોમાં મોડર્ન બાયોડેટા બનાવો.'],
    ];

    const steps = [
      ['1', 'Personal Details|व्यक्तिगत जानकारी|વ્યક્તિગત માહિતી', 'Enter full name, date of birth, optional birth time (with "Don\'t know" button), height, weight, caste, and native place.|पूरा नाम, जन्म तारीख, वैकल्पिक जन्म समय ("पता नहीं" बटन के साथ), ऊंचाई, वजन, जाति और मूल स्थान भरें।|પૂરું નામ, જન્મ તારીખ, મરજિયાત જન્મ સમય ("ખબર નથી" બટન સાથે), ઊંચાઈ, વજન, જ્ઞાતિ અને વતન લખો.'],
      ['2', 'Work & Income|काम और आय|વ્યવસાય અને આવક', 'Add your occupation, optional monthly income, and extra work details like company name or office location.|अपना व्यवसाय, वैकल्पिक मासिक आय, और कंपनी या ऑफिस लोकेशन जैसी अतिरिक्त जानकारी जोड़ें।|તમારો વ્યવસાય, મરજિયાત માસિક આવક અને કંપની કે ઓફિસ જેવી વધારાની માહિતી ઉમેરો.'],
      ['3', 'Education|शिक्षा|અભ્યાસ', 'Share your main qualification and add school, college, degree, or courses using the Add More option.|अपनी मुख्य शिक्षा लिखें और "और जोड़ें" से स्कूल, कॉलेज, डिग्री या कोर्स जोड़ें।|તમારો મુખ્ય અભ્યાસ લખો અને "વધુ ઉમેરો" થી સ્કૂલ, કૉલેજ, ડિગ્રી કે કોર્સ ઉમેરો.'],
      ['4', 'Family Details|परिवार की जानकारी|પરિવારની માહિતી', 'Add father, mother, sisters, and brothers with their occupation and optional photos so families feel connected.|पिता, माता, बहन और भाई के नाम, व्यवसाय और वैकल्पिक फोटो जोड़ें।|પિતા, માતા, બહેન અને ભાઈનું નામ, વ્યવસાય અને મરજિયાત ફોટા ઉમેરો.'],
      ['5', 'Upload Photos|फोटो अपलोड करें|ફોટા અપલોડ કરો', 'Add 4 clear portrait photos (required) and use Add More to showcase extra memorable pictures in your gallery.|4 साफ़ फोटो (ज़रूरी) जोड़ें और "और जोड़ें" से अपनी गैलरी में और फोटो शामिल करें।|4 સ્પષ્ટ ફોટા (ફરજિયાત) અપલોડ કરો અને "વધુ ઉમેરો" થી ગેલેરીમાં વધારાના ફોટા ઉમેરો.'],
      ['6', 'Contact, Preview & Publish|संपर्क, प्रीव्यू और पब्लिश|સંપર્ક, પ્રીવ્યૂ અને પબ્લિશ', 'Add contact person, mobile number, and address. Preview your modern biodata, publish your share link, or unpublish/delete anytime.|संपर्क व्यक्ति, मोबाइल नंबर और पता जोड़ें। प्रीव्यू देखें, लिंक पब्लिश करें या कभी भी अनपब्लिश/डिलीट करें।|સંપર્ક વ્યક્તિ, મોબાઇલ નંબર અને સરનામું લખો. પ્રીવ્યૂ જુઓ, લિંક પબ્લિશ કરો કે ગમે ત્યારે અનપબ્લિશ/ડિલીટ કરો.'],
    ];

    const tips = [
      ['camera', 'Use Clear Portrait Photos|साफ़ पोर्ट्रेट फोटो चुनें|સ્પષ્ટ પોર્ટ્રેટ ફોટા વાપરો', 'Natural daylight, simple background, and a genuine smile always leave the best first impression.|प्राकृतिक रोशनी, साफ़ बैकग्राउंड और मुस्कान वाले फोटो सबसे अच्छा पहला प्रभाव डालते हैं।|કુદરતી પ્રકાશ, સાદા બેકગ્રાઉન્ડ અને હસતા ચહેરાવાળા ફોટા શ્રેષ્ઠ પહેલી છાપ પાડે છે.'],
      ['user-check', 'Keep Details Honest & Concise|जानकारी सही और संक्षिप्त रखें|માહિતી સાચી અને સ્પષ્ટ રાખો', 'Accurate education, occupation, and family details build trust between both families from day one.|सही शिक्षा, काम और परिवार की जानकारी दोनों परिवारों के बीच भरोसा बनाती है।|સાચો અભ્યાસ, વ્યવસાય અને પરિવારની માહિતી બંને પરિવારો વચ્ચે વિશ્વાસ બનાવે છે.'],
      ['clock', 'Not Sure About Birth Time?|जन्म समय याद नहीं?|જન્મ સમય ખબર નથી?', 'Simply tap the "Don\'t know" button — it will be neatly hidden from your final biodata.|बस "पता नहीं" बटन दबाएं — वह आपके अंतिम बायोडाटा में नहीं दिखाया जाएगा।|બસ "ખબર નથી" બટન દબાવો — તે તમારા ફાઇનલ બાયોડેટામાં નહીં દેખાય.'],
      ['lock', 'Control Who Sees Your Link|अपनी लिंक पर पूरा कंट्रोल रखें|તમારી લિંક પર પૂરો કંટ્રોલ રાખો', 'Share only with trusted relatives and use Unpublish anytime you want to turn the link off.|लिंक सिर्फ़ भरोसेमंद रिश्तेदारों को भेजें और जब चाहें अनपब्लिश करके बंद कर दें।|લિંક માત્ર વિશ્વસનીય સગાને જ મોકલો અને જરૂર ન હોય ત્યારે અનપબ્લિશ કરી દો.'],
    ];

    const faqs = [
      ['Is this Marriage Biodata Maker free to use?|क्या यह विवाह बायोडाटा मेकर फ्री है?|શું આ લગ્ન બાયોડેટા મેકર ફ્રી છે?', 'Yes, creating, previewing, and managing your marriage biodata is completely free. There is no design software or registration required to build your draft.|हाँ, बायोडाटा बनाना, प्रीव्यू देखना और मैनेज करना बिल्कुल फ्री है। ड्राफ्ट बनाने के लिए किसी सॉफ्टवेयर या रजिस्ट्रेशन की ज़रूरत नहीं है।|હા, બાયોડેટા બનાવવો, પ્રીવ્યૂ જોવો અને મેનેજ કરવો બિલકુલ ફ્રી છે. ડ્રાફ્ટ બનાવવા માટે કોઈ સોફ્ટવેર કે રજિસ્ટ્રેશનની જરૂર નથી.'],
      ['How do I create my biodata in Gujarati, Hindi, or English?|गुजराती, हिंदी या अंग्रेज़ी में बायोडाटा कैसे बनाएं?|ગુજરાતી, હિન્દી કે અંગ્રેજીમાં બાયોડેટા કેવી રીતે બનાવવો?', 'Click "Create Biodata", choose your preferred biodata language on the next screen, and follow the 6 guided steps. You can also switch languages in the preview header.|"बायोडाटा बनाएं" पर क्लिक करें, अगली स्क्रीन पर अपनी पसंदीदा भाषा चुनें और 6 आसान स्टेप्स पूरे करें। प्रीव्यू में भी भाषा बदली जा सकती है।|"બાયોડેટા બનાવો" પર ક્લિક કરો, આગળની સ્ક્રીન પર ભાષા પસંદ કરો અને 6 સરળ સ્ટેપ્સ પૂરા કરો. પ્રીવ્યૂમાં પણ ભાષા બદલી શકાય છે.'],
      ['How many photos can I upload?|मैं कितने फोटो अपलोड कर सकता हूँ?|હું કેટલા ફોટા અપલોડ કરી શકું?', '4 clear personal photos are required for the hero slideshow and gallery. You can also tap "Add more" to upload extra photos and add optional photos for family members.|हीरो स्लाइडशो और गैलरी के लिए 4 साफ़ फोटो ज़रूरी हैं। "और जोड़ें" से अतिरिक्त फोटो और परिवार के वैकल्पिक फोटो भी जोड़ सकते हैं।|હીરો સ્લાઇડશો અને ગેલેરી માટે 4 સ્પષ્ટ ફોટા ફરજિયાત છે. "વધુ ઉમેરો" થી વધારાના ફોટા અને પરિવારના મરજિયાત ફોટા પણ ઉમેરી શકાય છે.'],
      ['What if I don\'t remember my birth time?|अगर मुझे जन्म समय याद न हो तो?|જો મને જન્મ સમય ખબર ન હોય તો?', 'Tap the "Don\'t know" button next to Birth time. That field will automatically stay hidden in your final preview and shared link.|जन्म समय के पास "पता नहीं" बटन दबाएं। वह जानकारी आपके प्रीव्यू और शेयर लिंक में नहीं दिखेगी।|જન્મ સમયની બાજુમાં "ખબર નથી" બટન દબાવો. તે માહિતી તમારા પ્રીવ્યૂ અને શેર લિંકમાં નહીં દેખાય.'],
      ['Can I remove or delete my biodata later?|क्या मैं बाद में अपना बायोडाटा हटा या डिलीट कर सकता हूँ?|શું હું પછીથી મારો બાયોડેટા હટાવી કે ડિલીટ કરી શકું?', 'Yes. If your biodata is published, tap "Unpublish" first to disable the public link. After unpublishing, tap "Delete biodata" to permanently erase all data and photos from your device.|हाँ। अगर बायोडाटा पब्लिश है, तो पहले "अनपब्लिश करें" दबाकर लिंक बंद करें। उसके बाद "बायोडाटा डिलीट करें" से सारा डेटा और फोटो हमेशा के लिए हटा सकते हैं।|હા. જો બાયોડેટા પબ્લિશ હોય તો પહેલા "અનપબ્લિશ કરો" દબાવી લિંક બંધ કરો. ત્યારબાદ "બાયોડેટા ડિલીટ કરો" થી બધો ડેટા અને ફોટા ડિવાઇસમાંથી કાયમ માટે હટાવી શકો છો.'],
    ];

    return `
      <header class="site-header">
        <a class="site-brand" href="#home" data-a="home" aria-label="Mangal Setu Biodata Maker">
          <span class="brand-icon"><img src="assets/logo.svg" alt="Mangal Setu Biodata Maker"></span>
          <span class="brand-text">${tr('Mangal Setu Biodata|मंगल सेतु बायोडाटा|મંગલ સેતુ બાયોડેટા')}</span>
        </a>
        <nav class="site-nav" id="bmSiteNav" aria-label="Main navigation">
          <a href="../index.html">${tr('Matrimony|मैट्रिमोनी|મેટ્રિમોની')}</a>
          <a href="#home" class="active">${tr('Home|होम|હોમ')}</a>
          <a href="guide.html">${tr('Guide|गाइड|ગાઇડ')}</a>
          <a href="about.html">${tr('About|हमारे बारे में|અમારા વિશે')}</a>
          <a href="privacy.html">${tr('Privacy|प्राइवेसी|પ્રાઇવસી')}</a>
          <a href="terms.html">${tr('Terms|शर्तें|નિયમો')}</a>
        </nav>
        <span class="seg" aria-label="Site language">${langButtons}</span>
        <button type="button" class="menu-toggle" data-a="toggle-menu" aria-label="Open menu" aria-expanded="false" aria-controls="bmSiteNav">
          <i class="fa-solid fa-bars"></i>
        </button>
      </header>

      <main class="site-container">
        <section class="land-hero">
          <span class="hero-badge">
            <i class="fa-solid fa-sparkles"></i>
            ${tr('Modern Digital Biodata System|मॉडर्न डिजिटल बायोडाटा सिस्टम|મોડર્ન ડિજિટલ બાયોડેટા સિસ્ટમ')}
          </span>
          <h1>${tr('Create a Beautiful, Shareable Marriage Biodata in Minutes|कुछ ही मिनटों में बनाएं सुंदर और शेयर करने लायक विवाह बायोडाटा|થોડી જ મિનિટોમાં બનાવો સુંદર અને મોડર્ન લગ્ન બાયોડેટા')}</h1>
          <p class="lead">${tr(
            'Replace outdated PDFs and Word documents with a modern mobile-friendly marriage biodata web page featuring a smooth photo gallery, trilingual support, direct family calling, and complete privacy controls.',
            'पुरानी PDF और Word फाइलों की जगह एक आधुनिक मोबाइल-फ्रेंडली विवाह बायोडाटा बनाएं—स्मूद फोटो गैलरी, तीन भाषाओं, डायरेक्ट कॉल बटन और पूरे प्राइवेसी कंट्रोल के साथ।',
            'જૂની PDF અને Word ફાઇલોને બદલે બનાવો મોડર્ન મોબાઇલ-ફ્રેન્ડલી લગ્ન બાયોડેટા—સ્મૂથ ફોટો ગેલેરી, 3 ભાષા, ડાયરેક્ટ કોલ બટન અને પૂરા પ્રાઇવસી કંટ્રોલ સાથે.'
          )}</p>
          <div class="hero-actions">
            <button type="button" class="btn main-btn" data-a="start">
              <i class="fa-solid fa-wand-magic-sparkles"></i> ${i18n.t('createBiodata')}
            </button>
            <a class="btn" href="guide.html">
              <i class="fa-solid fa-book-open"></i> ${tr('Read Step-by-Step Guide|पूरी गाइड पढ़ें|પૂરી ગાઇડ વાંચો')}
            </a>
          </div>
          <div class="hero-stats">
            <span><i class="fa-solid fa-check-circle"></i> ${tr('English · हिन्दी · ગુજરાતી|English · हिन्दी · ગુજરાતી|English · हिन्दी · ગુજરાતી')}</span>
            <span><i class="fa-solid fa-check-circle"></i> ${tr('6 Simple Guided Steps|6 आसान स्टेप्स|6 સરળ સ્ટેપ્સ')}</span>
            <span><i class="fa-solid fa-check-circle"></i> ${tr('Unpublish & Delete Anytime|कभी भी अनपब्लिश और डिलीट करें|ગમે ત્યારે અનપબ્લિશ અને ડિલીટ કરો')}</span>
          </div>
        </section>

        <section class="land-section" id="features">
          <div class="section-head">
            <h2>${tr('Why Families Love This Modern Biodata System|परिवारों को यह मॉडर्न बायोडाटा सिस्टम क्यों पसंद है?|પરિવારોને આ મોડર્ન બાયોડેટા સિસ્ટમ કેમ પસંદ છે?')}</h2>
            <p>${tr('Designed to look elegant on every smartphone and desktop while keeping your personal details simple to organize and update.|हर मोबाइल और डेस्कटॉप पर सुंदर दिखे और आपकी जानकारी व्यवस्थित व अपडेट रखना आसान हो।|દરેક મોબાઇલ અને ડેસ્કટોપ પર સુંદર દેખાય અને માહિતી અપડેટ કરવી સરળ રહે તે માટે ખાસ ડિઝાઇન કરેલ.')}</p>
          </div>
          <div class="feature-grid">
            ${features.map(([icon, title, desc]) => `
              <article class="feature-card">
                <span class="f-icon"><i class="fa-solid fa-${icon}"></i></span>
                <h3>${tr(title)}</h3>
                <p>${tr(desc)}</p>
              </article>
            `).join('')}
          </div>
        </section>

        <section class="land-section" id="how-it-works">
          <div class="section-head">
            <h2>${tr('How It Works — 6 Easy Steps|यह कैसे काम करता है — 6 आसान स्टेप्स|આ કેવી રીતે કામ કરે છે — 6 સરળ સ્ટેપ્સ')}</h2>
            <p>${tr('Follow our guided builder step-by-step. Want detailed examples for every box?|हर स्टेप को आराम से भरें। क्या आपको हर बॉक्स के लिए विस्तृत उदाहरण चाहिए?|દરેક સ્ટેપ સરળતાથી ભરો. દરેક બોક્સ માટે પૂરી સમજ અને ટિપ્સ જોઈએ છે?')} <a href="guide.html">${tr('Open full guide →|पूरी गाइड देखें →|પૂરી ગાઇડ જુઓ →')}</a></p>
          </div>
          <div class="steps-grid">
            ${steps.map(([num, title, desc]) => `
              <article class="step-card">
                <span class="step-num">${num}</span>
                <h3>${tr(title)}</h3>
                <p>${tr(desc)}</p>
              </article>
            `).join('')}
          </div>
        </section>

        <section class="land-section" id="tips">
          <div class="section-head">
            <h2>${tr('Helpful Tips Before You Start|शुरू करने से पहले उपयोगी सुझाव|શરૂ કરતાં પહેલાં ઉપયોગી ટિપ્સ')}</h2>
            <p>${tr('A few simple choices make your marriage biodata clearer, more trustworthy, and memorable.|कुछ छोटी बातें आपके विवाह बायोडाटा को अधिक साफ़ और भरोसेमंद बनाती हैं।|થોડી સરળ વાતો તમારા લગ્ન બાયોડેટાને વધુ સ્પષ્ટ અને વિશ્વસનીય બનાવે છે.')}</p>
          </div>
          <div class="tips-box">
            ${tips.map(([icon, title, desc]) => `
              <div class="tip-item">
                <i class="fa-solid fa-${icon}"></i>
                <div>
                  <h3>${tr(title)}</h3>
                  <p>${tr(desc)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="land-section" id="faq">
          <div class="section-head">
            <h2>${tr('Frequently Asked Questions|अक्सर पूछे जाने वाले सवाल|વારંવાર પૂછાતા પ્રશ્નો')}</h2>
          </div>
          <div class="faq-list">
            ${faqs.map(([q, a]) => `
              <details>
                <summary>${tr(q)}</summary>
                <p>${tr(a)}</p>
              </details>
            `).join('')}
          </div>
        </section>

        <section class="land-section" id="helpful-guides">
          <div class="section-head">
            <h2>${tr('Helpful Marriage Guides from Mangal Setu|मंगल सेतु की उपयोगी विवाह गाइड|મંગલ સેતુની ઉપયોગી લગ્ન ગાઇડ્સ')}</h2>
            <p>${tr('Free expert checklists and safety guides for youth and families preparing for marriage.|युवाओं और परिवारों के लिए मुफ्त चेकलिस्ट और सुरक्षा गाइड।|યુવાનો અને પરિવારો માટે મફત ચેકલિસ્ટ અને સુરક્ષા ગાઇડ્સ.')}</p>
          </div>
          <div class="feature-grid">
            <a class="feature-card" href="../guides/how-to-create-marriage-biodata.html" style="text-decoration:none;color:inherit;">
              <span class="f-icon"><i class="fa-solid fa-file-lines"></i></span>
              <h3>${tr('How to Write a Marriage Biodata|बायोडाटा कैसे लिखें|લગ્ન બાયોડેટા કેવી રીતે લખવો')}</h3>
              <p>${tr('Format tips, common mistakes to avoid, and what families really look for first.|फॉर्मेट टिप्स और आम गलतियाँ जिनसे बचना चाहिए।|ફોર્મેટ ટિપ્સ અને પરિવારો સૌથી પહેલાં શું જુએ છે.')}</p>
            </a>
            <a class="feature-card" href="../guides/questions-to-ask-before-marriage.html" style="text-decoration:none;color:inherit;">
              <span class="f-icon"><i class="fa-solid fa-comments"></i></span>
              <h3>${tr('Questions to Ask Before Marriage|शादी से पहले पूछने योग्य सवाल|લગ્ન પહેલાં પૂછવાના મહત્વના પ્રશ્નો')}</h3>
              <p>${tr('Respectful conversation topics covering family, career, lifestyle, and future goals.|परिवार, करियर, जीवनशैली और भविष्य पर जरूरी सवाल।|પરિવાર, કરિયર, જીવનશૈલી અને ભવિષ્ય અંગેના પ્રશ્નો.')}</p>
            </a>
            <a class="feature-card" href="../guides/safe-online-matrimony-tips.html" style="text-decoration:none;color:inherit;">
              <span class="f-icon"><i class="fa-solid fa-shield-heart"></i></span>
              <h3>${tr('Safe Online Matrimony Tips|सुरक्षित ऑनलाइन मैट्रिमोनी टिप्स|સુરક્ષિત ઓનલાઇન મેટ્રિમોની ટિપ્સ')}</h3>
              <p>${tr('Protect your photos, privacy, and family from scams while searching online.|ऑनलाइन रिश्ता ढूंढते समय अपनी फोटो और प्राइवेसी सुरक्षित रखें।|ઓનલાઇન પાત્ર શોધતી વખતે ફોટા અને પ્રાઇવસી કેવી રીતે સાચવવી.')}</p>
            </a>
          </div>
        </section>

        <section class="support-card" id="support">
          <span class="support-badge"><i class="fa-solid fa-headset"></i> ${tr('Need Help?|मदद चाहिए?|મદદ જોઈએ છે?')}</span>
          <h2>${tr('Having Trouble Creating Your Biodata?|बायोडाटा बनाने में कोई दिक्कत आ रही है?|બાયોડેટા બનાવતા ના આવડે કે કંઈ ન સમજાય?')}</h2>
          <p>${tr(
            'If you don\'t know how to create your biodata or have any confusion in any step, contact our Mangal Setu support team directly — we\'re happy to help you!',
            'अगर आपको बायोडाटा बनाना नहीं आता या किसी स्टेप में कोई परेशानी हो, तो सीधे हमारी मंगल सेतु सपोर्ट टीम से संपर्क करें — हम आपकी मदद करेंगे!',
            'જો તમને બાયોડેટા બનાવતા ન આવડે અથવા કોઈ પણ સ્ટેપમાં કંઈ ન સમજાય, તો સીધો અમારો સંપર્ક કરો — Mangal Setu ટીમ તમને તરત મદદ કરશે!'
          )}</p>
          <div class="support-actions">
            <a class="support-btn wa" href="https://wa.me/919726362863?text=Hello%20Mangal%20Setu%20Team%2C%20I%20need%20help%20creating%20my%20marriage%20biodata" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
              <i class="fa-brands fa-whatsapp"></i> ${tr('WhatsApp|WhatsApp करें|WhatsApp કરો')}
            </a>
            <a class="support-btn call" href="tel:+919726362863" aria-label="Call Support">
              <i class="fa-solid fa-phone"></i> ${tr('Call Us|कॉल करें|કૉલ કરો')}
            </a>
            <a class="support-btn" href="mailto:mangalsetu.in@gmail.com?subject=Help%20with%20Marriage%20Biodata%20Maker" aria-label="Send Email">
              <i class="fa-solid fa-envelope"></i> ${tr('Email Us|ईमेल करें|ઈમેઈલ કરો')}
            </a>
          </div>
          <p class="support-note">${tr('Support Hours: Monday – Saturday, 10:00 AM – 7:00 PM|सपोर्ट समय: सोमवार – शनिवार, सुबह 10:00 – शाम 7:00|સપોર્ટ સમય: સોમવાર – શનિવાર, સવારે 10:00 – સાંજે 7:00')}</p>
        </section>

        <section class="cta-banner">
          <h2>${tr('Ready to Create Your Marriage Biodata?|क्या आप अपना विवाह बायोडाटा बनाने के लिए तैयार हैं?|તમારો લગ્ન બાયોડેટા બનાવવા તૈયાર છો?')}</h2>
          <p>${tr('Select your biodata language on the next screen and build your modern profile in just a few minutes.|अगली स्क्रीन पर अपने बायोडाटा की भाषा चुनें और कुछ ही मिनटों में प्रोफ़ाइल तैयार करें।|આગળની સ્ક્રીન પર તમારા બાયોડેટાની ભાષા પસંદ કરો અને થોડી જ મિનિટોમાં તૈયાર કરો.')}</p>
          <button type="button" class="btn main-btn" data-a="start">
            <i class="fa-solid fa-arrow-right"></i> ${i18n.t('createBiodata')}
          </button>
        </section>
      </main>

      <footer class="site-footer">
        <div class="footer-links">
          <a href="../index.html">${tr('Mangal Setu Home|मंगल सेतु होम|મંગલ સેતુ હોમ')}</a>
          <a href="#home" data-a="home">${tr('Biodata Maker|बायोडाटा मेकर|બાયોડેટા મેકર')}</a>
          <a href="guide.html">${tr('Step-by-Step Guide|पूरी गाइड|સ્ટેપ-બાય-સ્ટેપ ગાઇડ')}</a>
          <a href="about.html">${tr('About & Contact|हमारे बारे में और संपर्क|અમારા વિશે અને સંપર્ક')}</a>
          <a href="privacy.html">${tr('Privacy Policy|प्राइवेसी पॉलिसी|પ્રાઇવસી પોલિસી')}</a>
          <a href="terms.html">${tr('Terms & Conditions|नियम और शर्तें|નિયમો અને શરતો')}</a>
        </div>
        <p>© ${new Date().getFullYear()} Mangal Setu Marriage Biodata Maker (mangalsetu.in) · ${tr('Made for families looking for a clean, modern biodata experience.|परिवारों के लिए आधुनिक और सरल बायोडाटा अनुभव।|પરિવારો માટે સરળ અને મોડર્ન બાયોડેટા અનુભવ.')}</p>
      </footer>
    `;
  },
};
