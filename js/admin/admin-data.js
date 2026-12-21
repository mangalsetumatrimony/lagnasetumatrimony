/* ============================================================ ADMIN DATA & SYNC ============================================================ */
        /* ============================================================ MOCK DATA ============================================================ */
        let USERS = [];
        let PAYMENTS = [];
        let REPORTS = [];
        let INTERESTS = [];
        let CHAT_LOGS = {};
        let NOTIFS = [];

        // Help data - editable
        let FAQS = [
            ['How do I register?', 'Sign in with Google in 1 click, select your community (Step 1), upload up to 3 photos, fill basic details & Village/District (Step 2) — your profile goes live!'],
            ['Is Mangal Setu free for everyone?', 'Yes! Mangal Setu is 100% Lifetime Free for both girls and boys to browse profiles, send daily interest requests (Boys: 2/day, Girls: 3/day), and chat safely inside the app (supported by minimal ads).'],
            ['Are there any membership charges?', 'No! There are zero membership fees, zero broker commissions, and zero renewal charges for either boys or girls.'],
            ['How do members contact each other?', 'Once a mutual interest request is accepted, both members unlock safe in-app text chat where they can respectfully exchange additional details as desired.'],
            ['Are phone numbers or personal details collected?', 'No. For member safety and privacy, mobile numbers, full addresses, education, income, and family details are not collected on profiles.'],
            ['How do multi-photo profiles work?', 'Members can upload up to 3 high-resolution photos. Admin and verified members can view all photos in the photo gallery carousel.'],
        ];

        const DEFAULT_GUIDE_STEPS = [
            { title: '1-Click Google Sign In', desc: 'Fast, secure & 100% password-free login with your official Google account.' },
            { title: 'Select community (Step 1)', desc: 'Choose your specific caste & community from verified All-India Hindu Samaj listings.' },
            { title: 'Photos & basic details (Step 2)', desc: 'Upload up to 3 photos, enter Gender, Full Name, DOB, Physical Status, Marital Status & Village/District.' },
            { title: '100% Free for Everyone', desc: 'Both girls and boys enjoy 100% free lifetime access to browse profiles, send interests, and chat — supported by minimal, safe ads.' },
            { title: 'Explore verified profiles', desc: 'Browse genuine eligible brides and grooms from your community.' },
            { title: 'Send interest (daily limit)', desc: 'Boys can send up to 2 interest requests per day and girls up to 3 per day to maintain genuine, spam-free connections.' },
            { title: 'Safe in-app chat', desc: 'Once interest is accepted, talk safely inside in-app chat and ask other personal or family details respectfully.' }
        ];

        let GUIDE_STEPS = JSON.parse(JSON.stringify(DEFAULT_GUIDE_STEPS));

        
