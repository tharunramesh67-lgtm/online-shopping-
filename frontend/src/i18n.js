import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      navbar: {
        home: "Home",
        shop: "Shop",
        profile: "Profile",
        login: "Sign In",
        logout: "Sign Out",
        vendor_portal: "Vendor Portal",
        vendor_panel: "Vendor Panel",
        admin_console: "Admin Console",
        customer_center: "Customer Center",
        categories: "Categories",
        search_placeholder: "Search products, brands, tech...",
        support: "Contact Support"
      },
      home: {
        ai_active: "Recommendations Active",
        hero_title: "Future E-Commerce Built for Everyone",
        hero_subtitle: "Explore a premium multi-vendor experience powered by a persistent Supabase simulation, responsive filters, and our premium storefront catalog!",
        browse_catalog: "Browse Shop Catalog",
        chat_aura: "Contact Support",
        categories_title: "Shop by Categories",
        categories_subtitle: "Instantly browse customized categories filtered dynamically in the frontend",
        top_recommendation: "OB Top Recommendation",
        view_details: "View Premium Details"
      },
      support: {
        title: "OmniBazaar Help & Support Center",
        subtitle: "Submit tickets, check status, or connect directly with our support specialists.",
        form_title: "Raise a Support Request",
        form_name: "Your Name",
        form_email: "Email Address",
        form_phone: "Phone Number",
        form_type: "Issue Classification",
        type_help: "General Help & Queries",
        type_complaint: "Merchant/Seller Complaint",
        type_cancel: "Order Cancellation Request",
        form_desc: "Detailed Description of Issue",
        form_desc_placeholder: "Explain your concern in detail...",
        submit_btn: "Submit Support Ticket",
        contact_channels: "Direct Instant Support Channels",
        whatsapp_desc: "Chat with our support bot for immediate resolution.",
        email_desc: "Send an email for complex ticket inquiries."
      }
    }
  },
  hi: {
    translation: {
      navbar: {
        home: "मुख्य पृष्ठ",
        shop: "दुकान (Shop)",
        profile: "प्रोफ़ाइल",
        login: "लॉग इन करें",
        logout: "साइन आउट",
        vendor_portal: "विक्रेता पोर्टल",
        vendor_panel: "विक्रेता पैनल",
        admin_console: "एडमिन कंसोल",
        customer_center: "ग्राहक केंद्र",
        categories: "श्रेणियाँ",
        search_placeholder: "उत्पाद, ब्रांड, तकनीक खोजें...",
        support: "सहायता केंद्र"
      },
      home: {
        ai_active: "सिफारिशें सक्रिय",
        hero_title: "भविष्य का ई-कॉमर्स सैंडबॉक्सर्स के लिए",
        hero_subtitle: "एक सैंडबॉक्स सिमुलेशन, उत्तरदायी फिल्टर, और हमारे प्रीमियम स्टोरफ़्रंट कैटलॉग द्वारा संचालित प्रीमियम मल्टी-विक्रेता अनुभव का अन्वेषण करें!",
        browse_catalog: "कैटलॉग ब्राउज़ करें",
        chat_aura: "सहायता केंद्र से चैट करें",
        categories_title: "श्रेणियों के अनुसार खरीदें",
        categories_subtitle: "फ़्रंटएंड में गतिशील रूप से फ़िल्टर की गई अनुकूलित श्रेणियों को तुरंत ब्राउज़ करें",
        top_recommendation: "ओबी शीर्ष सिफारिश",
        view_details: "विवरण देखें"
      },
      support: {
        title: "ओम्नीबाज़ार सहायता और समर्थन केंद्र",
        subtitle: "टिकट जमा करें, स्थिति की जांच करें, या सीधे हमारे सहायता विशेषज्ञों से जुड़ें।",
        form_title: "सहायता अनुरोध सबमिट करें",
        form_name: "आपका नाम",
        form_email: "ईमेल पता",
        form_phone: "फ़ोन नंबर",
        form_type: "समस्या का वर्गीकरण",
        type_help: "सामान्य सहायता और प्रश्न",
        type_complaint: "व्यापारी/विक्रेता शिकायत",
        type_cancel: "ऑर्डर रद्द करने का अनुरोध",
        form_desc: "समस्या का विस्तृत विवरण",
        form_desc_placeholder: "अपनी चिंता विस्तार से समझाएं...",
        submit_btn: "टिकट जमा करें",
        contact_channels: "सीधे त्वरित सहायता चैनल",
        whatsapp_desc: "त्वरित समाधान के लिए हमारे सहायता बॉट से चैट करें।",
        email_desc: "जटिल टिकट पूछताछ के लिए एक ईमेल भेजें।"
      }
    }
  },
  ta: {
    translation: {
      navbar: {
        home: "முகப்பு",
        shop: "கடை (Shop)",
        profile: "சுயவிவரம்",
        login: "உள்நுழைக",
        logout: "வெளியேறு",
        vendor_portal: "விற்பனையாளர் போர்டல்",
        vendor_panel: "விற்பனையாளர் குழு",
        admin_console: "நிர்வாகி கன்சோல்",
        customer_center: "வாடிக்கையாளர் மையம்",
        categories: "வகைகள்",
        search_placeholder: "தயாரிப்புகள், பிராண்டுகளைத் தேடுங்கள்...",
        support: "உதவி மையம்"
      },
      home: {
        ai_active: "பரிந்துரைகள் செயலில் உள்ளன",
        hero_title: "சான்ட்பாக்ஸர்களுக்காக உருவாக்கப்பட்ட எதிர்கால இ-காமர்ஸ்",
        hero_subtitle: "பிரீமியம் மல்டி-வெண்டர் அனுபவத்தை ஆராயுங்கள்!",
        browse_catalog: "பட்டியலை உலாவுக",
        chat_aura: "ஆதரவுடன் அரட்டையடிக்கவும்",
        categories_title: "வகைகளின்படி வாங்கவும்",
        categories_subtitle: "வகைகளை உடனடியாக உலாவவும்",
        top_recommendation: "OB சிறந்த பரிந்துரை",
        view_details: "விவரங்களைக் காண்க"
      },
      support: {
        title: "OmniBazaar உதவி & ஆதரவு மையம்",
        subtitle: "டிக்கெட்டுகளை சமர்ப்பிக்கவும் அல்லது ஆதரவு நிபுணர்களுடன் இணைக்கவும்.",
        form_title: "ஆதரவு கோரிக்கையை எழுப்புங்கள்",
        form_name: "உங்கள் பெயர்",
        form_email: "மின்னஞ்சல் முகவரி",
        form_phone: "தொலைபேசி எண்",
        form_type: "சிக்கல் வகைப்பாடு",
        type_help: "பொதுவான உதவி & வினவல்கள்",
        type_complaint: "விற்பனையாளர் புகார்",
        type_cancel: "ஆர்டர் ரத்து கோரிக்கை",
        form_desc: "சிக்கலின் விரிவான விளக்கம்",
        form_desc_placeholder: "உங்கள் கவலையை விரிவாக விளக்குங்கள்...",
        submit_btn: "டிக்கெட்டை சமர்ப்பிக்கவும்",
        contact_channels: "நேரடி உடனடி ஆதரவு சேனல்கள்",
        whatsapp_desc: "உடனடி தீர்வுக்கு எங்கள் ஆதரவு பாட் உடன் அரட்டையடிக்கவும்.",
        email_desc: "மின்னஞ்சல் அனுப்பவும்."
      }
    }
  },
  ml: {
    translation: {
      navbar: {
        home: "ഹോം",
        shop: "കട (Shop)",
        profile: "പ്രൊഫൈൽ",
        login: "ലോഗിൻ",
        logout: "ലോഗ് ഔട്ട്",
        vendor_portal: "വെണ്ടർ പോർട്ടൽ",
        vendor_panel: "വെണ്ടർ പാനൽ",
        admin_console: "അഡ്മിൻ കൺസോൾ",
        customer_center: "കസ്റ്റമർ സെന്റർ",
        categories: "കാറ്റഗറികൾ",
        search_placeholder: "ഉൽപ്പന്നങ്ങൾ തിരയുക...",
        support: "സപ്പോർട്ട് സെന്റർ"
      },
      home: {
        ai_active: "ശുപാർശകൾ സജീവമാണ്",
        hero_title: "സാൻഡ്‌ബോക്‌സറുകൾക്കായി നിർമ്മിച്ച ഭാവി ഇ-കൊമേഴ്‌സ്",
        hero_subtitle: "മൾട്ടി-വെണ്ടർ അനുഭവം പര്യവേക്ഷണം ചെയ്യുക!",
        browse_catalog: "കാറ്റലോഗ് ബ്രൗസ് ചെയ്യുക",
        chat_aura: "പിന്തുണയുമായി ചാറ്റ് ചെയ്യുക",
        categories_title: "കാറ്റഗറി അനുസരിച്ച് ഷോപ്പ് ചെയ്യുക",
        categories_subtitle: "കാറ്റഗറികൾ ഉടൻ ബ്രൗസ് ചെയ്യുക",
        top_recommendation: "OB മികച്ച ശുപാർശ",
        view_details: "വിശദാംശങ്ങൾ കാണുക"
      },
      support: {
        title: "OmniBazaar ഹെൽപ്പ് & സപ്പോർട്ട് സെന്റർ",
        subtitle: "ടിക്കറ്റുകൾ സമർപ്പിക്കുക അല്ലെങ്കിൽ പിന്തുണ വിദഗ്ദ്ധരുമായി ബന്ധപ്പെടുക.",
        form_title: "ഒരു സപ്പോർട്ട് അഭ്യർത്ഥന നൽകുക",
        form_name: "നിങ്ങളുടെ പേര്",
        form_email: "ഇമെയിൽ വിലാസം",
        form_phone: "ഫോൺ നമ്പർ",
        form_type: "പ്രസിദ്ധീകരണ തരംതിരിക്കൽ",
        type_help: "പൊതുവായ സഹായവും ചോദ്യങ്ങളും",
        type_complaint: "സെല്ലർ പരാതി",
        type_cancel: "ഓർഡർ റദ്ദാക്കൽ അഭ്യർത്ഥന",
        form_desc: "പ്രശ്നത്തിന്റെ വിശദമായ വിവരണം",
        form_desc_placeholder: "നിങ്ങളുടെ ആശങ്ക വിശദമായി വിശദീകരിക്കുക...",
        submit_btn: "ടിക്കറ്റ് സമർപ്പിക്കുക",
        contact_channels: "തത്സമയ സപ്പോർട്ട് ചാനലുകൾ",
        whatsapp_desc: "പെട്ടെന്നുള്ള പരിഹാരത്തിനായി ചാറ്റ് ചെയ്യുക.",
        email_desc: "ഇമെയിൽ അയക്കുക."
      }
    }
  },
  kn: {
    translation: {
      navbar: {
        home: "ಮುಖಪುಟ",
        shop: "ಅಂಗಡಿ (Shop)",
        profile: "ಪ್ರೊಫೈಲ್",
        login: "ಲಾಗಿನ್",
        logout: "ಸೈನ್ ಔಟ್",
        vendor_portal: "ಮಾರಾಟಗಾರರ ಪೋರ್ಟಲ್",
        vendor_panel: "ಮಾರಾಟಗಾರರ ಪ್ಯಾನೆಲ್",
        admin_console: "ಅಡ್ಮಿನ್ ಕನ್ಸೋಲ್",
        customer_center: "ಗ್ರಾಹಕ ಕೇಂದ್ರ",
        categories: "ವರ್ಗಗಳು",
        search_placeholder: "ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ...",
        support: "ಬೆಂಬಲ ಕೇಂದ್ರ"
      },
      home: {
        ai_active: "ಶಿಫಾರಸುಗಳು ಸಕ್ರಿಯವಾಗಿವೆ",
        hero_title: "ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್‌ರ್‌ಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾದ ಭವಿಷ್ಯದ ಇ-ಕಾಮರ್ಸ್",
        hero_subtitle: "ಮಲ್ಟಿ-ವೆಂಡർ ಅನುಭವವನ್ನು ಅನ್ವೇಷಿಸಿ!",
        browse_catalog: "ಕ್ಯಾಟಲಾಗ್ ಬ್ರೌಸ್ ಮಾಡಿ",
        chat_aura: "ಬೆಂಬಲದೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಿ",
        categories_title: "ವರ್ಗಗಳ ಮೂಲಕ ಶಾಪಿಂಗ್ ಮಾಡಿ",
        categories_subtitle: "ವರ್ಗಗಳನ್ನು ತಕ್ಷಣ ಬ್ರೌಸ್ ಮಾಡಿ",
        top_recommendation: "OB ಅತ್ಯುತ್ತಮ ಶಿಫಾರಸು",
        view_details: "ವಿವರಗಳನ್ನು ನೋಡಿ"
      },
      support: {
        title: "OmniBazaar ಸಹಾಯ ಮತ್ತು ಬೆಂಬಲ ಕೇಂದ್ರ",
        subtitle: "ಟಿಕೆಟ್‌ಗಳನ್ನು ಸಲ್ಲಿಸಿ ಅಥವಾ ನಮ್ಮ ಬೆಂಬಲ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
        form_title: "ಬೆಂಬಲ ವಿನಂತಿಯನ್ನು ಸಲ್ಲಿಸಿ",
        form_name: "ನಿಮ್ಮ ಹೆಸರು",
        form_email: "ಇಮೇಲ್ ವಿಳಾಸ",
        form_phone: "ಫೋನ್ ಸಂಖ್ಯೆ",
        form_type: "ಸಮಸ್ಯೆಯ ವರ್ಗೀಕರಣ",
        type_help: "ಸಾಮಾನ್ಯ ಸಹಾಯ ಮತ್ತು ಪ್ರಶ್ನೆಗಳು",
        type_complaint: "ಮಾರಾಟಗಾರರ ದೂರು",
        type_cancel: "ಆರ್ಡರ್ ರದ್ದತಿ ವินಂತಿ",
        form_desc: "ಸಮಸ್ಯೆಯ ವಿವರವಾದ ವಿವರಣೆ",
        form_desc_placeholder: "ನಿಮ್ಮ ಕಳಕಳಿಯನ್ನು ವಿವರವಾಗಿ ವಿವರಿಸಿ...",
        submit_btn: "ಟಿಕೆಟ್ ಸಲ್ಲಿಸಿ",
        contact_channels: "ನೇರ ತ್ವರಿत ಬೆಂಬಲ ಚಾನೆಲ್‌ಗಳು",
        whatsapp_desc: "ತ್ವರಿತ ಪರಿಹಾರಕ್ಕಾಗಿ ನಮ್ಮ ಬೆಂಬಲ ಬಾಟ್‌ನೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಿ.",
        email_desc: "ಇಮೇಲ್ ಕಳುಹಿಸಿ."
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
