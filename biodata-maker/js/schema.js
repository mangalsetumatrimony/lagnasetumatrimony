/* Form step & field schema definitions
 * Each step: { id, title, icon, fields: [[key, label, icon, optional?], ...] }
 */
window.Bio = window.Bio || {};

window.Bio.STEPS = [
  {
    id: 'personal',
    title: 'Personal details|व्यक्तिगत जानकारी|વ્યક્તિગત માહિતી',
    icon: 'user',
    fields: [
      ['name', 'Full name|पूरा नाम|પૂરું નામ', 'user'],
      ['dob', 'Date of birth|जन्म तारीख|જન્મ તારીખ', 'cake-candles'],
      ['time', 'Birth time|जन्म समय|જન્મ સમય', 'clock', 1],
      ['height', 'Height|ऊंचाई|ઊંચાઈ', 'ruler-vertical'],
      ['weight', 'Weight (kg)|वजन (किलो)|વજન (કિલો)', 'weight-scale'],
      ['caste', 'Caste|जाति|જ્ઞાતિ', 'users'],
      ['native', 'Native place|मूल स्थान|વતન', 'house'],
    ],
  },
  {
    id: 'work',
    title: 'Work|काम|વ્યવસાય',
    icon: 'briefcase',
    fields: [
      ['job', 'Occupation|व्यवसाय|વ્યવસાય', 'briefcase'],
      ['income', 'Monthly income|मासिक आय|માસિક આવક', 'indian-rupee-sign', 1],
    ],
  },
  {
    id: 'education',
    title: 'Education|शिक्षा|અભ્યાસ',
    icon: 'graduation-cap',
    fields: [
      ['edu', 'Education|शिक्षा|અભ્યાસ', 'graduation-cap'],
    ],
  },
  {
    id: 'family',
    title: 'Family|परिवार|પરિવાર',
    icon: 'people-roof',
    fields: [],
  },
  {
    id: 'photos',
    title: 'Your 4 photos (required)|आपके 4 फोटो (ज़रूरी)|તમારા 4 ફોટા (ફરજિયાત)',
    icon: 'images',
    fields: [],
  },
  {
    id: 'contact',
    title: 'Contact|संपर्क|સંપર્ક',
    icon: 'address-book',
    fields: [
      ['person', 'Contact person|संपर्क व्यक्ति|સંપર્ક વ્યક્તિ', 'user'],
      ['mobile', 'Mobile number|मोबाइल नंबर|મોબાઇલ નંબર', 'phone'],
      ['address', 'Current address|वर्तमान पता|હાલનું સરનામું', 'map-location-dot'],
    ],
  },
];