const DEFAULT_COMMUNITIES = [
    {
        "name": "Other (Type Your Caste)",
        "guj": "અન્ય જાતિ (જાતે લખો)",
        "group": "Other / Custom",
        "keywords": "other custom type my caste samaj not listed anya jati અન્ય જાતિ",
        "isOther": true
    },
    {
        "name": "Caste No Bar / Intercaste",
        "guj": "કોઈપણ જ્ઞાતિ / આંતરજ્ઞાતિય",
        "group": "All India Hindu",
        "keywords": "caste no bar intercaste any hindu all castes koi pan jati"
    },
    {
        "name": "Patidar / Patel",
        "guj": "પાટીદાર / પટેલ",
        "group": "Patidar / Patel",
        "keywords": "patidar patel kanbi કડવા લેવા પાટીદાર પટેલ પાટીદાર કણબી"
    },
    {
        "name": "Kadva Patidar",
        "guj": "કડવા પાટીદાર",
        "group": "Patidar / Patel",
        "keywords": "kadva patel kadwa patidar kadvapatel kanbi કડવા પટેલ પાટીદાર કડવા કણબી"
    },
    {
        "name": "Leva Patidar",
        "guj": "લેવા પાટીદાર",
        "group": "Patidar / Patel",
        "keywords": "leva patel leuva patidar leuvad lewapatel kanbi લેવા પટેલ લેઉવા પાટીદાર લેવા કણબી"
    },
    {
        "name": "Anjana (Chaudhary) Patidar",
        "guj": "આંજણા ચૌધરી પાટીદાર",
        "group": "Patidar / Patel",
        "keywords": "anjana chaudhary chaudhari patel anjana patel choudhary આંજણા ચૌધરી પટેલ પાટીદાર"
    },
    {
        "name": "Matiya Patidar",
        "guj": "મતિયા પાટીદાર",
        "group": "Patidar / Patel",
        "keywords": "matiya patel matia patidar kanbi મતિયા પટેલ પાટીદાર"
    },
    {
        "name": "Brahmin",
        "guj": "બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "brahmin bhusur pandit shastri vyas trivedi dave joshi બ્રાહ્મણ પંડિત"
    },
    {
        "name": "Audichya Sahastra Brahmin",
        "guj": "ઔદીચ્ય સહસ્ર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "audichya sahastra sahasra brahmin audichya ઔદીચ્ય સહસ્ર બ્રાહ્મણ સહસ્ત્ર"
    },
    {
        "name": "Audichya Zalawadi Brahmin",
        "guj": "ઔદીચ્ય ઝાલાવાડી બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "audichya zalawadi jhalawadi brahmin ઔદીચ્ય ઝાલાવાડી બ્રાહ્મણ"
    },
    {
        "name": "Audichya Tolkiya Brahmin",
        "guj": "ઔદીચ્ય ટોળકીયા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "audichya tolkiya tolkia brahmin ઔદીચ્ય ટોળકીયા બ્રાહ્મણ"
    },
    {
        "name": "Nagar Brahmin",
        "guj": "નાગર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "nagar brahmin vadnagara visnagara prashnora નાગર બ્રાહ્મણ"
    },
    {
        "name": "Vadnagara Nagar Brahmin",
        "guj": "વડનગરા નાગર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "vadnagara vadnagari nagar brahmin વડનગરા નાગર બ્રાહ્મણ"
    },
    {
        "name": "Visnagara Nagar Brahmin",
        "guj": "વિસનગરા નાગર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "visnagara visnagari nagar brahmin વિસનગરા નાગર બ્રાહ્મણ"
    },
    {
        "name": "Prashnora Nagar Brahmin",
        "guj": "પ્રશ્નોરા નાગર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "prashnora nagar brahmin પ્રશ્નોરા નાગર બ્રાહ્મણ"
    },
    {
        "name": "Modh Brahmin",
        "guj": "મોઢ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "modh brahmin modhbrahmin મોઢ બ્રાહ્મણ"
    },
    {
        "name": "Shrimali Brahmin",
        "guj": "શ્રીમાળી બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "shrimali srimali brahmin શ્રીમાળી બ્રાહ્મણ"
    },
    {
        "name": "Khedaval Brahmin",
        "guj": "ખેડાવાલ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "khedaval khedawal brahmin ખેડાવાલ બ્રાહ્મણ"
    },
    {
        "name": "Rajgor Brahmin",
        "guj": "રાજગોર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "rajgor rajgar brahmin gor રાજગોર બ્રાહ્મણ રાજગુરુ"
    },
    {
        "name": "Bardai Brahmin",
        "guj": "બારડાઈ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "bardai brahmin બારડાઈ બ્રાહ્મણ"
    },
    {
        "name": "Sompura Brahmin",
        "guj": "સોમપુરા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "sompura brahmin sompura salat સોમપુરા બ્રાહ્મણ"
    },
    {
        "name": "Trivedi Mewada Brahmin",
        "guj": "ત્રિવેદી મેવાડા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "trivedi mewada mevada brahmin ત્રિવેદી મેવાડા બ્રાહ્મણ"
    },
    {
        "name": "Bhatt Mewada Brahmin",
        "guj": "ભટ્ટ મેવાડા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "bhatt mewada mevada brahmin ભટ્ટ મેવાડા બ્રાહ્મણ"
    },
    {
        "name": "Tapodhan Brahmin",
        "guj": "તપોધન બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "tapodhan tapodhan brahmin તપોધન બ્રાહ્મણ"
    },
    {
        "name": "Saraswat Brahmin",
        "guj": "સારસ્વત બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "saraswat saraswata brahmin સારસ્વત બ્રાહ્મણ"
    },
    {
        "name": "Pushkarna Brahmin",
        "guj": "પુષ્કર્ણા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "pushkarna pokharna brahmin પુષ્કર્ણા બ્રાહ્મણ"
    },
    {
        "name": "Gurjar Brahmin",
        "guj": "ગુર્જર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "gurjar gujjar brahmin ગુર્જર બ્રાહ્મણ"
    },
    {
        "name": "Sorthiya Brahmin",
        "guj": "સોરઠીયા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "sorthiya sorathiya brahmin સોરઠીયા બ્રાહ્મણ"
    },
    {
        "name": "Kandolia Brahmin",
        "guj": "કંદોળીયા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "kandolia kandoliya brahmin કંદોળીયા બ્રાહ્મણ"
    },
    {
        "name": "Jambu Brahmin",
        "guj": "જંબુ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "jambu brahmin જંબુ બ્રાહ્મણ"
    },
    {
        "name": "Sachora Brahmin",
        "guj": "સાચોરા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "sachora sanchora brahmin સાચોરા બ્રાહ્મણ"
    },
    {
        "name": "Gomtiwal Brahmin",
        "guj": "ગોમતીવાલ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "gomtiwal gomtival brahmin ગોમતીવાલ બ્રાહ્મણ"
    },
    {
        "name": "Paliwal Brahmin",
        "guj": "પાલીવાલ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "paliwal paliwal brahmin પાલીવાલ બ્રાહ્મણ"
    },
    {
        "name": "Parashar Brahmin",
        "guj": "પારાશર બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "parashar parashari brahmin પારાશર બ્રાહ્મણ"
    },
    {
        "name": "Sanadhya Brahmin",
        "guj": "સનાઢ્ય બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "sanadhya sanadhya brahmin સનાઢ્ય બ્રાહ્મણ"
    },
    {
        "name": "Dayama Brahmin",
        "guj": "દાયમા બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "dayama dahiya brahmin દાયમા બ્રાહ્મણ"
    },
    {
        "name": "Disawal Brahmin",
        "guj": "દિશાવળ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "disawal deesawal brahmin દિશાવળ બ્રાહ્મણ"
    },
    {
        "name": "Shrigod Brahmin",
        "guj": "શ્રીગોડ બ્રાહ્મણ",
        "group": "Brahmin",
        "keywords": "shrigod srigod gauda brahmin શ્રીગોડ બ્રાહ્મણ"
    },
    {
        "name": "Kshatriya Rajput / Darbar",
        "guj": "ક્ષત્રિય રાજપૂત / દરબાર",
        "group": "Kshatriya / Rajput",
        "keywords": "kshatriya rajput darbar bapu thakor ક્ષત્રિય રાજપૂત દરબાર બાપુ"
    },
    {
        "name": "Karadia Rajput",
        "guj": "કારડીયા રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "karadia karadiya rajput kshatriya કારડીયા રાજપૂત ક્ષત્રિય"
    },
    {
        "name": "Nadoda Rajput",
        "guj": "નાદોડા રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "nadoda nadoda rajput નાદોડા રાજપૂત"
    },
    {
        "name": "Garasiya Rajput",
        "guj": "ગરાસિયા રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "garasiya girasiya rajput kshatriya ગરાસિયા રાજપૂત"
    },
    {
        "name": "Gurjar Kshatriya",
        "guj": "ગુર્જર ક્ષત્રિય",
        "group": "Kshatriya / Rajput",
        "keywords": "gurjar gujjar kshatriya ગુર્જર ક્ષત્રિય"
    },
    {
        "name": "Kshatriya Rajput",
        "guj": "ક્ષત્રિય રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "rajput rathod vaghela chauhan parmar gohil jadeja jhala solanki ક્ષત્રિય રાજપૂત"
    },
    {
        "name": "Kshatriya Thakor",
        "guj": "ક્ષત્રિય ઠાકોર",
        "group": "Kshatriya / Rajput",
        "keywords": "thakor thakore kshatriya thakor ઠાકોર ક્ષત્રિય"
    },
    {
        "name": "Kasbati Rajput",
        "guj": "કસબાતી રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "kasbati kasbati rajput કસબાતી રાજપૂત"
    },
    {
        "name": "Maru Rajput",
        "guj": "મારુ રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "maru maroo rajput મારુ રાજપૂત"
    },
    {
        "name": "Jadeja Rajput",
        "guj": "જાડેજા રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "jadeja rajput darbar જાડેજા રાજપૂત દરબાર"
    },
    {
        "name": "Vaghela Rajput",
        "guj": "વાઘેલા રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "vaghela rajput darbar વાઘેલા રાજપૂત દરબાર"
    },
    {
        "name": "Solanki Rajput",
        "guj": "સોલંકી રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "solanki rajput darbar સોલંકી રાજપૂત દરબાર"
    },
    {
        "name": "Chauhan Rajput",
        "guj": "ચૌહાણ રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "chauhan rajput darbar ચૌહાણ રાજપૂત દરબાર"
    },
    {
        "name": "Parmar Rajput",
        "guj": "પરમાર રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "parmar rajput darbar પરમાર રાજપૂત દરબાર"
    },
    {
        "name": "Rathod Rajput",
        "guj": "રાઠોડ રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "rathod rajput darbar રાઠોડ રાજપૂત દરબાર"
    },
    {
        "name": "Jhala Rajput",
        "guj": "ઝાલા રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "jhala rajput darbar ઝાલા રાજપૂત દરબાર"
    },
    {
        "name": "Gohil Rajput",
        "guj": "ગોહિલ રાજપૂત",
        "group": "Kshatriya / Rajput",
        "keywords": "gohil rajput darbar ગોહિલ રાજપૂત દરબાર"
    },
    {
        "name": "Vaniya / Baniya",
        "guj": "વાણિયા / બનિયા",
        "group": "Vanik / Vaishnav",
        "keywords": "vaniya vania baniya vanik mahajan shah sheth વાણિયા વણિક શેઠ મહાજન"
    },
    {
        "name": "Vaishnav Vaniya",
        "guj": "વૈષ્ણવ વાણિયા",
        "group": "Vanik / Vaishnav",
        "keywords": "vaishnav vaniya vanik baniya pustimarg વૈષ્ણવ વાણિયા વણિક"
    },
    {
        "name": "Modh Vanik",
        "guj": "મોઢ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "modh vanik vaniya baniya gandhi shah sheth મોઢ વણિક વાણિયા"
    },
    {
        "name": "Dasha Shrimali Vanik",
        "guj": "દશા શ્રીમાળી વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "dasha shrimali vanik baniya vaniya દશા શ્રીમાળી વણિક વાણિયા"
    },
    {
        "name": "Visa Shrimali Vanik",
        "guj": "વિસા શ્રીમાળી વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "visa shrimali vanik baniya vaniya વિસા શ્રીમાળી વણિક વાણિયા"
    },
    {
        "name": "Porwad Vanik",
        "guj": "પોરવાડ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "porwad porwal vanik vaniya પોરવાડ વણિક વાણિયા"
    },
    {
        "name": "Dasha Porwad",
        "guj": "દશા પોરવાડ",
        "group": "Vanik / Vaishnav",
        "keywords": "dasha porwad porwal vanik દશા પોરવાડ"
    },
    {
        "name": "Visa Porwad",
        "guj": "વિસા પોરવાડ",
        "group": "Vanik / Vaishnav",
        "keywords": "visa porwad porwal vanik વિસા પોરવાડ"
    },
    {
        "name": "Khadayata Vanik",
        "guj": "ખડાયતા વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "khadayata khadayta vanik vaniya baniya કોટક ખડાયતા વણિક"
    },
    {
        "name": "Kapol Vanik",
        "guj": "કપોળ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "kapol vanik kapol baniya vaniya કપોળ વણિક વાણિયા"
    },
    {
        "name": "Harsola Vanik",
        "guj": "હરસોલા વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "harsola vanik vaniya હરસોલા વણિક"
    },
    {
        "name": "Lad Vanik",
        "guj": "લાડ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "lad vanik laad vanik vaniya લાડ વણિક"
    },
    {
        "name": "Jharola Vanik",
        "guj": "ઝરોળા વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "jharola zarola vanik vaniya ઝરોળા વણિક"
    },
    {
        "name": "Mewada Vanik",
        "guj": "મેવાડા વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "mewada mevada vanik vaniya મેવાડા વણિક"
    },
    {
        "name": "Nema Vanik",
        "guj": "નેમા વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "nema vanik vaniya નેમા વણિક"
    },
    {
        "name": "Deshaval Vanik",
        "guj": "દેશાવાળ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "deshaval deshavad vanik vaniya દેશાવાળ વણિક"
    },
    {
        "name": "Disawal Vanik",
        "guj": "દિશાવળ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "disawal deesawal vanik vaniya દિશાવળ વણિક"
    },
    {
        "name": "Sorathiya Vanik",
        "guj": "સોરઠીયા વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "sorathiya sorthiya vanik vaniya સોરઠીયા વણિક"
    },
    {
        "name": "Ghoghari Vanik",
        "guj": "ઘોઘારી વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "ghoghari goghari vanik vaniya ઘોઘારી વણિક"
    },
    {
        "name": "Halai Vanik",
        "guj": "હાલાઈ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "halai vanik vaniya હાલાઈ વણિક"
    },
    {
        "name": "Navnat Vanik",
        "guj": "નવનાત વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "navnat vanik vaniya નવનાત વણિક"
    },
    {
        "name": "Vaishnav Vanik",
        "guj": "વૈષ્ણવ વણિક",
        "group": "Vanik / Vaishnav",
        "keywords": "vaishnav vanik vaishnav baniya વૈષ્ણવ વણિક"
    },
    {
        "name": "Jain",
        "guj": "જૈન",
        "group": "Jain",
        "keywords": "jain shravak deravasi sthanakvasi shwetambar digambar જૈન શ્રાવક દેરાવાસી સ્થાનકવાસી શ્વેતાંબર દિગંબર"
    },
    {
        "name": "Jain Vaniya",
        "guj": "જૈન વાણિયા",
        "group": "Jain",
        "keywords": "jain vaniya jain vanik jain baniya જૈન વાણિયા જૈન વણિક"
    },
    {
        "name": "Jain Deravasi (Murti Pujak)",
        "guj": "જૈન દેરાવાસી (મૂર્તિપૂજક)",
        "group": "Jain",
        "keywords": "jain deravasi derawasi murti pujak murtipujak જૈન દેરાવાસી મૂર્તિપૂજક"
    },
    {
        "name": "Jain Sthanakvasi",
        "guj": "જૈન સ્થાનકવાસી",
        "group": "Jain",
        "keywords": "jain sthanakvasi sthanakwasi જૈન સ્થાનકવાસી"
    },
    {
        "name": "Jain Shwetambar",
        "guj": "જૈન શ્વેતાંબર",
        "group": "Jain",
        "keywords": "jain shwetambar svetambar shwetambara જૈન શ્વેતાંબર"
    },
    {
        "name": "Jain Digambar",
        "guj": "જૈન દિગંબર",
        "group": "Jain",
        "keywords": "jain digambar digambara જૈન દિગંબર"
    },
    {
        "name": "Jain Terapanthi",
        "guj": "જૈન તેરાપંથી",
        "group": "Jain",
        "keywords": "jain terapanthi terapanth જૈન તેરાપંથી"
    },
    {
        "name": "Visa Oshwal Jain",
        "guj": "વિસા ઓશવાળ જૈન",
        "group": "Jain",
        "keywords": "visa oshwal oswal jain halari kutchi વિસા ઓશવાળ જૈન ઓસવાલ"
    },
    {
        "name": "Dasha Oshwal Jain",
        "guj": "દશા ઓશવાળ જૈન",
        "group": "Jain",
        "keywords": "dasha oshwal oswal jain દશા ઓશવાળ જૈન ઓસવાલ"
    },
    {
        "name": "Kutchi Oshwal Jain",
        "guj": "કચ્છી ઓશવાળ જૈન",
        "group": "Jain",
        "keywords": "kutchi kutchhi oshwal oswal jain કચ્છી ઓશવાળ જૈન"
    },
    {
        "name": "Halai Oshwal Jain",
        "guj": "હાલાઈ ઓશવાળ જૈન",
        "group": "Jain",
        "keywords": "halai oshwal oswal jain હાલાઈ ઓશવાળ જૈન"
    },
    {
        "name": "Shrimali Jain",
        "guj": "શ્રીમાળી જૈન",
        "group": "Jain",
        "keywords": "shrimali srimali jain vanik શ્રીમાળી જૈન"
    },
    {
        "name": "Porwad Jain",
        "guj": "પોરવાડ જૈન",
        "group": "Jain",
        "keywords": "porwad porwal jain vanik પોરવાડ જૈન"
    },
    {
        "name": "Modh Jain",
        "guj": "મોઢ જૈન",
        "group": "Jain",
        "keywords": "modh jain vanik મોઢ જૈન"
    },
    {
        "name": "Navnat Jain",
        "guj": "નવનાત જૈન",
        "group": "Jain",
        "keywords": "navnat jain vanik નવનાત જૈન"
    },
    {
        "name": "Bhavsar Jain",
        "guj": "ભાવસાર જૈન",
        "group": "Jain",
        "keywords": "bhavsar jain ભાવસાર જૈન"
    },
    {
        "name": "Lohana",
        "guj": "લોહાણા",
        "group": "Lohana",
        "keywords": "lohana luwana thakkar raghuvanshi લોહાણા ઠક્કર રઘુવંશી"
    },
    {
        "name": "Raghuvanshi",
        "guj": "રઘુવંશી",
        "group": "Lohana",
        "keywords": "raghuvanshi lohana thakkar રઘુવંશી લોહાણા"
    },
    {
        "name": "Halai Lohana",
        "guj": "હાલાઈ લોહાણા",
        "group": "Lohana",
        "keywords": "halai lohana thakkar luwana હાલાઈ લોહાણા ઠક્કર"
    },
    {
        "name": "Ghoghari Lohana",
        "guj": "ઘોઘારી લોહાણા",
        "group": "Lohana",
        "keywords": "ghoghari goghari lohana thakkar ઘોઘારી લોહાણા"
    },
    {
        "name": "Kutchi Lohana",
        "guj": "કચ્છી લોહાણા",
        "group": "Lohana",
        "keywords": "kutchi kutchhi lohana thakkar કચ્છી લોહાણા"
    },
    {
        "name": "Vaishnav Lohana",
        "guj": "વૈષ્ણવ લોહાણા",
        "group": "Lohana",
        "keywords": "vaishnav lohana thakkar વૈષ્ણવ લોહાણા"
    },
    {
        "name": "Bhatia",
        "guj": "ભાટિયા",
        "group": "Bhatia",
        "keywords": "bhatia bhatiya kutchi halai ભાટિયા કચ્છી હાલાઈ ભાટિયા"
    },
    {
        "name": "Halai Bhatia",
        "guj": "હાલાઈ ભાટિયા",
        "group": "Bhatia",
        "keywords": "halai bhatia bhatiya હાલાઈ ભાટિયા"
    },
    {
        "name": "Kutchi Bhatia",
        "guj": "કચ્છી ભાટિયા",
        "group": "Bhatia",
        "keywords": "kutchi kutchhi bhatia bhatiya કચ્છી ભાટિયા"
    },
    {
        "name": "Vishwakarma",
        "guj": "વિશ્વકર્મા",
        "group": "Vishwakarma / Suthar",
        "keywords": "vishwakarma suthar luhar panchal sharma વિશ્વકર્મા સુથાર લુહાર પંચાલ"
    },
    {
        "name": "Luhar Suthar",
        "guj": "લુહાર સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "luhar suthar lohar suthar vishwakarma લુહાર સુથાર વિશ્વકર્મા"
    },
    {
        "name": "Gujjar Suthar",
        "guj": "ગુર્જર સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "gujjar suthar gurjar suthar vishwakarma ગુર્જર સુથાર"
    },
    {
        "name": "Mistry Suthar",
        "guj": "મિસ્ત્રી સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "mistry suthar mistri suthar મિસ્ત્રી સુથાર"
    },
    {
        "name": "Mewada Suthar",
        "guj": "મેવાડા સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "mewada mevada suthar મેવાડા સુથાર"
    },
    {
        "name": "Vansh Suthar",
        "guj": "વંશ સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "vansh suthar vanshsuthar વંશ સુથાર"
    },
    {
        "name": "Pithva Suthar",
        "guj": "પીઠવા સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "pithva pithwa suthar પીઠવા સુથાર"
    },
    {
        "name": "Kadiwal Suthar",
        "guj": "કડીવાલ સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "kadiwal suthar કડીવાલ સુથાર"
    },
    {
        "name": "Bhavnagari Suthar",
        "guj": "ભાવનગરી સુથાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "bhavnagari suthar ભાવનગરી સુથાર"
    },
    {
        "name": "Panchal",
        "guj": "પંચાલ",
        "group": "Vishwakarma / Suthar",
        "keywords": "panchal panchal suthar luhar પંચાલ"
    },
    {
        "name": "Luhar",
        "guj": "લુહાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "luhar lohar black smith લુહાર"
    },
    {
        "name": "Gujjar Luhar",
        "guj": "ગુર્જર લુહાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "gujjar luhar gurjar luhar ગુર્જર લુહાર"
    },
    {
        "name": "Bhavnagari Luhar",
        "guj": "ભાવનગરી લુહાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "bhavnagari luhar ભાવનગરી લુહાર"
    },
    {
        "name": "Sihori Luhar",
        "guj": "શિહોરી લુહાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "sihori luhar શિહોરી લુહાર"
    },
    {
        "name": "Kadiwal Luhar",
        "guj": "કડીવાલ લુહાર",
        "group": "Vishwakarma / Suthar",
        "keywords": "kadiwal luhar કડીવાલ લુહાર"
    },
    {
        "name": "Kansara",
        "guj": "કંસારા",
        "group": "Vishwakarma / Suthar",
        "keywords": "kansara coppersmith કંસારા તાંબા પીતળ"
    },
    {
        "name": "Prajapati",
        "guj": "પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "prajapati kumbhar potter ગુર્જર વરિયા સોરઠીયા પ્રજાપતિ કુંભાર"
    },
    {
        "name": "Gujjar Prajapati",
        "guj": "ગુર્જર પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "gujjar prajapati gurjar prajapati ગુર્જર પ્રજાપતિ"
    },
    {
        "name": "Varia Prajapati",
        "guj": "વરિયા પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "varia wariya prajapati વરિયા પ્રજાપતિ"
    },
    {
        "name": "Sorathiya Prajapati",
        "guj": "સોરઠીયા પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "sorathiya sorthiya prajapati સોરઠીયા પ્રજાપતિ"
    },
    {
        "name": "Lad Prajapati",
        "guj": "લાડ પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "lad prajapati laad prajapati લાડ પ્રજાપતિ"
    },
    {
        "name": "Ajwaliya Prajapati",
        "guj": "અજવાળિયા પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "ajwaliya ajvaliya prajapati અજવાળિયા પ્રજાપતિ"
    },
    {
        "name": "Maru Prajapati",
        "guj": "મારુ પ્રજાપતિ",
        "group": "Prajapati / Kumbhar",
        "keywords": "maru prajapati મારુ પ્રજાપતિ"
    },
    {
        "name": "Kumbhar",
        "guj": "કુંભાર",
        "group": "Prajapati / Kumbhar",
        "keywords": "kumbhar prajapati કુંભાર"
    },
    {
        "name": "Ahir",
        "guj": "આહીર",
        "group": "Ahir / Maldhari",
        "keywords": "ahir aahir yadav maldhari આહીર યાદવ માલધારી"
    },
    {
        "name": "Machhoya Ahir",
        "guj": "મચ્છોયા આહીર",
        "group": "Ahir / Maldhari",
        "keywords": "machhoya ahir aahir મચ્છોયા આહીર"
    },
    {
        "name": "Sorathiya Ahir",
        "guj": "સોરઠીયા આહીર",
        "group": "Ahir / Maldhari",
        "keywords": "sorathiya sorthiya ahir aahir સોરઠીયા આહીર"
    },
    {
        "name": "Boricha Ahir",
        "guj": "બોરીચા આહીર",
        "group": "Ahir / Maldhari",
        "keywords": "boricha ahir aahir બોરીચા આહીર"
    },
    {
        "name": "Pancholi Ahir",
        "guj": "પાંચોળી આહીર",
        "group": "Ahir / Maldhari",
        "keywords": "pancholi ahir aahir પાંચોળી આહીર"
    },
    {
        "name": "Paratharia Ahir",
        "guj": "પરાથરિયા આહીર",
        "group": "Ahir / Maldhari",
        "keywords": "paratharia parathariya ahir aahir પરાથરિયા આહીર"
    },
    {
        "name": "Rabari",
        "guj": "રબારી",
        "group": "Ahir / Maldhari",
        "keywords": "rabari rayka desai maldhari રબારી રાયકા દેસાઈ માલધારી"
    },
    {
        "name": "Vadhiyar Rabari",
        "guj": "વઢિયાર રબારી",
        "group": "Ahir / Maldhari",
        "keywords": "vadhiyar vadhiyari rabari વઢિયાર રબારી"
    },
    {
        "name": "Patanwadia Rabari",
        "guj": "પાટણવાડિયા રબારી",
        "group": "Ahir / Maldhari",
        "keywords": "patanwadia patanwadiya rabari પાટણવાડિયા રબારી"
    },
    {
        "name": "Kutchi Rabari",
        "guj": "કચ્છી રબારી",
        "group": "Ahir / Maldhari",
        "keywords": "kutchi kutchhi rabari કચ્છી રબારી"
    },
    {
        "name": "Sorathiya Rabari",
        "guj": "સોરઠીયા રબારી",
        "group": "Ahir / Maldhari",
        "keywords": "sorathiya sorthiya rabari સોરઠીયા રબારી"
    },
    {
        "name": "Bharwad",
        "guj": "ભરવાડ",
        "group": "Ahir / Maldhari",
        "keywords": "bharwad bharvad mota nana maldhari ભરવાડ માલધારી"
    },
    {
        "name": "Mota Bharwad",
        "guj": "મોટા ભરવાડ",
        "group": "Ahir / Maldhari",
        "keywords": "mota bharwad motabhai મોટા ભરવાડ"
    },
    {
        "name": "Nana Bharwad",
        "guj": "નાના ભરવાડ",
        "group": "Ahir / Maldhari",
        "keywords": "nana bharwad nanabhai નાના ભરવાડ"
    },
    {
        "name": "Koli",
        "guj": "કોળી",
        "group": "Koli",
        "keywords": "koli koli samaj thakor તળપદા ચુંવાળિયા ઘેડિયા કોળી"
    },
    {
        "name": "Talpada Koli",
        "guj": "તળપદા કોળી",
        "group": "Koli",
        "keywords": "talpada koli thakor તળપદા કોળી"
    },
    {
        "name": "Chunvalia Koli",
        "guj": "ચુંવાળિયા કોળી",
        "group": "Koli",
        "keywords": "chunvalia chunvaliya koli thakor ચુંવાળિયા કોળી"
    },
    {
        "name": "Ghedia Koli",
        "guj": "ઘેડિયા કોળી",
        "group": "Koli",
        "keywords": "ghedia ghediya koli ઘેડિયા કોળી"
    },
    {
        "name": "Thakor Koli",
        "guj": "ઠાકોર કોળી",
        "group": "Koli",
        "keywords": "thakor koli thakore ઠાકોર કોળી"
    },
    {
        "name": "Baria Koli",
        "guj": "બારિયા કોળી",
        "group": "Koli",
        "keywords": "baria bariya koli બારિયા કોળી"
    },
    {
        "name": "Dharala Koli",
        "guj": "ધરાળા કોળી",
        "group": "Koli",
        "keywords": "dharala koli ધરાળા કોળી"
    },
    {
        "name": "Koli Patel",
        "guj": "કોળી પટેલ",
        "group": "Koli",
        "keywords": "koli patel kolipatel કોળી પટેલ"
    },
    {
        "name": "Matia Koli",
        "guj": "મતિયા કોળી",
        "group": "Koli",
        "keywords": "matia koli matiya koli મતિયા કોળી"
    },
    {
        "name": "Paghi",
        "guj": "પગી",
        "group": "Koli",
        "keywords": "paghi chunvalia paghi પગી ચુંવાળિયા પગી"
    },
    {
        "name": "Patanwadia Koli",
        "guj": "પાટણવાડિયા કોળી",
        "group": "Koli",
        "keywords": "patanwadia koli પાટણવાડિયા કોળી"
    },
    {
        "name": "Mochi",
        "guj": "મોચી",
        "group": "Mochi",
        "keywords": "mochi footwear artisan gujjar maru dhalgar મોચી ગુર્જર મારુ મોચી"
    },
    {
        "name": "Gujjar Mochi",
        "guj": "ગુર્જર મોચી",
        "group": "Mochi",
        "keywords": "gujjar mochi gurjar mochi ગુર્જર મોચી"
    },
    {
        "name": "Maru Mochi",
        "guj": "મારુ મોચી",
        "group": "Mochi",
        "keywords": "maru mochi મારુ મોચી"
    },
    {
        "name": "Dhalgar Mochi",
        "guj": "ઢાલગર મોચી",
        "group": "Mochi",
        "keywords": "dhalgar mochi ઢાલગર મોચી"
    },
    {
        "name": "Chauhan Mochi",
        "guj": "ચૌહાણ મોચી",
        "group": "Mochi",
        "keywords": "chauhan mochi ચૌહાણ મોચી"
    },
    {
        "name": "Soni",
        "guj": "સોની",
        "group": "Artisan & Trade",
        "keywords": "soni swarnakar goldsmith સોની સ્વર્ણકાર શ્રીમાળી ગુર્જર મારુ"
    },
    {
        "name": "Shrimali Soni",
        "guj": "શ્રીમાળી સોની",
        "group": "Artisan & Trade",
        "keywords": "shrimali srimali soni શ્રીમાળી સોની"
    },
    {
        "name": "Gujjar Soni",
        "guj": "ગુર્જર સોની",
        "group": "Artisan & Trade",
        "keywords": "gujjar soni gurjar soni ગુર્જર સોની"
    },
    {
        "name": "Maru Soni",
        "guj": "મારુ સોની",
        "group": "Artisan & Trade",
        "keywords": "maru soni મારુ સોની"
    },
    {
        "name": "Darji",
        "guj": "દરજી",
        "group": "Artisan & Trade",
        "keywords": "darji tailor દરજી રામદેવ ચારણીયા ગુર્જર દરજી"
    },
    {
        "name": "Ramdev Darji",
        "guj": "રામદેવ દરજી",
        "group": "Artisan & Trade",
        "keywords": "ramdev darji રામદેવ દરજી"
    },
    {
        "name": "Charaniya Darji",
        "guj": "ચારણીયા દરજી",
        "group": "Artisan & Trade",
        "keywords": "charaniya darji ચારણીયા દરજી"
    },
    {
        "name": "Gujjar Darji",
        "guj": "ગુર્જર દરજી",
        "group": "Artisan & Trade",
        "keywords": "gujjar darji gurjar darji ગુર્જર દરજી"
    },
    {
        "name": "Bhavsar",
        "guj": "ભાવસાર",
        "group": "Artisan & Trade",
        "keywords": "bhavsar bhavasar textile print ભાવસાર"
    },
    {
        "name": "Khatri",
        "guj": "ખત્રી",
        "group": "Artisan & Trade",
        "keywords": "khatri kshatriya weaver silk tie dye ખત્રી"
    },
    {
        "name": "Brahma Kshatriya",
        "guj": "બ્રહ્મક્ષત્રિય",
        "group": "Artisan & Trade",
        "keywords": "brahma kshatriya brahmakshatriya બ્રહ્મક્ષત્રિય"
    },
    {
        "name": "Ghanchi",
        "guj": "ઘાંચી",
        "group": "Artisan & Trade",
        "keywords": "ghanchi modh ghanchi surti ghanchi teli તેલી ઘાંચી"
    },
    {
        "name": "Modh Ghanchi",
        "guj": "મોઢ ઘાંચી",
        "group": "Artisan & Trade",
        "keywords": "modh ghanchi મોઢ ઘાંચી"
    },
    {
        "name": "Surti Ghanchi",
        "guj": "સુરતી ઘાંચી",
        "group": "Artisan & Trade",
        "keywords": "surti ghanchi સુરતી ઘાંચી"
    },
    {
        "name": "Teli / Sahu",
        "guj": "તેલી / સાહુ",
        "group": "Artisan & Trade",
        "keywords": "teli sahu rathore telee તેલી સાહુ"
    },
    {
        "name": "Salvi",
        "guj": "સાળવી",
        "group": "Artisan & Trade",
        "keywords": "salvi patola weaver patan સાળવી પટોળા"
    },
    {
        "name": "Chhipa",
        "guj": "છીપા",
        "group": "Artisan & Trade",
        "keywords": "chhipa printer textile block print છીપા"
    },
    {
        "name": "Rangrez",
        "guj": "રંગરેઝ",
        "group": "Artisan & Trade",
        "keywords": "rangrez ranger dyer રંગરેઝ રંગારા"
    },
    {
        "name": "Tamboli",
        "guj": "તંબોળી",
        "group": "Artisan & Trade",
        "keywords": "tamboli panwala betel તંબોળી પાનવાળા"
    },
    {
        "name": "Mali / Phoolmali",
        "guj": "માળી / ફૂલમાળી",
        "group": "Artisan & Trade",
        "keywords": "mali phoolmali phulmali saini માળી ફૂલમાળી સૈની"
    },
    {
        "name": "Chunara",
        "guj": "ચુનારા",
        "group": "Artisan & Trade",
        "keywords": "chunara chunaro limestone artisan ચુનારા ચૂનાવાળા"
    },
    {
        "name": "Kadia",
        "guj": "કડિયા",
        "group": "Artisan & Trade",
        "keywords": "kadia mason builder કડિયા ગુર્જર મારુ કડિયા"
    },
    {
        "name": "Gujjar Kadia",
        "guj": "ગુર્જર કડિયા",
        "group": "Artisan & Trade",
        "keywords": "gujjar kadia gurjar kadia ગુર્જર કડિયા"
    },
    {
        "name": "Maru Kadia",
        "guj": "મારુ કડિયા",
        "group": "Artisan & Trade",
        "keywords": "maru kadia મારુ કડિયા"
    },
    {
        "name": "Dalwadi / Kadia Dalwadi",
        "guj": "દલવાડી / કડિયા દલવાડી",
        "group": "Artisan & Trade",
        "keywords": "dalwadi kadia dalwadi sathwara દલવાડી કડિયા દલવાડી"
    },
    {
        "name": "Sathwara",
        "guj": "સાથવારા",
        "group": "Artisan & Trade",
        "keywords": "sathwara sagar શાકભાજી સાથવારા શાકભાજીવાળા"
    },
    {
        "name": "Salat",
        "guj": "સલાટ",
        "group": "Artisan & Trade",
        "keywords": "salat stone artist sculptor શિલ્પકાર સલાટ સોમપુરા"
    },
    {
        "name": "Ode / Oad",
        "guj": "ઓડ",
        "group": "Artisan & Trade",
        "keywords": "ode oad utpanna earthwork ઓડ"
    },
    {
        "name": "Dabgar",
        "guj": "ડબગર",
        "group": "Artisan & Trade",
        "keywords": "dabgar dholak tabla artisan ડબગર"
    },
    {
        "name": "Dhobi",
        "guj": "ધોબી",
        "group": "Artisan & Trade",
        "keywords": "dhobi kanaujiya rajaka ધોબી કનોજીયા રજક"
    },
    {
        "name": "Limbachiya",
        "guj": "લિંબાચીયા",
        "group": "Valand / Limbachiya",
        "keywords": "limbachiya limbachia nai valand લિંબાચીયા"
    },
    {
        "name": "Valand / Nai",
        "guj": "વાણંદ / નાઈ",
        "group": "Valand / Limbachiya",
        "keywords": "valand vanand nai barber hair stylist વાણંદ નાઈ"
    },
    {
        "name": "Gujjar Valand",
        "guj": "ગુર્જર વાણંદ",
        "group": "Valand / Limbachiya",
        "keywords": "gujjar valand gurjar vanand ગુર્જર વાણંદ"
    },
    {
        "name": "Sen Samaj",
        "guj": "સેન સમાજ",
        "group": "Valand / Limbachiya",
        "keywords": "sen samaj nai barber સેન સમાજ નાઈ"
    },
    {
        "name": "Charan / Gadhvi",
        "guj": "ચારણ / ગઢવી",
        "group": "Charan / Gadhvi",
        "keywords": "charan gadhvi kavi sahityakar ચારણ ગઢવી કવિ"
    },
    {
        "name": "Maru Charan",
        "guj": "મારુ ચારણ",
        "group": "Charan / Gadhvi",
        "keywords": "maru charan gadhvi મારુ ચારણ ગઢવી"
    },
    {
        "name": "Kachela Charan",
        "guj": "કછેલા ચારણ",
        "group": "Charan / Gadhvi",
        "keywords": "kachela charan gadhvi કછેલા ચારણ ગઢવી"
    },
    {
        "name": "Tumbel Charan",
        "guj": "તુંબેલ ચારણ",
        "group": "Charan / Gadhvi",
        "keywords": "tumbel charan gadhvi તુંબેલ ચારણ ગઢવી"
    },
    {
        "name": "Barot / Brahmbhatt",
        "guj": "બારોટ / બ્રહ્મભટ્ટ",
        "group": "Barot / Brahmbhatt",
        "keywords": "barot brahmbhatt bhat genealogist બારોટ બ્રહ્મભટ્ટ ભાટ"
    },
    {
        "name": "Bhat / Vahivancha Barot",
        "guj": "ભાટ / વહીવંચા બારોટ",
        "group": "Barot / Brahmbhatt",
        "keywords": "bhat vahivancha barot ભાટ વહીવંચા બારોટ"
    },
    {
        "name": "Charan Barot",
        "guj": "ચારણ બારોટ",
        "group": "Barot / Brahmbhatt",
        "keywords": "charan barot ચારણ બારોટ"
    },
    {
        "name": "Kharwa",
        "guj": "ખારવા",
        "group": "Seafaring & Marine",
        "keywords": "kharwa sagarkhedu sailor seaman ખારવા સાગરખેડુ નાવિક"
    },
    {
        "name": "Sagar",
        "guj": "સાગર",
        "group": "Seafaring & Marine",
        "keywords": "sagar sagarkhedu sailor સાગર સાગરખેડુ"
    },
    {
        "name": "Machhi",
        "guj": "માછી",
        "group": "Seafaring & Marine",
        "keywords": "machhi koli machhi fisherman માછી માછીમાર"
    },
    {
        "name": "Mangela",
        "guj": "માંગેલા",
        "group": "Seafaring & Marine",
        "keywords": "mangela fisherman marine માંગેલા"
    },
    {
        "name": "Tandel",
        "guj": "તાંડેલ",
        "group": "Seafaring & Marine",
        "keywords": "tandel captain navigator તાંડેલ"
    },
    {
        "name": "Bhoi",
        "guj": "ભોઈ",
        "group": "Seafaring & Marine",
        "keywords": "bhoi kahar dhimar dhiwar boatman ભોઈ કહાર ધીવર"
    },
    {
        "name": "Bhoi / Kahar",
        "guj": "ભોઈ / કહાર",
        "group": "Seafaring & Marine",
        "keywords": "bhoi kahar dhimar dhiwar boatman ભોઈ કહાર ધીવર"
    },
    {
        "name": "Rajbhoi",
        "guj": "રાજભોઈ",
        "group": "Seafaring & Marine",
        "keywords": "rajbhoi bhoi રાજભોઈ ભોઈ"
    },
    {
        "name": "Goswami / Bava / Sadhu",
        "guj": "ગોસ્વામી / બાવા / સાધુ",
        "group": "Traditional & Devotional",
        "keywords": "goswami bava sadhu mahant puri giri bharathi ગોસ્વામી બાવા સાધુ મહંત"
    },
    {
        "name": "Dashnam Goswami",
        "guj": "દશનામ ગોસ્વામી",
        "group": "Traditional & Devotional",
        "keywords": "dashnam dashnami goswami giri puri bharti van parvat aranya tirtha ashram દશનામ ગોસ્વામી ગિરી પુરી ભારતી"
    },
    {
        "name": "Atit Goswami",
        "guj": "અતીત ગોસ્વામી",
        "group": "Traditional & Devotional",
        "keywords": "atit goswami bava અતીત ગોસ્વામી"
    },
    {
        "name": "Margi Sadhu",
        "guj": "માર્ગી સાધુ",
        "group": "Traditional & Devotional",
        "keywords": "margi sadhu kabir panthi માર્ગી સાધુ"
    },
    {
        "name": "Bairagi / Ramanandi Sadhu",
        "guj": "બૈરાગી / રામાનંદી સાધુ",
        "group": "Traditional & Devotional",
        "keywords": "bairagi ramanandi vaishnav sadhu બૈરાગી રામાનંદી સાધુ"
    },
    {
        "name": "Nath Bava / Jogi",
        "guj": "નાથ બાવા / જોગી",
        "group": "Traditional & Devotional",
        "keywords": "nath bava jogi kanphata gorakhnath નાથ બાવા જોગી"
    },
    {
        "name": "Raval / Ravaldev",
        "guj": "રાવળ / રાવળદેવ",
        "group": "Traditional & Devotional",
        "keywords": "raval ravaldev rawaldev yogi રાવળ રાવળદેવ"
    },
    {
        "name": "Devipujak / Vaghri",
        "guj": "દેવીપૂજક / વાઘરી",
        "group": "Traditional & Devotional",
        "keywords": "devipujak vaghri વાઘરી દેવીપૂજક માતાજી પૂજક"
    },
    {
        "name": "Chunvalia Devipujak",
        "guj": "ચુંવાળિયા દેવીપૂજક",
        "group": "Traditional & Devotional",
        "keywords": "chunvalia devipujak ચુંવાળિયા દેવીપૂજક"
    },
    {
        "name": "Datania Devipujak",
        "guj": "દતાણીયા દેવીપૂજક",
        "group": "Traditional & Devotional",
        "keywords": "datania devipujak દતાણીયા દેવીપૂજક"
    },
    {
        "name": "Vanjara / Banjara",
        "guj": "વણજારા / બંજારા",
        "group": "Traditional & Devotional",
        "keywords": "vanjara banjara lambadi laman વણજારા બંજારા"
    },
    {
        "name": "Bajania",
        "guj": "બાજણિયા",
        "group": "Traditional & Devotional",
        "keywords": "bajania bajaniya dholak musician બાજણિયા"
    },
    {
        "name": "Nat",
        "guj": "નટ",
        "group": "Traditional & Devotional",
        "keywords": "nat acrobatics gymnast artist નટ બજાણિયા"
    },
    {
        "name": "Madari / Vadi",
        "guj": "મદારી / વાદી",
        "group": "Traditional & Devotional",
        "keywords": "madari vadi juggler snake charmer મદારી વાદી"
    },
    {
        "name": "Saraniya",
        "guj": "શરાણીયા",
        "group": "Traditional & Devotional",
        "keywords": "saraniya sharaniya sharpener શરાણીયા"
    },
    {
        "name": "Vankar",
        "guj": "વણકર",
        "group": "Scheduled Castes",
        "keywords": "vankar weaver mahyavanshi dhed વણકર માહ્યાવંશી"
    },
    {
        "name": "Maru Vankar",
        "guj": "મારુ વણકર",
        "group": "Scheduled Castes",
        "keywords": "maru vankar મારુ વણકર"
    },
    {
        "name": "Gurjar Vankar",
        "guj": "ગુર્જર વણકર",
        "group": "Scheduled Castes",
        "keywords": "gurjar gujjar vankar ગુર્જર વણકર"
    },
    {
        "name": "Rohit",
        "guj": "રોહિત",
        "group": "Scheduled Castes",
        "keywords": "rohit chamar chakor bhambi રોહિત ચમાર ભાંભી"
    },
    {
        "name": "Rohit / Chamar",
        "guj": "રોહિત / ચમાર",
        "group": "Scheduled Castes",
        "keywords": "rohit chamar chakor bhambi રોહિત ચમાર ભાંભી"
    },
    {
        "name": "Meghwal",
        "guj": "મેઘવાલ",
        "group": "Scheduled Castes",
        "keywords": "meghwal menghwar maheshwari મેઘવાલ"
    },
    {
        "name": "Maheshwari Meghwal",
        "guj": "માહેશ્વરી મેઘવાલ",
        "group": "Scheduled Castes",
        "keywords": "maheshwari meghwal માહેશ્વરી મેઘવાલ"
    },
    {
        "name": "Garoda",
        "guj": "ગરોડા",
        "group": "Scheduled Castes",
        "keywords": "garoda garo guru pandit genealogist ગરોડા ગુરુ"
    },
    {
        "name": "Garoda / Guru",
        "guj": "ગરોડા / ગુરુ",
        "group": "Scheduled Castes",
        "keywords": "garoda garo guru pandit genealogist ગરોડા ગુરુ"
    },
    {
        "name": "Senva",
        "guj": "સેણવા",
        "group": "Scheduled Castes",
        "keywords": "senva senwa shenva chenva સેણવા"
    },
    {
        "name": "Valmiki",
        "guj": "વાલ્મીકિ",
        "group": "Scheduled Castes",
        "keywords": "valmiki bhangi mehtar rukhi balmiki વાલ્મીકિ મહેતર ભંગી"
    },
    {
        "name": "Valmiki / Bhangi",
        "guj": "વાલ્મીકિ / મહેતર",
        "group": "Scheduled Castes",
        "keywords": "valmiki bhangi mehtar rukhi balmiki વાલ્મીકિ મહેતર ભંગી"
    },
    {
        "name": "Turi / Turi Barot",
        "guj": "તુરી / તુરી બારોટ",
        "group": "Scheduled Castes",
        "keywords": "turi turi barot musician તુરી તુરી બારોટ"
    },
    {
        "name": "Tirgar",
        "guj": "તિરગર",
        "group": "Scheduled Castes",
        "keywords": "tirgar teergar arrow maker તિરગર તીરગર"
    },
    {
        "name": "Thori",
        "guj": "થોરી",
        "group": "Scheduled Castes",
        "keywords": "thori thorhi થોરી"
    },
    {
        "name": "Nadia / Hadi",
        "guj": "નાડિયા / હાદી",
        "group": "Scheduled Castes",
        "keywords": "nadia hadi નાડિયા હાદી"
    },
    {
        "name": "Adivasi Samaj",
        "guj": "આદિવાસી સમાજ",
        "group": "Scheduled Tribes",
        "keywords": "adivasi tribal indigenous samaj આદિવાસી સમાજ ભીલ ચૌધરી ગામિત ધોડિયા"
    },
    {
        "name": "Bhil",
        "guj": "ભીલ",
        "group": "Scheduled Tribes",
        "keywords": "bhil bheel adivasi ભીલ આદિવાસી"
    },
    {
        "name": "Gamit",
        "guj": "ગામિત",
        "group": "Scheduled Tribes",
        "keywords": "gamit gavit gamta adivasi ગામિત આદિવાસી"
    },
    {
        "name": "Dhodia",
        "guj": "ધોડિયા",
        "group": "Scheduled Tribes",
        "keywords": "dhodia dhodi adivasi ધોડિયા આદિવાસી"
    },
    {
        "name": "Rathwa",
        "guj": "રાઠવા",
        "group": "Scheduled Tribes",
        "keywords": "rathwa rathva pithora adivasi રાઠવા આદિવાસી"
    },
    {
        "name": "Halpati / Dubla",
        "guj": "હળપતિ / દૂબળા",
        "group": "Scheduled Tribes",
        "keywords": "halpati dubla adivasi હળપતિ દૂબળા આદિવાસી"
    },
    {
        "name": "Vasava",
        "guj": "વસાવા",
        "group": "Scheduled Tribes",
        "keywords": "vasava adivasi વસાવા આદિવાસી"
    },
    {
        "name": "Tadvi",
        "guj": "તડવી",
        "group": "Scheduled Tribes",
        "keywords": "tadvi bhil adivasi તડવી ભીલ આદિવાસી"
    },
    {
        "name": "Nayak / Nayaka",
        "guj": "નાયક / નાયકા",
        "group": "Scheduled Tribes",
        "keywords": "nayak nayaka naika adivasi નાયક નાયકા આદિવાસી"
    },
    {
        "name": "Chaudhari (Adivasi)",
        "guj": "ચૌધરી (આદિવાસી)",
        "group": "Scheduled Tribes",
        "keywords": "chaudhari chaudhary adivasi south gujarat ચૌધરી આદિવાસી"
    },
    {
        "name": "Warli",
        "guj": "વારલી",
        "group": "Scheduled Tribes",
        "keywords": "warli varli painting adivasi વારલી આદિવાસી"
    },
    {
        "name": "Konkana / Kukna",
        "guj": "કુંકણા / કોંકણા",
        "group": "Scheduled Tribes",
        "keywords": "konkana kukna kokna adivasi કુંકણા કોંકણા આદિવાસી"
    },
    {
        "name": "Patelia",
        "guj": "પટેલિયા",
        "group": "Scheduled Tribes",
        "keywords": "patelia pateliya adivasi પટેલિયા આદિવાસી"
    },
    {
        "name": "Padhar",
        "guj": "પઢાર",
        "group": "Scheduled Tribes",
        "keywords": "padhar nalsarovar dance adivasi પઢાર આદિવાસી"
    },
    {
        "name": "Maheshwari",
        "guj": "માહેશ્વરી",
        "group": "Allied Hindu",
        "keywords": "maheshwari marwari baniya vaishnav માહેશ્વરી મારવાડી"
    },
    {
        "name": "Agarwal / Agrawal",
        "guj": "અગ્રવાલ",
        "group": "Allied Hindu",
        "keywords": "agarwal agrawal marwari baniya vaishnav અગ્રવાલ અગ્રવાલ"
    },
    {
        "name": "Khandelwal",
        "guj": "ખંડેલવાલ",
        "group": "Allied Hindu",
        "keywords": "khandelwal vaishnav baniya ખંડેલવાલ"
    },
    {
        "name": "Kayastha",
        "guj": "કાયસ્થ",
        "group": "Allied Hindu",
        "keywords": "kayastha mathur valmik bhatnagar કાયસ્થ"
    },
    {
        "name": "Sindhi Hindu",
        "guj": "સિંધી હિન્દુ",
        "group": "Allied Hindu",
        "keywords": "sindhi hindu jhulelal bhatia lohana સિંધી હિન્દુ ઝુલેલાલ"
    },
    {
        "name": "Sindhi Lohana",
        "guj": "સિંધી લોહાણા",
        "group": "Allied Hindu",
        "keywords": "sindhi lohana thakkar સિંધી લોહાણા"
    },
    {
        "name": "Maratha",
        "guj": "મરાઠા",
        "group": "Allied Hindu",
        "keywords": "maratha marathi kshatriya vadodara મરાઠા ક્ષત્રિય"
    },
    {
        "name": "Padmashali",
        "guj": "પદ્મશાળી",
        "group": "Allied Hindu",
        "keywords": "padmashali padmashali weaver textile પદ્મશાળી"
    },
    {
        "name": "Kshatriya / Rajput (All India)",
        "guj": "ક્ષત્રિય / રાજપૂત",
        "group": "All India Hindu",
        "keywords": "kshatriya rajput thakur rathore sisodia chauhan rajpoot"
    },
    {
        "name": "Agarwal / Aggarwal",
        "guj": "અગ્રવાલ",
        "group": "All India Hindu",
        "keywords": "agarwal aggarwal baniya vaishya gupta garg mittal bansal singhal"
    },
    {
        "name": "Baniya / Vaishya",
        "guj": "બનિયા / વૈશ્ય",
        "group": "All India Hindu",
        "keywords": "baniya bania vaishya mahajan gupta"
    },
    {
        "name": "Arora",
        "guj": "અરોરા",
        "group": "All India Hindu",
        "keywords": "arora punjabi arora khatri chawla batra dhingra"
    },
    {
        "name": "Yadav",
        "guj": "યાદવ",
        "group": "All India Hindu",
        "keywords": "yadav ahir rao yaduvanshi up bihar haryana"
    },
    {
        "name": "Jat (Hindu)",
        "guj": "જાટ (હિન્દુ)",
        "group": "All India Hindu",
        "keywords": "jat jaat chaudhary malik hooda rajasthan haryana up punjab"
    },
    {
        "name": "Gurjar / Gujjar",
        "guj": "ગુર્જર",
        "group": "All India Hindu",
        "keywords": "gurjar gujjar bhati nagar rajasthan haryana up delhi"
    },
    {
        "name": "Kurmi",
        "guj": "કુર્મી",
        "group": "All India Hindu",
        "keywords": "kurmi patel verma gangwar sachan up bihar mp"
    },
    {
        "name": "Sahu / Teli",
        "guj": "સાહુ / તેલી",
        "group": "All India Hindu",
        "keywords": "sahu teli rathore gupta mp chhattisgarh up bihar"
    },
    {
        "name": "Saini",
        "guj": "સૈની",
        "group": "All India Hindu",
        "keywords": "saini mali shakya kushwaha maurya haryana punjab rajasthan up"
    },
    {
        "name": "Nai / Sen",
        "guj": "નાઈ / સેન",
        "group": "All India Hindu",
        "keywords": "nai sen thakur barber"
    },
    {
        "name": "Scheduled Caste (SC)",
        "guj": "અનુસૂચિત જાતિ (SC)",
        "group": "All India Hindu",
        "keywords": "sc scheduled caste dalit"
    },
    {
        "name": "Scheduled Tribe (ST)",
        "guj": "અનુસૂચિત જનજાતિ (ST)",
        "group": "All India Hindu",
        "keywords": "st scheduled tribe adivasi tribal"
    },
    {
        "name": "OBC (Other Backward Class)",
        "guj": "ઓબીસી (OBC)",
        "group": "All India Hindu",
        "keywords": "obc other backward class"
    },
    {
        "name": "96 Kuli Maratha",
        "guj": "૯૬ કુળી મરાઠા",
        "group": "Maharashtra & Goa",
        "keywords": "96 kuli maratha shahannav kuli maharashtra"
    },
    {
        "name": "Kunbi / Maratha Kunbi",
        "guj": "કુણબી / મરાઠા કુણબી",
        "group": "Maharashtra & Goa",
        "keywords": "kunbi maratha kunbi maharashtra vidarbha konkan"
    },
    {
        "name": "Deshastha Brahmin",
        "guj": "દેશસ્થ બ્રાહ્મણ",
        "group": "Maharashtra & Goa",
        "keywords": "deshastha brahmin kulkarni deshpande joshi maharashtra"
    },
    {
        "name": "Kokanastha (Chitpavan) Brahmin",
        "guj": "કોંકણસ્થ બ્રાહ્મણ",
        "group": "Maharashtra & Goa",
        "keywords": "kokanastha chitpavan brahmin gokhale tilak joshi maharashtra konkan"
    },
    {
        "name": "Karhade Brahmin",
        "guj": "કર્હાડે બ્રાહ્મણ",
        "group": "Maharashtra & Goa",
        "keywords": "karhade brahmin maharashtra goa"
    },
    {
        "name": "Goud Saraswat Brahmin (GSB)",
        "guj": "ગૌડ સારસ્વત બ્રાહ્મણ",
        "group": "Maharashtra & Goa",
        "keywords": "gsb goud saraswat brahmin shenoy kamat pai naik goa maharashtra karnataka"
    },
    {
        "name": "Chandraseniya Kayastha Prabhu (CKP)",
        "guj": "સીકેપી (CKP)",
        "group": "Maharashtra & Goa",
        "keywords": "ckp chandraseniya kayastha prabhu thackeray deshmukh maharashtra"
    },
    {
        "name": "Leva Patil",
        "guj": "લેવા પાટીલ",
        "group": "Maharashtra & Goa",
        "keywords": "leva patil jalgaon khandesh maharashtra"
    },
    {
        "name": "Mali (Maharashtrian)",
        "guj": "માળી (મહારાષ્ટ્ર)",
        "group": "Maharashtra & Goa",
        "keywords": "mali phule maharashtra"
    },
    {
        "name": "Dhangar",
        "guj": "ધનગર",
        "group": "Maharashtra & Goa",
        "keywords": "dhangar holkar maharashtra"
    },
    {
        "name": "Bhandari",
        "guj": "ભંડારી",
        "group": "Maharashtra & Goa",
        "keywords": "bhandari konkan mumbai goa maharashtra"
    },
    {
        "name": "Agri",
        "guj": "આગરી",
        "group": "Maharashtra & Goa",
        "keywords": "agri koli thane raigad mumbai maharashtra"
    },
    {
        "name": "Daivadnya Sonar",
        "guj": "દૈવજ્ઞ સોનાર",
        "group": "Maharashtra & Goa",
        "keywords": "daivadnya sonar soni maharashtra goa"
    },
    {
        "name": "Namdev Shimpi",
        "guj": "નામદેવ શિંપી",
        "group": "Maharashtra & Goa",
        "keywords": "shimpi namdev shimpi maharashtra"
    },
    {
        "name": "Vaishya Vani",
        "guj": "વૈશ્ય વાણી",
        "group": "Maharashtra & Goa",
        "keywords": "vaishya vani wani maharashtra konkan"
    },
    {
        "name": "Koshti",
        "guj": "કોષ્ટી",
        "group": "Maharashtra & Goa",
        "keywords": "koshti weaver vidarbha maharashtra"
    },
    {
        "name": "Chambhar",
        "guj": "ચાંભાર",
        "group": "Maharashtra & Goa",
        "keywords": "chambhar charmkar maharashtra"
    },
    {
        "name": "Mahar / Buddhist",
        "guj": "મહાર / બૌદ્ધ",
        "group": "Maharashtra & Goa",
        "keywords": "mahar buddhist neo buddhist ambedkarite maharashtra"
    },
    {
        "name": "Oswal",
        "guj": "ઓસવાલ",
        "group": "Rajasthan & MP",
        "keywords": "oswal marwari jain rajasthan"
    },
    {
        "name": "Porwal",
        "guj": "પોરવાલ",
        "group": "Rajasthan & MP",
        "keywords": "porwal vaishya jain rajasthan mp"
    },
    {
        "name": "Rathore Rajput",
        "guj": "રાઠોડ રાજપૂત",
        "group": "Rajasthan & MP",
        "keywords": "rathore rathod rajput rajasthan marwar"
    },
    {
        "name": "Sisodia Rajput",
        "guj": "સિસોદિયા રાજપૂત",
        "group": "Rajasthan & MP",
        "keywords": "sisodia rajput mewar udaipur rajasthan"
    },
    {
        "name": "Shekhawat Rajput",
        "guj": "શેખાવત રાજપૂત",
        "group": "Rajasthan & MP",
        "keywords": "shekhawat rajput jaipur shekhawati rajasthan"
    },
    {
        "name": "Bishnoi",
        "guj": "બિશ્નોઈ",
        "group": "Rajasthan & MP",
        "keywords": "bishnoi vishnoi rajasthan haryana punjab"
    },
    {
        "name": "Meena",
        "guj": "મીણા",
        "group": "Rajasthan & MP",
        "keywords": "meena mina rajasthan mp"
    },
    {
        "name": "Gaur Brahmin",
        "guj": "ગૌડ બ્રાહ્મણ",
        "group": "Rajasthan & MP",
        "keywords": "gaur goud brahmin sharma rajasthan haryana delhi up"
    },
    {
        "name": "Pareek Brahmin",
        "guj": "પારીક બ્રાહ્મણ",
        "group": "Rajasthan & MP",
        "keywords": "pareek parik brahmin rajasthan"
    },
    {
        "name": "Jangid Brahmin",
        "guj": "જાંગિડ બ્રાહ્મણ",
        "group": "Rajasthan & MP",
        "keywords": "jangid jangra brahmin vishwakarma rajasthan haryana"
    },
    {
        "name": "Dhakad",
        "guj": "ધાકડ",
        "group": "Rajasthan & MP",
        "keywords": "dhakad dhakar mp rajasthan"
    },
    {
        "name": "Malwa Patidar (MP)",
        "guj": "માળવા પાટીદાર",
        "group": "Rajasthan & MP",
        "keywords": "patidar mp indore ujjain malwa"
    },
    {
        "name": "Kalal / Jaiswal",
        "guj": "કલાલ / જયસ્વાલ",
        "group": "Rajasthan & MP",
        "keywords": "kalal jaiswal kalwar rajasthan mp up bihar"
    },
    {
        "name": "Kumawat",
        "guj": "કુમાવત",
        "group": "Rajasthan & MP",
        "keywords": "kumawat rajasthan"
    },
    {
        "name": "Kirar / Kirad",
        "guj": "કિરાર",
        "group": "Rajasthan & MP",
        "keywords": "kirar kirad mp rajasthan"
    },
    {
        "name": "Saryuparin Brahmin",
        "guj": "સરયૂપારીણ બ્રાહ્મણ",
        "group": "North India",
        "keywords": "saryuparin brahmin tiwari pandey mishra shukla dubey up bihar"
    },
    {
        "name": "Kanyakubj Brahmin",
        "guj": "કાન્યકુબ્જ બ્રાહ્મણ",
        "group": "North India",
        "keywords": "kanyakubj brahmin awasthi bajpai tripathi dixit trivedi up mp"
    },
    {
        "name": "Maithil Brahmin",
        "guj": "મૈથિલ બ્રાહ્મણ",
        "group": "North India",
        "keywords": "maithil brahmin jha mishra thakur choudhary bihar"
    },
    {
        "name": "Bhumihar",
        "guj": "ભૂમિહાર",
        "group": "North India",
        "keywords": "bhumihar brahmin singh sharma sinha bihar up"
    },
    {
        "name": "Tyagi",
        "guj": "ત્યાગી",
        "group": "North India",
        "keywords": "tyagi brahmin up delhi haryana"
    },
    {
        "name": "Garhwali Brahmin / Rajput",
        "guj": "ગઢવાલી",
        "group": "North India",
        "keywords": "garhwali rawat negi bisht joshi nautiyal uttarakhand"
    },
    {
        "name": "Kumaoni Brahmin / Rajput",
        "guj": "કુમાઉની",
        "group": "North India",
        "keywords": "kumaoni pant pandey joshi bisht uttarakhand"
    },
    {
        "name": "Kashmiri Pandit",
        "guj": "કાશ્મીરી પંડિત",
        "group": "North India",
        "keywords": "kashmiri pandit kaul raina dhar tickoo jammu kashmir"
    },
    {
        "name": "Dogra",
        "guj": "ડોગરા",
        "group": "North India",
        "keywords": "dogra rajput brahmin jammu himachal"
    },
    {
        "name": "Thakur (UP / Bihar)",
        "guj": "ઠાકુર (UP/બિહાર)",
        "group": "North India",
        "keywords": "thakur rajput singh up bihar"
    },
    {
        "name": "Gupta",
        "guj": "ગુપ્તા",
        "group": "North India",
        "keywords": "gupta baniya vaishya up bihar delhi mp"
    },
    {
        "name": "Rastogi",
        "guj": "રસ્તોગી",
        "group": "North India",
        "keywords": "rastogi vaishya baniya up delhi"
    },
    {
        "name": "Srivastava (Kayastha)",
        "guj": "શ્રીવાસ્તવ",
        "group": "North India",
        "keywords": "srivastava shrivastava kayastha up bihar"
    },
    {
        "name": "Saxena (Kayastha)",
        "guj": "સક્સેના",
        "group": "North India",
        "keywords": "saxena kayastha up delhi mp"
    },
    {
        "name": "Mathur (Kayastha)",
        "guj": "માથુર",
        "group": "North India",
        "keywords": "mathur kayastha rajasthan delhi up"
    },
    {
        "name": "Bhatnagar (Kayastha)",
        "guj": "ભટનાગર",
        "group": "North India",
        "keywords": "bhatnagar kayastha up delhi"
    },
    {
        "name": "Nigam (Kayastha)",
        "guj": "નિગમ",
        "group": "North India",
        "keywords": "nigam kayastha up mp"
    },
    {
        "name": "Lodhi / Lodh",
        "guj": "લોધી",
        "group": "North India",
        "keywords": "lodhi lodh rajput up mp"
    },
    {
        "name": "Kushwaha / Maurya / Shakya",
        "guj": "કુશવાહા / મૌર્ય",
        "group": "North India",
        "keywords": "kushwaha maurya shakya koeri up bihar"
    },
    {
        "name": "Nishad / Kashyap",
        "guj": "નિષાદ / કશ્યપ",
        "group": "North India",
        "keywords": "nishad kashyap mallah kewat up bihar"
    },
    {
        "name": "Jatav",
        "guj": "જાટવ",
        "group": "North India",
        "keywords": "jatav sc up delhi rajasthan haryana"
    },
    {
        "name": "Pasi",
        "guj": "પાસી",
        "group": "North India",
        "keywords": "pasi up bihar"
    },
    {
        "name": "Sood",
        "guj": "સૂદ",
        "group": "North India",
        "keywords": "sood sud himachal punjab chandigarh"
    },
    {
        "name": "Mahajan",
        "guj": "મહાજન",
        "group": "North India",
        "keywords": "mahajan punjab jammu himachal maharashtra"
    },
    {
        "name": "Chaurasia",
        "guj": "ચૌરસિયા",
        "group": "North India",
        "keywords": "chaurasia barai up bihar mp"
    },
    {
        "name": "Barnwal",
        "guj": "બર્નવાલ",
        "group": "North India",
        "keywords": "barnwal vaishya bihar jharkhand up"
    },
    {
        "name": "Punjabi Khatri",
        "guj": "પંજાબી ખત્રી",
        "group": "Punjab & Chandigarh",
        "keywords": "punjabi khatri kapoor khanna malhotra sethi chopra chandigarh delhi"
    },
    {
        "name": "Punjabi Arora",
        "guj": "પંજાબી અરોરા",
        "group": "Punjab & Chandigarh",
        "keywords": "punjabi arora batra chawla ahuja punjab delhi"
    },
    {
        "name": "Punjabi Aggarwal",
        "guj": "પંજાબી અગ્રવાલ",
        "group": "Punjab & Chandigarh",
        "keywords": "punjabi aggarwal agarwal baniya punjab"
    },
    {
        "name": "Mohyal Brahmin",
        "guj": "મોહ્યાલ બ્રાહ્મણ",
        "group": "Punjab & Chandigarh",
        "keywords": "mohyal brahmin dutt bali chhibber vaid punjab"
    },
    {
        "name": "Punjabi Saraswat Brahmin",
        "guj": "પંજાબી સારસ્વત બ્રાહ્મણ",
        "group": "Punjab & Chandigarh",
        "keywords": "punjabi saraswat brahmin sharma punjab"
    },
    {
        "name": "Kamboj",
        "guj": "કંબોજ",
        "group": "Punjab & Chandigarh",
        "keywords": "kamboj punjab haryana"
    },
    {
        "name": "Ramgarhia",
        "guj": "રામગઢિયા",
        "group": "Punjab & Chandigarh",
        "keywords": "ramgarhia punjab"
    },
    {
        "name": "Bengali Brahmin",
        "guj": "બંગાળી બ્રાહ્મણ",
        "group": "East India",
        "keywords": "bengali brahmin chatterjee banerjee mukherjee ganguly bhattacharya kolkata west bengal"
    },
    {
        "name": "Bengali Kayastha",
        "guj": "બંગાળી કાયસ્થ",
        "group": "East India",
        "keywords": "bengali kayastha bose ghosh mitra dutta sen das kolkata west bengal"
    },
    {
        "name": "Baidya",
        "guj": "વૈદ્ય (બંગાળી)",
        "group": "East India",
        "keywords": "baidya sen gupta dasgupta west bengal"
    },
    {
        "name": "Mahishya",
        "guj": "મહિષ્ય",
        "group": "East India",
        "keywords": "mahishya west bengal"
    },
    {
        "name": "Sadgope",
        "guj": "સદગોપ",
        "group": "East India",
        "keywords": "sadgope west bengal"
    },
    {
        "name": "Subarnabanik",
        "guj": "સુવર્ણબણિક",
        "group": "East India",
        "keywords": "subarnabanik west bengal kolkata"
    },
    {
        "name": "Gandhabanik",
        "guj": "ગંધબણિક",
        "group": "East India",
        "keywords": "gandhabanik west bengal"
    },
    {
        "name": "Saha",
        "guj": "સાહા",
        "group": "East India",
        "keywords": "saha west bengal tripura assam"
    },
    {
        "name": "Tili",
        "guj": "તિલી",
        "group": "East India",
        "keywords": "tili west bengal"
    },
    {
        "name": "Namasudra",
        "guj": "નમશૂદ્ર",
        "group": "East India",
        "keywords": "namasudra west bengal assam"
    },
    {
        "name": "Odia Brahmin",
        "guj": "ઓડિયા બ્રાહ્મણ",
        "group": "East India",
        "keywords": "odia oriya brahmin panda mishra dash tripathy odisha"
    },
    {
        "name": "Karan (Odia)",
        "guj": "કરણ (ઓડિશા)",
        "group": "East India",
        "keywords": "karan patnaik mohanty odisha"
    },
    {
        "name": "Khandayat",
        "guj": "ખંડાયત",
        "group": "East India",
        "keywords": "khandayat swain sahoo nayak odisha"
    },
    {
        "name": "Chasa / Paika",
        "guj": "ચાસા / પાઈકા",
        "group": "East India",
        "keywords": "chasa paika odisha"
    },
    {
        "name": "Gopal (Odia)",
        "guj": "ગોપાલ (ઓડિશા)",
        "group": "East India",
        "keywords": "gopal behara odisha"
    },
    {
        "name": "Kalita (Assam)",
        "guj": "કલિતા (આસામ)",
        "group": "East India",
        "keywords": "kalita assam assamese"
    },
    {
        "name": "Ahom (Assam)",
        "guj": "અહોમ (આસામ)",
        "group": "East India",
        "keywords": "ahom gogoi borah assam"
    },
    {
        "name": "Koch / Rajbongshi",
        "guj": "કોચ / રાજબંશી",
        "group": "East India",
        "keywords": "koch rajbongshi assam bengal"
    },
    {
        "name": "Lingayat",
        "guj": "લિંગાયત",
        "group": "South India (Karnataka)",
        "keywords": "lingayat veerashaiva patil karnataka bangalore"
    },
    {
        "name": "Vokkaliga / Gowda",
        "guj": "વોક્કાલિગા / ગૌડા",
        "group": "South India (Karnataka)",
        "keywords": "vokkaliga gowda karnataka bangalore mysore"
    },
    {
        "name": "Madhwa Brahmin",
        "guj": "માધ્વ બ્રાહ્મણ",
        "group": "South India (Karnataka)",
        "keywords": "madhwa brahmin rao kulkarni karnataka"
    },
    {
        "name": "Smartha Brahmin",
        "guj": "સ્માર્ત બ્રાહ્મણ",
        "group": "South India (Karnataka)",
        "keywords": "smartha brahmin karnataka"
    },
    {
        "name": "Havyaka Brahmin",
        "guj": "હવ્યક બ્રાહ્મણ",
        "group": "South India (Karnataka)",
        "keywords": "havyaka brahmin hegde bhat karnataka"
    },
    {
        "name": "Bunt / Shetty",
        "guj": "બંટ / શેટ્ટી",
        "group": "South India (Karnataka)",
        "keywords": "bunt shetty rai mangalore udupi karnataka mumbai"
    },
    {
        "name": "Billava",
        "guj": "બિલ્લવા",
        "group": "South India (Karnataka)",
        "keywords": "billava poojary mangalore karnataka"
    },
    {
        "name": "Kuruba",
        "guj": "કુરુબા",
        "group": "South India (Karnataka)",
        "keywords": "kuruba karnataka"
    },
    {
        "name": "Devanga",
        "guj": "દેવાંગા",
        "group": "South India (Karnataka)",
        "keywords": "devanga karnataka tamil nadu andhra"
    },
    {
        "name": "Ediga",
        "guj": "એડિગા",
        "group": "South India (Karnataka)",
        "keywords": "ediga karnataka"
    },
    {
        "name": "Reddy",
        "guj": "રેડ્ડી",
        "group": "South India (AP & Telangana)",
        "keywords": "reddy telugu andhra telangana hyderabad"
    },
    {
        "name": "Kamma",
        "guj": "કમ્મા",
        "group": "South India (AP & Telangana)",
        "keywords": "kamma chowdary naidu rao telugu andhra telangana"
    },
    {
        "name": "Kapu / Munnuru Kapu",
        "guj": "કાપુ",
        "group": "South India (AP & Telangana)",
        "keywords": "kapu munnuru kapu naidu telugu andhra telangana"
    },
    {
        "name": "Velama",
        "guj": "વેલામા",
        "group": "South India (AP & Telangana)",
        "keywords": "velama rao telugu telangana andhra"
    },
    {
        "name": "Arya Vysya",
        "guj": "આર્ય વૈશ્ય",
        "group": "South India (AP & Telangana)",
        "keywords": "arya vysya komati gupta andhra telangana karnataka"
    },
    {
        "name": "Niyogi Brahmin",
        "guj": "નિયોગી બ્રાહ્મણ",
        "group": "South India (AP & Telangana)",
        "keywords": "niyogi telugu brahmin andhra telangana"
    },
    {
        "name": "Vaidiki Brahmin",
        "guj": "વૈદિકી બ્રાહ્મણ",
        "group": "South India (AP & Telangana)",
        "keywords": "vaidiki telugu brahmin andhra telangana"
    },
    {
        "name": "Balija",
        "guj": "બલિજા",
        "group": "South India (AP & Telangana)",
        "keywords": "balija naidu andhra telangana"
    },
    {
        "name": "Yadava (Golla)",
        "guj": "યાદવા (ગોલ્લા)",
        "group": "South India (AP & Telangana)",
        "keywords": "yadava golla andhra telangana"
    },
    {
        "name": "Mala",
        "guj": "માલા",
        "group": "South India (AP & Telangana)",
        "keywords": "mala sc andhra telangana"
    },
    {
        "name": "Madiga",
        "guj": "માદિગા",
        "group": "South India (AP & Telangana)",
        "keywords": "madiga sc andhra telangana"
    },
    {
        "name": "Iyer (Tamil Brahmin)",
        "guj": "અય્યર બ્રાહ્મણ",
        "group": "South India (Tamil Nadu)",
        "keywords": "iyer tamil brahmin chennai tamil nadu"
    },
    {
        "name": "Iyengar (Tamil Brahmin)",
        "guj": "અય્યંગાર બ્રાહ્મણ",
        "group": "South India (Tamil Nadu)",
        "keywords": "iyengar tamil brahmin chennai tamil nadu"
    },
    {
        "name": "Mudaliar",
        "guj": "મુદલિયાર",
        "group": "South India (Tamil Nadu)",
        "keywords": "mudaliar tamil nadu chennai"
    },
    {
        "name": "Pillai",
        "guj": "પિલ્લઈ",
        "group": "South India (Tamil Nadu)",
        "keywords": "pillai vellalar tamil nadu kerala"
    },
    {
        "name": "Chettiar",
        "guj": "ચેટ્ટિયાર",
        "group": "South India (Tamil Nadu)",
        "keywords": "chettiar nattukottai tamil nadu"
    },
    {
        "name": "Nadar",
        "guj": "નાદર",
        "group": "South India (Tamil Nadu)",
        "keywords": "nadar tamil nadu"
    },
    {
        "name": "Thevar (Mukkulathor)",
        "guj": "થેવર",
        "group": "South India (Tamil Nadu)",
        "keywords": "thevar mukkulathor kallar maravar tamil nadu"
    },
    {
        "name": "Gounder / Kongu Vellalar",
        "guj": "ગૌન્ડર",
        "group": "South India (Tamil Nadu)",
        "keywords": "gounder kongu vellalar coimbatore tamil nadu"
    },
    {
        "name": "Vanniyar",
        "guj": "વન્નિયાર",
        "group": "South India (Tamil Nadu)",
        "keywords": "vanniyar tamil nadu"
    },
    {
        "name": "Naidu",
        "guj": "નાયડુ",
        "group": "South India (Tamil Nadu)",
        "keywords": "naidu tamil nadu andhra"
    },
    {
        "name": "Adi Dravida",
        "guj": "આદિ દ્રવિડ",
        "group": "South India (Tamil Nadu)",
        "keywords": "adi dravida tamil nadu"
    },
    {
        "name": "Nair",
        "guj": "નાયર",
        "group": "South India (Kerala)",
        "keywords": "nair menon pillai kurup kerala malayali"
    },
    {
        "name": "Ezhava / Thiyya",
        "guj": "એઝાવા / થિયા",
        "group": "South India (Kerala)",
        "keywords": "ezhava thiyya kerala malayali"
    },
    {
        "name": "Namboodiri Brahmin",
        "guj": "નંબૂદિરી બ્રાહ્મણ",
        "group": "South India (Kerala)",
        "keywords": "namboodiri namboothiri kerala brahmin"
    },
    {
        "name": "Menon",
        "guj": "મેનન",
        "group": "South India (Kerala)",
        "keywords": "menon nair kerala"
    },
    {
        "name": "Warrier",
        "guj": "વારિયર",
        "group": "South India (Kerala)",
        "keywords": "warrier variyar ambalavasi kerala"
    },
    {
        "name": "Ambalavasi",
        "guj": "અંબાલાવાસી",
        "group": "South India (Kerala)",
        "keywords": "ambalavasi kerala"
    },
    {
        "name": "Pulaya",
        "guj": "પુલયા",
        "group": "South India (Kerala)",
        "keywords": "pulaya kerala"
    }
];

let CASTES_DATA = [];
var LS_CASTES_KEY = 'LS_COMMUNITY_CASTES';

/* ============================================================ DATA SYNC ============================================================ */
var LS_USERS_KEY = 'LS_COMMUNITY_USERS';
var LS_PAYMENTS_KEY = 'LS_ADMIN_PAYMENTS';
var LS_REPORTS_KEY = 'LS_COMMUNITY_REPORTS';
var LS_INTERESTS_KEY = 'LS_COMMUNITY_INTERESTS';
var LS_NOTIFS_KEY = 'LS_ADMIN_NOTIFS';
var LS_FAQS_KEY = 'LS_COMMUNITY_FAQS';
var LS_HOWITWORKS_KEY = 'LS_COMMUNITY_HOWITWORKS';
var LS_CONTACT_KEY = 'LS_COMMUNITY_CONTACT';
var LS_COMMUNITY_AUTO_APPROVE = 'LS_COMMUNITY_AUTO_APPROVE';
var LS_COMMUNITY_MAINTENANCE = 'LS_COMMUNITY_MAINTENANCE';

window.LS_COMMUNITY_AUTO_APPROVE = LS_COMMUNITY_AUTO_APPROVE;
window.LS_COMMUNITY_MAINTENANCE = LS_COMMUNITY_MAINTENANCE;
window.LS_CASTES_KEY = LS_CASTES_KEY;
window.LS_USERS_KEY = LS_USERS_KEY;
window.LS_PAYMENTS_KEY = LS_PAYMENTS_KEY;
window.LS_REPORTS_KEY = LS_REPORTS_KEY;
window.LS_INTERESTS_KEY = LS_INTERESTS_KEY;
window.LS_NOTIFS_KEY = LS_NOTIFS_KEY;
window.LS_FAQS_KEY = LS_FAQS_KEY;
window.LS_HOWITWORKS_KEY = LS_HOWITWORKS_KEY;
window.LS_CONTACT_KEY = LS_CONTACT_KEY;

/* ADMIN_CREDS & LS_ADMIN_CREDS_KEY initialized securely in admin-security.js */

function loadAdminData() {
    try {
        // ── Supabase-first: All data comes directly from Supabase Cloud.
        //    No localStorage caching is used.
        USERS = [];
        PAYMENTS = [];
        REPORTS = [];
        INTERESTS = [];
        NOTIFS = [];

        // One-time cleanup of legacy localStorage caches
        try {
            localStorage.removeItem(LS_USERS_KEY);
            localStorage.removeItem(LS_PAYMENTS_KEY);
            localStorage.removeItem(LS_INTERESTS_KEY);
            localStorage.removeItem(LS_REPORTS_KEY);
            localStorage.removeItem(LS_NOTIFS_KEY);
            localStorage.removeItem(LS_FAQS_KEY);
            localStorage.removeItem(LS_HOWITWORKS_KEY);
            localStorage.removeItem(LS_CASTES_KEY);
        } catch(e) {}

        // In-memory defaults as initial fallback before Supabase fetch completes
        FAQS = [
            ['How do I register?', 'Sign in with Google in 1 click, select your community (Step 1), upload up to 3 photos, fill basic details & Village/District (Step 2) — your profile goes live!'],
            ['Is Mangal Setu free for everyone?', 'Yes! Mangal Setu is 100% Lifetime Free for both girls and boys to browse profiles, send daily interest requests (Boys: 2/day, Girls: 3/day), and chat safely inside the app (supported by minimal ads).'],
            ['Are there any membership charges?', 'No! There are zero membership fees, zero broker commissions, and zero renewal charges for either boys or girls.'],
            ['How do members contact each other?', 'Once a mutual interest request is accepted, both members unlock safe in-app text chat where they can respectfully exchange additional details as desired.'],
            ['Are phone numbers or personal details collected?', 'No. For member safety and privacy, mobile numbers, full addresses, education, income, and family details are not collected on profiles.'],
            ['How do multi-photo profiles work?', 'Members can upload up to 3 high-resolution photos. Admin and verified members can view all photos in the photo gallery carousel.']
        ];
        GUIDE_STEPS = JSON.parse(JSON.stringify(DEFAULT_GUIDE_STEPS));
        CASTES_DATA = JSON.parse(JSON.stringify(DEFAULT_COMMUNITIES));

        const credsKey = (typeof LS_ADMIN_CREDS_KEY !== 'undefined') ? LS_ADMIN_CREDS_KEY : (window.LS_ADMIN_CREDS_KEY || 'LS_ADMIN_CREDENTIALS');
        const storedCreds = localStorage.getItem(credsKey);
        if (storedCreds) {
            try {
                const parsedCreds = JSON.parse(storedCreds);
                if (parsedCreds && parsedCreds.email && (parsedCreds.passHash || parsedCreds.pass)) {
                    if (typeof ADMIN_CREDS !== 'undefined') ADMIN_CREDS = parsedCreds;
                    window.ADMIN_CREDS = parsedCreds;
                }
            } catch(e) {}
        }
    } catch(e) {
        console.error('[Admin] loadAdminData error:', e);
    }
}

/**
 * Save FAQs and How It Works steps directly to Supabase app_settings table
 */
async function saveAdminData() {
    try {
        if (typeof supabaseSetAppSetting === 'function') {
            await Promise.all([
                supabaseSetAppSetting('faqs', FAQS),
                supabaseSetAppSetting('guide_steps', GUIDE_STEPS)
            ]);
            console.info('[Admin] FAQs and Guide steps saved to Supabase app_settings');
        }
    } catch (e) {
        console.error('[Admin] Error saving FAQs/Guide to Supabase:', e);
    }
    saveCastesData();
}

/**
 * Save Castes directory directly to Supabase app_settings table
 */
async function saveCastesData() {
    try {
        if (typeof supabaseSetAppSetting === 'function') {
            await supabaseSetAppSetting('castes', CASTES_DATA);
            console.info('[Admin] Castes saved to Supabase app_settings');
        }
    } catch (e) {
        console.error('[Admin] Error saving Castes to Supabase:', e);
    }
}

/**
 * Asynchronously fetch all live member registrations, payments, interests, reports,
 * and app_settings (faqs, guide_steps, castes) directly from Supabase
 */
async function syncAdminDataFromSupabase() {
    const shouldShowLoader = !USERS || USERS.length === 0;
    try {
        if (shouldShowLoader && typeof showGlobalLoader === 'function') {
            showGlobalLoader('Loading live admin data from Supabase...', 1500);
        }
        // ── USERS (profiles) ──────────────────────────────────────────────────
        if (typeof supabaseFetchAllProfilesForAdmin === 'function') {
            const remoteProfiles = await supabaseFetchAllProfilesForAdmin();
            if (Array.isArray(remoteProfiles)) {
                USERS = remoteProfiles.filter(u => u && u.accountStatus !== 'deleted' && (typeof isUserPurged !== 'function' || !isUserPurged(u)));
                window.USERS = USERS;
                if (typeof renderUsers === 'function' && document.getElementById('userList')) renderUsers();
                if (typeof renderDashboard === 'function') renderDashboard();
                const activeEl = document.querySelector('.screen.active');
                if (activeEl && activeEl.id === 'scr-userdetail' && state && (state.activeUserId || sessionStorage.getItem('admin_activeUserId')) && typeof openUserDetail === 'function') {
                    openUserDetail(state.activeUserId || sessionStorage.getItem('admin_activeUserId'));
                }
            }
        }

        // ── PAYMENTS ──────────────────────────────────────────────────────────
        if (typeof supabaseFetchPaymentsForAdmin === 'function') {
            const remotePayments = await supabaseFetchPaymentsForAdmin();
            if (Array.isArray(remotePayments)) {
                PAYMENTS = remotePayments;
                window.PAYMENTS = PAYMENTS;
                if (typeof renderPayments === 'function' && document.getElementById('payList')) renderPayments();
                if (typeof renderDashboard === 'function') renderDashboard();
            }
        }

        // ── INTERESTS / MATCHES ───────────────────────────────────────────────
        if (typeof supabaseFetchAllInterestsForAdmin === 'function') {
            const remoteInterests = await supabaseFetchAllInterestsForAdmin();
            if (Array.isArray(remoteInterests)) {
                INTERESTS = remoteInterests;
                window.INTERESTS = INTERESTS;
                if (typeof renderInterests === 'function' && document.getElementById('interestList')) renderInterests();
                if (typeof renderDashboard === 'function') renderDashboard();
                const activeEl = document.querySelector('.screen.active');
                if (activeEl && activeEl.id === 'scr-interestdetail' && state && (state.activeInterestId || sessionStorage.getItem('admin_activeInterestId')) && typeof openInterestDetail === 'function') {
                    openInterestDetail(state.activeInterestId || sessionStorage.getItem('admin_activeInterestId'));
                }
            }
        }

        // ── REPORTS ───────────────────────────────────────────────────────────
        if (typeof supabaseFetchReportsForAdmin === 'function') {
            const remoteReports = await supabaseFetchReportsForAdmin();
            if (Array.isArray(remoteReports)) {
                REPORTS = remoteReports;
                window.REPORTS = REPORTS;
                if (typeof renderReports === 'function' && document.getElementById('reportList')) renderReports();
            }
        }

        // ── MAINTENANCE MODE ──────────────────────────────────────────────────
        if (typeof supabaseGetMaintenanceMode === 'function') {
            const liveMaint = await supabaseGetMaintenanceMode();
            const maintToggle = document.getElementById('toggleMaintenance');
            if (maintToggle) maintToggle.classList.toggle('on', !!liveMaint);
        }

        // ── APP CONFIG (FAQS / GUIDE / CASTES) from Supabase app_settings ──
        if (typeof supabaseGetAppSetting === 'function') {
            try {
                const [remoteFaqs, remoteGuide, remoteCastes, remoteContact] = await Promise.all([
                    supabaseGetAppSetting('faqs'),
                    supabaseGetAppSetting('guide_steps'),
                    supabaseGetAppSetting('castes'),
                    supabaseGetAppSetting('contact_details')
                ]);
                if (Array.isArray(remoteFaqs) && remoteFaqs.length > 0) {
                    FAQS = remoteFaqs;
                    window.FAQS = FAQS;
                    if (typeof renderHelp === 'function' && document.getElementById('helpContent')) renderHelp();
                }
                if (Array.isArray(remoteGuide) && remoteGuide.length > 0) {
                    GUIDE_STEPS = remoteGuide.map(s => {
                        const step = typeof s === 'string' ? { title: s, desc: '' } : { ...s };
                        if (step.desc && (step.desc.includes('Razorpay') || step.title.includes('Government Verified'))) {
                            step.title = 'Membership & Instant UPI Pass';
                            step.desc = 'Both girls and boys enjoy 100% free lifetime access to browse profiles, send interests, and chat — supported by minimal, safe ads.';
                        }
                        return step;
                    });
                    window.GUIDE_STEPS = GUIDE_STEPS;
                    if (typeof renderHelp === 'function' && document.getElementById('helpContent')) renderHelp();
                }
                if (Array.isArray(remoteCastes) && remoteCastes.length > 0) {
                    const seenC = new Set();
                    const mergedC = [];
                    const pushC = (c) => {
                        if (!c || !c.name) return;
                        const k = String(c.name).trim().toLowerCase();
                        if (seenC.has(k)) return;
                        seenC.add(k);
                        mergedC.push(c);
                    };
                    const otherEntry = DEFAULT_COMMUNITIES.find(c => c.isOther || String(c.name).toLowerCase().startsWith('other ('));
                    if (otherEntry) pushC(otherEntry);
                    remoteCastes.forEach(pushC);
                    CASTES_DATA = mergedC;
                    window.CASTES_DATA = CASTES_DATA;
                    if (typeof renderCastes === 'function' && document.getElementById('casteAdminList')) renderCastes();
                }
                if (remoteContact && typeof remoteContact === 'object') {
                    window.REMOTE_CONTACT = remoteContact;
                    try { localStorage.setItem(LS_CONTACT_KEY, JSON.stringify(remoteContact)); } catch(e) {}
                }
            } catch (cfgErr) {
                console.warn('[Admin] App settings fetch note:', cfgErr);
            }
        }

        // ── NOTIFS (generated from live DB data in memory) ────────────────────
        syncAdminNotifsFromDatabase();

        // Refresh active screen with freshest database state
        if (typeof refreshCurrentScreen === 'function') {
            refreshCurrentScreen();
        } else if (typeof window.refreshCurrentScreen === 'function') {
            window.refreshCurrentScreen();
        }
    } catch (err) {
        console.warn('[Admin] Supabase sync notice:', err);
    } finally {
        if (shouldShowLoader && typeof hideGlobalLoader === 'function') {
            hideGlobalLoader();
        }
    }
}

/**
 * Sync real administrative notifications directly from live database tables in memory
 */
function syncAdminNotifsFromDatabase() {
    // 1. Purge any existing notifications relating to deleted / purged users
    if (Array.isArray(NOTIFS)) {
        NOTIFS = NOTIFS.filter(n => {
            if (!n) return false;
            const tid = String(n.targetId || n.userId || '');
            const teml = (n.targetEmail || '').toLowerCase().trim();
            if (typeof isUserPurged === 'function') {
                if (tid && isUserPurged(tid)) return false;
                if (teml && isUserPurged(teml)) return false;
            }
            return true;
        });
    }

    const existingKeys = new Set(NOTIFS.map(n => n.id || (n.txt + '::' + n.time)));
    const generated = [];

    // Real profile registrations (strictly exclude deleted & purged accounts)
    if (Array.isArray(USERS)) {
        USERS.filter(u => u && (u.accountStatus || u.account_status) !== 'deleted' && (typeof isUserPurged !== 'function' || !isUserPurged(u)))
            .slice(0, 12).forEach(u => {
            const k = `user_${u.id}`;
            if (!existingKeys.has(k)) {
                generated.push({
                    id: k,
                    icon: 'fa-user-plus',
                    txt: `New member: ${u.name || 'Member'}`,
                    sub: `${u.village || u.city || 'Gujarat'} · ${u.gender === 'Girl' ? 'Girl (Free)' : 'Boy'} · ${u.community || u.caste || ''}`,
                    time: u.registered || 'Recently',
                    unread: false,
                    type: 'user',
                    targetId: u.id,
                    targetEmail: u.email || ''
                });
                existingKeys.add(k);
            }
        });
    }

    // Real payments (strictly exclude payments from deleted/purged accounts)
    if (Array.isArray(PAYMENTS)) {
        PAYMENTS.filter(p => {
            if (!p) return false;
            const pUid = String(p.userId || p.user_id || '');
            const pEml = (p.userEmail || p.email || '').toLowerCase().trim();
            if (typeof isUserPurged === 'function' && (isUserPurged(pUid) || isUserPurged(pEml))) return false;
            return true;
        }).slice(0, 12).forEach(p => {
            const k = `pay_${p.id}`;
            if (!existingKeys.has(k)) {
                generated.push({
                    id: k,
                    icon: 'fa-sack-dollar',
                    txt: `₹${p.amount || 199} payment from ${p.userName || 'Member'}`,
                    sub: `Pass activated · ${p.method || 'UPI'} · TXN: ${p.id}`,
                    time: p.date + (p.time ? ' ' + p.time : ''),
                    unread: false,
                    type: 'payment',
                    targetId: p.id,
                    userId: p.userId || p.user_id || ''
                });
                existingKeys.add(k);
            }
        });
    }

    // Real interests (strictly exclude interests involving deleted/purged accounts)
    if (Array.isArray(INTERESTS)) {
        INTERESTS.filter(i => {
            if (!i) return false;
            const sId = String(i.sender_id || i.fromUserId || '');
            const rId = String(i.receiver_id || i.toUserId || '');
            const sEml = (i.sender_email || i.fromEmail || '').toLowerCase().trim();
            const rEml = (i.receiver_email || i.toEmail || '').toLowerCase().trim();
            if (typeof isUserPurged === 'function' && (isUserPurged(sId) || isUserPurged(rId) || isUserPurged(sEml) || isUserPurged(rEml))) return false;
            return true;
        }).slice(0, 12).forEach(i => {
            const k = `int_${i.id}`;
            if (!existingKeys.has(k)) {
                const sName = (i.from && i.from.name) || i.senderName || 'Member';
                const rName = (i.to && i.to.name) || i.receiverName || 'Member';
                generated.push({
                    id: k,
                    icon: i.status === 'accepted' ? 'fa-heart-circle-check' : 'fa-heart',
                    txt: `Interest: ${sName} → ${rName}`,
                    sub: `Status: ${(i.status || 'pending').toUpperCase()} · Sent: ${i.date || 'Recent'}`,
                    time: i.date || 'Recently',
                    unread: false,
                    type: 'interest',
                    targetId: i.id
                });
                existingKeys.add(k);
            }
        });
    }

    if (generated.length > 0) {
        NOTIFS = [...generated, ...NOTIFS];
        if (typeof updateAdminNotifBadge === 'function') updateAdminNotifBadge();
        if (typeof renderNotifs === 'function') renderNotifs();
        if (typeof renderDashboard === 'function') renderDashboard();
    }
}
window.syncAdminNotifsFromDatabase = syncAdminNotifsFromDatabase;

/**
 * Realtime subscription: Admin listens live to new registrations, profile edits,
 * payments, interests, chat messages, and app_settings (faqs/castes/guide)
 */
function setupAdminRealtime() {
    try {
        if (typeof supabaseSubscribeAdminRealtime === 'function') {
            supabaseSubscribeAdminRealtime({
                onInterestsChange: async (payload) => {
                    console.info('[Admin Realtime] Interest change:', payload);
                    if (typeof supabaseFetchAllInterestsForAdmin === 'function') {
                        const remoteInterests = await supabaseFetchAllInterestsForAdmin();
                        if (Array.isArray(remoteInterests)) {
                            INTERESTS = remoteInterests;
                            window.INTERESTS = INTERESTS;
                            if (typeof renderInterests === 'function' && document.getElementById('interestList')) renderInterests();
                            if (typeof renderDashboard === 'function') renderDashboard();
                        }
                    }
                    const newRow = payload.new;
                    if (newRow && payload.eventType === 'INSERT') {
                        NOTIFS.unshift({
                            id: `int_${newRow.id || Date.now()}`,
                            icon: 'fa-heart',
                            txt: `New interest: ${newRow.sender_name || 'Member'} to ${newRow.receiver_name || 'Member'}`,
                            sub: `Status: ${(newRow.status || 'pending').toUpperCase()}`,
                            time: 'Just now',
                            unread: true,
                            type: 'interest',
                            targetId: newRow.id
                        });
                        if (typeof updateAdminNotifBadge === 'function') updateAdminNotifBadge();
                        if (typeof renderNotifs === 'function') renderNotifs();
                        if (typeof showToast === 'function') showToast(`New interest request sent by ${newRow.sender_name || 'Member'}`);
                    }
                },
                onMessagesChange: async (payload) => {
                    console.info('[Admin Realtime] Message change:', payload);
                    // If chat monitor is currently open, refresh conversation live!
                    const activeScreen = document.querySelector('.screen.active');
                    if (activeScreen && activeScreen.id === 'scr-chatmonitor' && window.activeChatMonitorPair) {
                        const { userA, userB } = window.activeChatMonitorPair;
                        if (typeof openChatMonitor === 'function') {
                            openChatMonitor(userA, userB, true);
                        }
                    }
                },
                onPaymentsChange: async (payload) => {
                    if (typeof supabaseFetchPaymentsForAdmin === 'function') {
                        const remotePayments = await supabaseFetchPaymentsForAdmin();
                        if (Array.isArray(remotePayments)) {
                            PAYMENTS = remotePayments;
                            window.PAYMENTS = PAYMENTS;
                            if (typeof renderPayments === 'function' && document.getElementById('payList')) renderPayments();
                            if (typeof renderDashboard === 'function') renderDashboard();
                        }
                    }
                    if (payload && payload.eventType === 'INSERT' && payload.new) {
                        const newPay = payload.new;
                        NOTIFS.unshift({
                            id: `pay_${newPay.id}_${Date.now()}`,
                            icon: 'fa-sack-dollar',
                            txt: `Payment received: ₹${newPay.amount || 199} from ${newPay.user_name || 'Member'}`,
                            sub: `Pass activated via ${newPay.method || 'UPI'} (TXN: ${newPay.id})`,
                            time: 'Just now',
                            unread: true,
                            type: 'payment',
                            targetId: newPay.id
                        });
                        if (typeof updateAdminNotifBadge === 'function') updateAdminNotifBadge();
                        if (typeof renderNotifs === 'function') renderNotifs();
                        if (typeof renderDashboard === 'function') renderDashboard();
                        if (typeof showToast === 'function') showToast(`💰 Payment received: ₹${newPay.amount || 199} from ${newPay.user_name || 'Member'}`);
                    }
                },
                onProfilesChange: async (payload) => {
                    const isDeleteEvent = payload && (payload.eventType === 'DELETE' || (payload.eventType === 'UPDATE' && payload.new && (payload.new.account_status === 'deleted' || payload.new.accountStatus === 'deleted')));
                    if (isDeleteEvent) {
                        const delId = payload.old?.id || payload.new?.id;
                        const delEmail = payload.old?.email || payload.new?.email;
                        const delUid = payload.old?.user_id || payload.new?.user_id;
                        if (typeof registerPurgedUserId === 'function') {
                            registerPurgedUserId(delId, delUid, delEmail);
                        }
                        USERS = USERS.filter(u => {
                            if (!u) return false;
                            if (delId && (u.id === delId || String(u.id) === String(delId))) return false;
                            if (delUid && (u.userId === delUid || u.user_id === delUid || String(u.id) === String(delUid))) return false;
                            if (delEmail && u.email && u.email.toLowerCase() === String(delEmail).toLowerCase()) return false;
                            return true;
                        });
                        window.USERS = USERS;
                        if (typeof renderUsers === 'function' && document.getElementById('userList')) renderUsers();
                        if (typeof renderProfileMgmt === 'function' && document.getElementById('profileMgmtList')) renderProfileMgmt();
                        if (typeof renderDashboard === 'function') renderDashboard();
                    }
                    if (typeof supabaseFetchAllProfilesForAdmin === 'function') {
                        const remoteProfiles = await supabaseFetchAllProfilesForAdmin();
                        if (Array.isArray(remoteProfiles)) {
                            USERS = remoteProfiles.filter(u => u && (typeof isUserPurged !== 'function' || !isUserPurged(u)));
                            window.USERS = USERS;
                            if (typeof renderUsers === 'function' && document.getElementById('userList')) renderUsers();
                            if (typeof renderProfileMgmt === 'function' && document.getElementById('profileMgmtList')) renderProfileMgmt();
                            if (typeof renderDashboard === 'function') renderDashboard();
                            const activeScreen = document.querySelector('.screen.active');
                            if (activeScreen && activeScreen.id === 'scr-userdetail' && typeof openUserDetail === 'function') {
                                const currentUid = state.activeUserId || sessionStorage.getItem('admin_activeUserId');
                                if (currentUid) openUserDetail(currentUid);
                            }
                        }
                    }
                    if (payload && payload.eventType === 'INSERT' && payload.new) {
                        const newMember = payload.new;
                        NOTIFS.unshift({
                            id: `user_${newMember.id}_${Date.now()}`,
                            icon: 'fa-user-plus',
                            txt: `New registration: ${newMember.name || 'New Member'}`,
                            sub: `${newMember.village || newMember.city || 'Gujarat'} · ${newMember.community || newMember.caste || ''}`,
                            time: 'Just now',
                            unread: true,
                            type: 'user',
                            targetId: newMember.id
                        });
                        if (typeof updateAdminNotifBadge === 'function') updateAdminNotifBadge();
                        if (typeof renderNotifs === 'function') renderNotifs();
                        if (typeof renderDashboard === 'function') renderDashboard();
                        if (typeof showToast === 'function') showToast(`🎉 New registration: ${newMember.name || 'Member'}`);
                    }
                },
                onReportsChange: async (payload) => {
                    console.info('[Admin Realtime] Report change:', payload);
                    if (typeof supabaseFetchReportsForAdmin === 'function') {
                        const remoteReports = await supabaseFetchReportsForAdmin();
                        if (Array.isArray(remoteReports)) {
                            REPORTS = remoteReports;
                            window.REPORTS = REPORTS;
                            if (typeof renderReports === 'function' && document.getElementById('reportList')) renderReports();
                        }
                    }
                    if (payload.eventType === 'INSERT') {
                        const parsedReason = payload.new?.name ? payload.new.name.replace('Report: ', '') : 'A member was reported';
                        NOTIFS.unshift({
                            icon: 'fa-flag',
                            txt: `New Profile Report: ${parsedReason}`,
                            sub: 'Review this report in Reported profiles',
                            time: 'Just now',
                            unread: true,
                            type: 'report'
                        });
                        if (typeof renderNotifs === 'function') renderNotifs();
                        if (typeof showToast === 'function') showToast(`New member report received: ${parsedReason}`);
                    }
                },
                onMaintenanceChange: async (payload) => {
                    if (typeof supabaseGetMaintenanceMode === 'function') {
                        const isM = await supabaseGetMaintenanceMode();
                        const maintToggle = document.getElementById('toggleMaintenance');
                        if (maintToggle) maintToggle.classList.toggle('on', !!isM);
                    }
                }
            });
        }

        // Live Realtime listener for app_settings changes (FAQs, Guide Steps, Castes)
        if (typeof supabaseSubscribeAppSettings === 'function') {
            supabaseSubscribeAppSettings((key, value) => {
                if (key === 'faqs' && Array.isArray(value)) {
                    FAQS = value;
                    window.FAQS = FAQS;
                    if (typeof renderHelp === 'function' && document.getElementById('helpContent')) renderHelp();
                } else if (key === 'guide_steps' && Array.isArray(value)) {
                    GUIDE_STEPS = value.map(s => typeof s === 'string' ? { title: s, desc: '' } : s);
                    window.GUIDE_STEPS = GUIDE_STEPS;
                    if (typeof renderHelp === 'function' && document.getElementById('helpContent')) renderHelp();
                } else if (key === 'castes' && Array.isArray(value)) {
                    CASTES_DATA = value;
                    window.CASTES_DATA = CASTES_DATA;
                    if (typeof renderCastes === 'function' && document.getElementById('casteAdminList')) renderCastes();
                } else if (key === 'contact_details' && value) {
                    window.REMOTE_CONTACT = value;
                    try { localStorage.setItem(LS_CONTACT_KEY, JSON.stringify(value)); } catch(e) {}
                    if (typeof renderHelp === 'function' && document.getElementById('helpContent')) renderHelp();
                }
            });
        }
    } catch (e) {
        console.warn('[Admin] Realtime subscription note:', e);
    }
}

loadAdminData();

// Trigger background sync and realtime on load
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        syncAdminDataFromSupabase();
        setupAdminRealtime();
    });
}

/* ============================================================ STATE ============================================================ */
var state = {
    history: ['scr-splash'],
    userTab: 'all',
    payTab: 'all',
    reportTab: 'open',
    interestTab: 'pending',
    helpTab: 'faq',
    activeUserId: null,
    activeReportId: null,
    activePayId: null,
    activeInterestId: null,
    deleteTarget: null,
    casteFilterGroup: 'all',
};
window.state = state;
window.USERS = USERS;
window.PAYMENTS = PAYMENTS;
window.REPORTS = REPORTS;
window.INTERESTS = INTERESTS;
window.NOTIFS = NOTIFS;
window.FAQS = FAQS;
window.GUIDE_STEPS = GUIDE_STEPS;
window.CASTES_DATA = CASTES_DATA;

// Global Window Exports
if (typeof loadAdminData !== 'undefined') window.loadAdminData = loadAdminData;
if (typeof saveAdminData !== 'undefined') window.saveAdminData = saveAdminData;
if (typeof initializeMockDataIfNeeded !== 'undefined') window.initializeMockDataIfNeeded = initializeMockDataIfNeeded;
