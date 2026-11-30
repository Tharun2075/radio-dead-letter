const VALID_LANGS = new Set(['en', 'hi', 'te']);
const STORAGE_KEY = 'rdl.lang';

export const STRINGS = {
  en: {
    station: 'RADIO DEAD LETTER · 404 kHz · OFF AIR',
    h1: 'Dead air on {khz} kHz: the page at this address was not found.',
    h1_return: 'Dead air here again: the page was still not found, night {n} of the silence.',
    h1_signed: 'The station has signed off at this address: the page was not found, but the dial lamp is still on for you.',
    word_fallback: 'nowhere',
    explain: 'Page not found (error 404): {path} does not exist on this site. It may have moved, or the link has a typo. The pages closest to what you typed are listed just below.',
    guesses_title: 'Stations still on air near you',
    home: 'Home',
    back: 'Back',
    back_nohistory: 'Back (to home)',
    search: 'Search',
    search_label: 'Search this site',
    search_button: 'Search',
    sound_off: 'Sound: off',
    sound_on: 'Sound: on',
    lang_label: 'Language',
    dial_label: 'Tuning dial',
    seek_prev: 'Seek ◀',
    seek_next: 'Seek ▶',
    tune_in: 'Tune in',
    forward: 'Forwarding note: {title} is on air {n} notch(es) to the {dir}.',
    dir_left: 'left',
    dir_right: 'right',
    weak: 'No station close to {khz} kHz. The main stations are marked on the dial.',
    offline: 'The network is down too. This receiver runs on its battery: stations saved on this device are below.',
    worn_label: '{khz} kHz · {path} · last heard 04:04',
    fragment_label: 'FRAGMENT {n} of 12',
    signed: '— Nila',
    rec: 'REC',
    visits_2: 'You again. Second time lost on this band tonight.',
    visits_ghost: 'you were lost here before',
    visits_list: 'Earlier lost frequencies: {list}',
    story_first: 'You caught the last broadcast part-way through. Each new wrong address tunes in the next part.',
    story_next: 'The last broadcast continues: part {part} of 12. Last time Nila said: “{prev}”',
    story_end: 'You have heard the whole last broadcast. Nila signed off at 4:04; the dial lamp stays on for you.',
    operator_word: 'Nila, on air: “Someone is asking for ‘{word}’. I have no letter for ‘{word}’ tonight, but the stations below are still on air.”',
    operator_none: 'Nila, on air: “Someone is calling, but I cannot read the address. The stations below are still on air.”',
    signed_off: 'SIGNED OFF · 4:04',
    secret_kept: 'Below 400.0 kHz: you heard the station sign off.',
    hint: 'Below 400.0, where the numbers run out, something still breathes.',
    guesses_none: 'No close match on this dial. These are the main pages of the station, not guesses:',
    secret_title: 'Past the end of the band',
    vt_closest: '{khz} kHz, {title}, closest match',
    vt_match: '{khz} kHz, {title}, match {n}',
    vt_static_path: '{khz} kHz, static, the missing page {path}',
    vt_static: '{khz} kHz, static',
    station_locked: 'On air: {title}',
    station_none: 'Static',
    guestbook_title: 'Messages left on this frequency',
    note_label: 'Leave a message · log it on this frequency (3 to 140 characters, no links, no phone numbers, no emails)',
    note_submit: 'Leave message · transmit',
    home_sub: ' · back to base frequency',
    back_sub: ' · rewind signal',
    search_sub: ' · scan the band',
    explain_weak: 'Page not found (error 404): {path} does not exist on this site. It may have moved, or the link has a typo. Nothing on this station is close to what you typed, so the main pages are listed below.',
    tune_cue: 'drag to tune ↔',
    tease: '◂ 39?.? kHz',
    dead_air: 'dead air',
    sr_tuned: 'Tuned to {khz} kHz: {what}.',
    sr_fragment: 'Recovered fragment: {line}',
    intercept_head: 'Intercepted at 404 kHz. Nila forwards what came in on this frequency:',
    intercept_listener: 'Left by a listener',
    intercept_station: "From the station's dead-letter box",
    letter_1: 'To the night desk: my father listened through every shift at the mill. He never wrote, so I am writing for him.',
    letter_2: 'Returned, address unknown: a request for the song Nila played the night the rain stopped. Nobody could say which one.',
    letter_3: 'I moved house and lost the mark on my dial. I still find you by ear, a little past 404.',
    note_saved: 'Message saved.',
    note_local: 'Saved on this device only.',
    note_refused: 'That message cannot be left here: {reason}',
    note_seed: '(left by the station)',
    footer_404: 'Station log: receiver left on for lost letters. The code is open.',
    footer: 'Transmitter log: built in 24 h for 404 Hackathon haX.baby by team Dead Letter Office (Dr. Tharun Reddy Kandukuri)',
    nav_label: 'Site',
    title_home: 'Radio Dead Letter, 404 kHz',
    title_schedule: 'Night schedule',
    title_archive: 'Broadcast archive',
    'title_last-night': 'The last night',
    title_operators: 'The operators',
    title_about: 'About this receiver',
    title_search: 'Search the band',
    lede_home: 'Radio Dead Letter was a night service for lost addresses. It broadcast on 404 kHz, medium wave, from eleven at night until four minutes past four.',
    lede_schedule: 'The station kept the same hours every night for six years. If you tuned in late, you could still tell the time by what was playing.',
    lede_archive: 'These are notes from the station log. Each night the engineer wrote down one thing that went out on air. Most of the log is lost. These pages survived.',
    'lede_last-night': 'The transmitter was failing. The engineer said it had one hour left. Nila said that was enough.',
    lede_operators: 'Radio Dead Letter never had more than two people in the building. A third person was never there at all, and wrote every week.',
    lede_about: 'This site is an entry for the 404 Hackathon on haX.baby, theme Haunted / The Last Transmission. The 404 page is a receiver. When you reach an address that does not exist, it tunes to the nearest real page and helps you find what you meant.',
    lede_search: 'Type a word and we will look through every page on the station.',
    rest_en: '',
    'h1.again.n': "Dead air again on {khz} kHz · night {n}: this page was not found.",
    'h1.again.signed': "Signed off on {khz} kHz · lamp still lit: this page was not found.",
    'foot.source': "Transmitter schematics (source on GitHub)",
    'foot.licence': "Licence papers (MIT licence)",
    'foot.room': "Transmitter room (about this site)",
    'search.scan': "Scan the band",
    'search.plain': " (search this site)",
    'tune.open': "Band ▾",
    'tune.plain': " (choose language)",
    'short_home': "Home",
    'short_schedule': "Sched.",
    'short_archive': "Archive",
    'short_last-night': "Last night",
    'short_operators': "Ops",
    'short_about': "About",
    'short_search': "Search",
    'nomatch.scan': "Scan the band for “{words}”",
    'nomatch.why_scan': "(search, already filled in)",
    'nomatch.why_newest': "(newest on air)",
    'nomatch.why_page': "(main page)",
    'nomatch.why_home': "(back to the start)",
    'why.exact': "same page, new address",
    'why.old-route': "old address",
    'why.spelling': "close spelling",
    'why.moved': "moved here from {from}",
    'why.words': "same word: {word}",
    'why.far': "distant guess",
    frag_missing: '[static: get lost somewhere else to recover this]',
    frag_count: '{n} of 12 recovered on this device',
    secret_count: '13 of 12',
    lastnight_hint: 'Nila always turned all the way down before she went home.',
    body_en_note: 'Page text in English; navigation translated.'
  },
  hi: {
    station: 'RADIO DEAD LETTER · 404 kHz · प्रसारण बंद',
    h1: '{khz} kHz पर सन्नाटा: इस पते वाला पेज नहीं मिला।',
    h1_return: 'यहाँ फिर सन्नाटा है: पेज अब भी नहीं मिला, ख़ामोशी की {n}वीं रात।',
    h1_signed: 'इस पते पर स्टेशन साइन ऑफ़ कर चुका है: पेज नहीं मिला, पर डायल का लैंप आपके लिए अब भी जल रहा है।',
    word_fallback: 'कहीं नहीं',
    explain: 'पेज नहीं मिला (एरर 404): {path} इस साइट पर मौजूद नहीं है। शायद यह कहीं और चला गया है, या लिंक में कोई टाइपो है। आपने जो लिखा, उसके सबसे क़रीब के पेज ठीक नीचे दिए गए हैं।',
    guesses_title: 'आपके पास के स्टेशन जो अभी चल रहे हैं',
    home: 'होम',
    back: 'वापस',
    back_nohistory: 'वापस (होम पर)',
    search: 'खोजें',
    search_label: 'इस साइट पर खोजें',
    search_button: 'खोजें',
    sound_off: 'आवाज़: बंद',
    sound_on: 'आवाज़: चालू',
    lang_label: 'भाषा',
    dial_label: 'ट्यूनिंग डायल',
    seek_prev: 'पिछला स्टेशन ◀',
    seek_next: 'अगला स्टेशन ▶',
    tune_in: 'ट्यून करें',
    forward: 'फ़ॉरवर्डिंग नोट: {title} अभी {dir} ओर {n} निशान पर चल रहा है।',
    dir_left: 'बाईं',
    dir_right: 'दाईं',
    weak: '{khz} kHz के पास कोई स्टेशन नहीं है। मुख्य स्टेशन डायल पर चिह्नित हैं।',
    offline: 'नेटवर्क भी बंद है। यह रिसीवर अपनी बैटरी पर चल रहा है: इस डिवाइस पर सेव किए गए स्टेशन नीचे हैं।',
    worn_label: '{khz} kHz · {path} · आख़िरी बार 04:04 पर सुना गया',
    fragment_label: 'अंश {n} / 12',
    signed: '— नीला',
    rec: 'REC',
    visits_2: 'फिर से आप। आज रात इस बैंड पर दूसरी बार रास्ता भटके हैं।',
    visits_ghost: 'आप पहले भी यहाँ भटक चुके हैं',
    visits_list: 'पहले की भटकी हुई फ़्रीक्वेंसी: {list}',
    story_first: 'आपने आख़िरी प्रसारण बीच से पकड़ा है। हर नया ग़लत पता अगला हिस्सा सुनाएगा।',
    story_next: 'आख़िरी प्रसारण जारी है: हिस्सा {part} / 12. पिछली बार नीला ने कहा था: “{prev}”',
    story_end: 'आपने पूरा आख़िरी प्रसारण सुन लिया। नीला ने 4:04 पर साइन ऑफ़ किया; डायल का दीया आपके लिए जलता रहेगा।',
    operator_word: 'नीला, ऑन एयर: “कोई ‘{word}’ ढूँढ रहा है। आज रात ‘{word}’ के लिए मेरे पास कोई चिट्ठी नहीं है, पर नीचे के स्टेशन अभी भी ऑन एयर हैं।”',
    operator_none: 'नीला, ऑन एयर: “कोई पुकार रहा है, पर पता पढ़ा नहीं जा रहा। नीचे के स्टेशन अभी भी ऑन एयर हैं।”',
    signed_off: 'साइन ऑफ़ · 4:04',
    secret_kept: '400.0 kHz से नीचे: आपने स्टेशन को साइन ऑफ़ करते सुना है।',
    hint: '400.0 से नीचे, जहाँ गिनती ख़त्म होती है, कुछ अब भी साँस ले रहा है।',
    guesses_none: 'इस डायल पर कोई करीबी मेल नहीं। ये स्टेशन के मुख्य पन्ने हैं, अनुमान नहीं:',
    secret_title: 'बैंड के छोर से परे',
    vt_closest: '{khz} kHz, {title}, सबसे क़रीबी मेल',
    vt_match: '{khz} kHz, {title}, मेल {n}',
    vt_static_path: '{khz} kHz, स्टैटिक, खोया हुआ पेज {path}',
    vt_static: '{khz} kHz, स्टैटिक',
    station_locked: 'ऑन एयर: {title}',
    station_none: 'स्टैटिक',
    guestbook_title: 'इस फ़्रीक्वेंसी पर छोड़े गए संदेश',
    note_label: 'एक संदेश छोड़ें · इस फ़्रीक्वेंसी पर दर्ज करें (3 से 140 अक्षर, कोई लिंक, फ़ोन नंबर या ईमेल नहीं)',
    note_submit: 'संदेश छोड़ें · प्रसारित करें',
    home_sub: ' · बेस फ़्रीक्वेंसी पर लौटें',
    back_sub: ' · सिग्नल रिवाइंड करें',
    search_sub: ' · बैंड स्कैन करें',
    explain_weak: 'पेज नहीं मिला (एरर 404): {path} इस साइट पर मौजूद नहीं है। शायद यह कहीं और चला गया है, या लिंक में कोई टाइपो है। आपने जो लिखा, उसके क़रीब इस स्टेशन पर कुछ नहीं है, इसलिए मुख्य पेज नीचे दिए गए हैं।',
    tune_cue: 'ट्यून करने के लिए खींचें ↔',
    tease: '◂ 39?.? kHz',
    dead_air: 'ख़ामोश हवा',
    sr_tuned: '{khz} kHz पर ट्यून: {what}।',
    sr_fragment: 'मिला हुआ टुकड़ा: {line}',
    intercept_head: '404 kHz पर पकड़ा गया। नीला इस फ़्रीक्वेंसी पर आया पत्र आगे भेजती है:',
    intercept_listener: 'एक श्रोता ने छोड़ा',
    intercept_station: 'स्टेशन के डेड-लेटर बॉक्स से',
    letter_1: 'रात की डेस्क के नाम: मेरे पिता मिल की हर शिफ़्ट में आपको सुनते थे। उन्होंने कभी नहीं लिखा, इसलिए मैं उनकी ओर से लिख रहा हूँ।',
    letter_2: 'लौटाया गया, पता अज्ञात: उस गीत की फ़रमाइश जो नीला ने उस रात बजाया था जब बारिश रुकी थी। कोई नहीं बता सका कि कौन-सा।',
    letter_3: 'मैंने घर बदला और डायल पर लगा निशान खो गया। फिर भी मैं आपको कान से ढूँढ लेता हूँ, 404 से ज़रा आगे।',
    note_saved: 'संदेश सेव हो गया।',
    note_local: 'केवल इस डिवाइस पर सेव किया गया।',
    note_refused: 'यह संदेश यहाँ नहीं छोड़ा जा सकता: {reason}',
    note_seed: '(स्टेशन की ओर से)',
    footer_404: 'स्टेशन लॉग: खोई चिट्ठियों के लिए रिसीवर चालू छोड़ा है। कोड खुला है।',
    footer: 'ट्रांसमीटर लॉग: 404 Hackathon haX.baby के लिए टीम Dead Letter Office (Dr. Tharun Reddy Kandukuri) ने 24 घंटे में बनाया',
    nav_label: 'साइट',
    title_home: 'रेडियो डेड लेटर, 404 kHz',
    title_schedule: 'रात का कार्यक्रम',
    title_archive: 'प्रसारण संग्रह',
    'title_last-night': 'आख़िरी रात',
    title_operators: 'ऑपरेटर',
    title_about: 'इस रिसीवर के बारे में',
    title_search: 'बैंड में खोजें',
    lede_home: 'रेडियो डेड लेटर खोए हुए पतों के लिए रात की एक सेवा थी। यह 404 kHz मीडियम वेव पर रात ग्यारह बजे से सुबह चार बजकर चार मिनट तक प्रसारण करता था।',
    lede_schedule: 'यह स्टेशन छह साल तक हर रात एक ही समय पर चला। अगर आप देर से ट्यून करते, तब भी जो बज रहा होता उससे समय का पता चल जाता।',
    lede_archive: 'ये स्टेशन की लॉग-बुक के नोट हैं। हर रात जो एक बात प्रसारण में गई, उसे इंजीनियर लॉग में लिख लेते थे। ज़्यादातर लॉग खो गया है। बस ये पन्ने बचे हैं।',
    'lede_last-night': 'ट्रांसमीटर जवाब दे रहा था। इंजीनियर ने कहा कि उसमें बस एक घंटा बचा है। नीला ने कहा, इतना काफ़ी है।',
    lede_operators: 'रेडियो डेड लेटर की इमारत में कभी दो से ज़्यादा लोग नहीं रहे। एक तीसरा व्यक्ति वहाँ कभी आया ही नहीं, फिर भी हर हफ़्ते चिट्ठी लिखता था।',
    lede_about: 'यह साइट haX.baby के 404 हैकाथॉन की एक प्रविष्टि है, थीम Haunted / The Last Transmission। इसका 404 पेज एक रिसीवर है। जब आप किसी ऐसे पते पर पहुँचते हैं जो मौजूद नहीं है, तो यह सबसे पास के असली पेज पर ट्यून होता है और वह ढूँढने में मदद करता है जो आप खोज रहे थे।',
    lede_search: 'कोई शब्द लिखिए, हम स्टेशन के हर पेज में उसे ढूँढेंगे।',
    rest_en: 'इस पेज का बाकी हिस्सा अंग्रेज़ी में है।',
    'h1.again.n': "{khz} kHz पर फिर सन्नाटा · रात {n}: यह पेज नहीं मिला।",
    'h1.again.signed': "{khz} kHz पर स्टेशन साइन ऑफ़ · लैंप अब भी जला: यह पेज नहीं मिला।",
    'foot.source': "ट्रांसमीटर का नक्शा (GitHub पर सोर्स कोड)",
    'foot.licence': "लाइसेंस के काग़ज़ (MIT लाइसेंस)",
    'foot.room': "ट्रांसमीटर कक्ष (इस साइट के बारे में)",
    'search.scan': "बैंड स्कैन करें",
    'search.plain': " (इस साइट पर खोजें)",
    'tune.open': "बैंड ▾",
    'tune.plain': " (भाषा चुनें)",
    'short_home': "होम",
    'short_schedule': "कार्यक्रम",
    'short_archive': "संग्रह",
    'short_last-night': "आख़िरी रात",
    'short_operators': "ऑपरेटर",
    'short_about': "परिचय",
    'short_search': "खोज",
    'nomatch.scan': "बैंड में “{words}” खोजें",
    'nomatch.why_scan': "(खोज, पहले से भरी हुई)",
    'nomatch.why_newest': "(सबसे नया प्रसारण)",
    'nomatch.why_page': "(मुख्य पेज)",
    'nomatch.why_home': "(शुरुआत पर वापस)",
    'why.exact': "वही पन्ना, नया पता",
    'why.old-route': "पुराना पता",
    'why.spelling': "मिलती-जुलती वर्तनी",
    'why.moved': "{from} से यहाँ आ गया",
    'why.words': "वही शब्द: {word}",
    'why.far': "दूर का अनुमान",
    frag_missing: '[स्टैटिक: इसे पाने के लिए कहीं और रास्ता भटकिए]',
    frag_count: 'इस डिवाइस पर 12 में से {n} मिले',
    secret_count: '12 में से 13',
    lastnight_hint: 'नीला घर जाने से पहले हमेशा डायल को बिल्कुल नीचे घुमा देती थी।',
    body_en_note: 'पेज की सामग्री अंग्रेज़ी में है; नेविगेशन का अनुवाद किया गया है।'
  },
  te: {
    station: 'RADIO DEAD LETTER · 404 kHz · ప్రసారం ఆగింది',
    h1: '{khz} kHz పై నిశ్శబ్దం: ఈ చిరునామాలోని పేజీ దొరకలేదు.',
    h1_return: 'ఇక్కడ మళ్ళీ నిశ్శబ్దం: పేజీ ఇంకా దొరకలేదు, నిశ్శబ్దంలో {n}వ రాత్రి.',
    h1_signed: 'ఈ చిరునామాలో స్టేషన్ సైన్ ఆఫ్ అయింది: పేజీ దొరకలేదు, కానీ డయల్ దీపం మీ కోసం ఇంకా వెలుగుతోంది.',
    word_fallback: 'ఎక్కడా లేని చోటు',
    explain: 'పేజీ దొరకలేదు (ఎర్రర్ 404): {path} అనే పేజీ ఈ సైట్‌లో లేదు. అది వేరే చోటికి మారి ఉండవచ్చు, లేదా లింక్‌లో టైపో ఉండవచ్చు. మీరు టైప్ చేసిన దానికి దగ్గరగా ఉన్న పేజీలు కింద జాబితాలో ఉన్నాయి.',
    guesses_title: 'మీకు దగ్గరలో ఇంకా ప్రసారంలో ఉన్న స్టేషన్లు',
    home: 'హోమ్',
    back: 'వెనక్కి',
    back_nohistory: 'వెనక్కి (హోమ్‌కు)',
    search: 'వెతకండి',
    search_label: 'ఈ సైట్‌లో వెతకండి',
    search_button: 'వెతకండి',
    sound_off: 'ధ్వని: ఆఫ్',
    sound_on: 'ధ్వని: ఆన్',
    lang_label: 'భాష',
    dial_label: 'ట్యూనింగ్ డయల్',
    seek_prev: 'మునుపటి స్టేషన్ ◀',
    seek_next: 'తర్వాతి స్టేషన్ ▶',
    tune_in: 'ట్యూన్ చేయండి',
    forward: 'ఫార్వర్డింగ్ నోట్: {title} {dir} వైపు {n} గీత(ల) దూరంలో ప్రసారంలో ఉంది.',
    dir_left: 'ఎడమ',
    dir_right: 'కుడి',
    weak: '{khz} kHz దగ్గర ఏ స్టేషన్ లేదు. ప్రధాన స్టేషన్లు డయల్‌పై గుర్తించబడి ఉన్నాయి.',
    offline: 'నెట్‌వర్క్ కూడా పని చేయడం లేదు. ఈ రిసీవర్ తన బ్యాటరీపై నడుస్తోంది: ఈ పరికరంలో సేవ్ అయిన స్టేషన్లు కింద ఉన్నాయి.',
    worn_label: '{khz} kHz · {path} · చివరిసారి 04:04 కు వినిపించింది',
    fragment_label: 'భాగం {n} / 12',
    signed: '— నీలా',
    rec: 'REC',
    visits_2: 'మళ్ళీ మీరే. ఈ రాత్రి ఈ బ్యాండ్‌లో దారి తప్పడం ఇది రెండోసారి.',
    visits_ghost: 'మీరు ఇంతకు ముందూ ఇక్కడే దారి తప్పారు',
    visits_list: 'ఇంతకు ముందు దారి తప్పిన ఫ్రీక్వెన్సీలు: {list}',
    story_first: 'చివరి ప్రసారాన్ని మీరు మధ్యలో పట్టుకున్నారు. ప్రతి కొత్త తప్పు చిరునామా తర్వాతి భాగాన్ని వినిపిస్తుంది.',
    story_next: 'చివరి ప్రసారం కొనసాగుతోంది: భాగం {part} / 12. క్రితంసారి నీలా అన్నది: “{prev}”',
    story_end: 'చివరి ప్రసారం మొత్తం మీరు విన్నారు. నీలా 4:04కి సైన్ ఆఫ్ చేసింది; డయల్ దీపం మీ కోసం వెలుగుతూనే ఉంటుంది.',
    operator_word: 'నీలా, ఆన్ ఎయిర్: “ఎవరో ‘{word}’ కోసం అడుగుతున్నారు. ఈ రాత్రి ‘{word}’ కోసం నా దగ్గర ఉత్తరం లేదు, కానీ కింది స్టేషన్లు ఇంకా ప్రసారంలో ఉన్నాయి.”',
    operator_none: 'నీలా, ఆన్ ఎయిర్: “ఎవరో పిలుస్తున్నారు, కానీ చిరునామా చదవలేకపోతున్నాను. కింది స్టేషన్లు ఇంకా ప్రసారంలో ఉన్నాయి.”',
    signed_off: 'సైన్ ఆఫ్ · 4:04',
    secret_kept: '400.0 kHz కింద: స్టేషన్ సైన్ ఆఫ్ అవడం మీరు విన్నారు.',
    hint: '400.0 కంటే కింద, అంకెలు ముగిసే చోట, ఇంకా ఏదో ఊపిరి పీల్చుకుంటోంది.',
    guesses_none: 'ఈ డయల్‌పై దగ్గరి సరిపోలిక లేదు. ఇవి స్టేషన్ ముఖ్య పేజీలు, ఊహలు కావు:',
    secret_title: 'బ్యాండ్ చివరి అంచు దాటి',
    vt_closest: '{khz} kHz, {title}, అత్యంత దగ్గరి సరిపోలిక',
    vt_match: '{khz} kHz, {title}, సరిపోలిక {n}',
    vt_static_path: '{khz} kHz, స్టాటిక్, కనిపించని పేజీ {path}',
    vt_static: '{khz} kHz, స్టాటిక్',
    station_locked: 'ప్రసారంలో: {title}',
    station_none: 'స్టాటిక్',
    guestbook_title: 'ఈ ఫ్రీక్వెన్సీపై వదిలిన సందేశాలు',
    note_label: 'ఒక సందేశం వదలండి · ఈ ఫ్రీక్వెన్సీలో నమోదు చేయండి (3 నుండి 140 అక్షరాలు, లింకులు, ఫోన్ నంబర్లు, ఈమెయిల్స్ వద్దు)',
    note_submit: 'సందేశం వదలండి · ప్రసారం చేయండి',
    home_sub: ' · బేస్ ఫ్రీక్వెన్సీకి తిరిగి',
    back_sub: ' · సిగ్నల్ వెనక్కి తిప్పండి',
    search_sub: ' · బ్యాండ్ స్కాన్ చేయండి',
    explain_weak: 'పేజీ దొరకలేదు (ఎర్రర్ 404): {path} అనే పేజీ ఈ సైట్‌లో లేదు. అది వేరే చోటికి మారి ఉండవచ్చు, లేదా లింక్‌లో టైపో ఉండవచ్చు. మీరు టైప్ చేసిన దానికి దగ్గరగా ఈ స్టేషన్‌లో ఏదీ లేదు, అందుకే ముఖ్య పేజీలు కింద ఉన్నాయి.',
    tune_cue: 'ట్యూన్ చేయడానికి లాగండి ↔',
    tease: '◂ 39?.? kHz',
    dead_air: 'నిశ్శబ్ద గాలి',
    sr_tuned: '{khz} kHz కి ట్యూన్ అయింది: {what}.',
    sr_fragment: 'దొరికిన ముక్క: {line}',
    intercept_head: '404 kHz వద్ద అడ్డగించబడింది. ఈ ఫ్రీక్వెన్సీకి వచ్చిన ఉత్తరాన్ని నీలా ముందుకు పంపుతోంది:',
    intercept_listener: 'ఒక శ్రోత వదిలింది',
    intercept_station: 'స్టేషన్ డెడ్-లెటర్ పెట్టె నుండి',
    letter_1: 'రాత్రి డెస్క్‌కి: మా నాన్న మిల్లులో ప్రతి షిఫ్ట్‌లోనూ మిమ్మల్ని వినేవారు. ఆయన ఎప్పుడూ రాయలేదు, అందుకే ఆయన తరఫున నేను రాస్తున్నాను.',
    letter_2: 'తిరిగి వచ్చింది, చిరునామా తెలియదు: వాన ఆగిన రాత్రి నీలా వేసిన పాట కోసం ఒక కోరిక. అది ఏ పాటో ఎవరూ చెప్పలేకపోయారు.',
    letter_3: 'ఇల్లు మారాను, డయల్‌పై గుర్తు పోయింది. అయినా చెవితోనే మిమ్మల్ని వెతుక్కుంటాను, 404 కి కొంచెం ముందు.',
    note_saved: 'సందేశం సేవ్ అయింది.',
    note_local: 'ఈ పరికరంలో మాత్రమే సేవ్ అయింది.',
    note_refused: 'ఆ సందేశాన్ని ఇక్కడ వదలలేము: {reason}',
    note_seed: '(స్టేషన్ వదిలినది)',
    footer_404: 'స్టేషన్ లాగ్: పోయిన ఉత్తరాల కోసం రిసీవర్ ఆన్‌లో ఉంచాం. కోడ్ అందరికీ తెరిచి ఉంది.',
    footer: 'ట్రాన్స్‌మిటర్ లాగ్: 404 Hackathon haX.baby కోసం టీమ్ Dead Letter Office (Dr. Tharun Reddy Kandukuri) 24 గంటల్లో నిర్మించింది',
    nav_label: 'సైట్',
    title_home: 'రేడియో డెడ్ లెటర్, 404 kHz',
    title_schedule: 'రాత్రి ప్రసార పట్టిక',
    title_archive: 'ప్రసారాల ఆర్కైవ్',
    'title_last-night': 'చివరి రాత్రి',
    title_operators: 'ఆపరేటర్లు',
    title_about: 'ఈ రిసీవర్ గురించి',
    title_search: 'బ్యాండ్‌లో వెతకండి',
    lede_home: 'రేడియో డెడ్ లెటర్ తప్పిపోయిన చిరునామాల కోసం నడిచిన ఒక రాత్రి సేవ. ఇది 404 kHz మీడియం వేవ్‌లో రాత్రి పదకొండు గంటల నుంచి తెల్లవారుజామున నాలుగు గంటల నాలుగు నిమిషాల వరకు ప్రసారం చేసేది.',
    lede_schedule: 'ఈ స్టేషన్ ఆరు సంవత్సరాల పాటు ప్రతి రాత్రి ఒకే వేళల్లో నడిచింది. మీరు ఆలస్యంగా ట్యూన్ చేసినా, అప్పుడు ఏం వస్తోందో విని సమయం చెప్పగలిగేవారు.',
    lede_archive: 'ఇవి స్టేషన్ లాగ్‌లోని నోట్స్. ప్రతి రాత్రి ప్రసారమైన ఒక విషయాన్ని ఇంజనీర్ రాసిపెట్టేవారు. లాగ్‌లో చాలా భాగం పోయింది. ఈ పేజీలు మాత్రం మిగిలాయి.',
    'lede_last-night': 'ట్రాన్స్‌మిటర్ పాడైపోతోంది. దానికి ఇంకా ఒక్క గంటే మిగిలుందని ఇంజనీర్ చెప్పారు. అది చాలని నీలా అంది.',
    lede_operators: 'రేడియో డెడ్ లెటర్ భవనంలో ఎప్పుడూ ఇద్దరి కంటే ఎక్కువ మంది లేరు. మూడో వ్యక్తి ఎప్పుడూ అక్కడికి రాలేదు, అయినా ప్రతి వారం ఉత్తరం రాసేవారు.',
    lede_about: 'ఈ సైట్ haX.baby లోని 404 హ్యాకథాన్‌కు పంపిన ఎంట్రీ, థీమ్ Haunted / The Last Transmission. దీని 404 పేజీ ఒక రిసీవర్. లేని చిరునామాకు మీరు చేరుకున్నప్పుడు, ఇది దగ్గరలోని అసలు పేజీకి ట్యూన్ అయి, మీరు వెతుకుతున్నది కనుక్కోవడానికి సహాయం చేస్తుంది.',
    lede_search: 'ఒక పదం టైప్ చేయండి, స్టేషన్‌లోని ప్రతి పేజీలో మేము దాన్ని వెతుకుతాం.',
    rest_en: 'ఈ పేజీలో మిగతా భాగం ఇంగ్లీష్‌లో ఉంది.',
    'h1.again.n': "{khz} kHz పై మళ్ళీ నిశ్శబ్దం · రాత్రి {n}: ఈ పేజీ దొరకలేదు.",
    'h1.again.signed': "{khz} kHz పై స్టేషన్ సైన్ ఆఫ్ · దీపం వెలుగుతోంది: ఈ పేజీ దొరకలేదు.",
    'foot.source': "ట్రాన్స్‌మిటర్ నక్షా (GitHub లో సోర్స్ కోడ్)",
    'foot.licence': "లైసెన్స్ పత్రాలు (MIT లైసెన్స్)",
    'foot.room': "ట్రాన్స్‌మిటర్ గది (ఈ సైట్ గురించి)",
    'search.scan': "బ్యాండ్ స్కాన్ చేయండి",
    'search.plain': " (ఈ సైట్‌లో వెతకండి)",
    'tune.open': "బ్యాండ్ ▾",
    'tune.plain': " (భాష ఎంచుకోండి)",
    'short_home': "హోమ్",
    'short_schedule': "పట్టిక",
    'short_archive': "ఆర్కైవ్",
    'short_last-night': "చివరి రాత్రి",
    'short_operators': "ఆపరేటర్లు",
    'short_about': "గురించి",
    'short_search': "వెతుకు",
    'nomatch.scan': "బ్యాండ్‌లో “{words}” కోసం వెతకండి",
    'nomatch.why_scan': "(వెతుకులాట, ముందే నింపబడింది)",
    'nomatch.why_newest': "(తాజా ప్రసారం)",
    'nomatch.why_page': "(ముఖ్య పేజీ)",
    'nomatch.why_home': "(మొదటికి తిరిగి)",
    'why.exact': "అదే పేజీ, కొత్త చిరునామా",
    'why.old-route': "పాత చిరునామా",
    'why.spelling': "దగ్గరి అక్షరక్రమం",
    'why.moved': "{from} నుండి ఇక్కడికి మారింది",
    'why.words': "అదే పదం: {word}",
    'why.far': "దూరపు ఊహ",
    frag_missing: '[స్టాటిక్: దీనిని పొందడానికి మరెక్కడైనా దారి తప్పండి]',
    frag_count: 'ఈ పరికరంలో 12 లో {n} దొరికాయి',
    secret_count: '12 లో 13',
    lastnight_hint: 'నీలా ఇంటికి వెళ్లే ముందు ఎప్పుడూ డయల్‌ను పూర్తిగా కిందికి తిప్పేది.',
    body_en_note: 'పేజీ వివరాలు ఇంగ్లీష్‌లో ఉన్నాయి; నావిగేషన్ అనువదించబడింది.'
  }
};

export const FRAGMENTS = {
  en: [
    'This is Radio Dead Letter on four hundred and four kilohertz. It is past three, and the post is late.',
    "Tonight's first letter is for a house on Quarry Road. The house has gone. The cat went to the neighbours.",
    'To the bakery that moved: your sourdough starter is in the cold room at the old station. It is still alive.',
    'Shipping forecast for harbours no longer on the map: calm, calm, then nothing.',
    "A letter with no stamp, addressed only to 'whoever keeps the lights on'. That was us. Thank you.",
    'The lunar forecast: clear skies over the Sea of Tranquility, and nobody there to see them.',
    'If you wrote to the school on the hill, it is a library now. They kept the bell.',
    'The engineer says the transmitter has one more hour in it. I said that will do.',
    'Forwarding bulletin: everything you could not find was moved somewhere. Nothing was thrown away.',
    'To the listener who writes every week from a different address: we always found you.',
    'I am leaving the dial lamp on. If you are lost, turn slowly. Someone will still be on the air.',
    'This is Nila, night operator, signing off at four minutes past four. Go home safe.'
  ],
  hi: [
    'यह Radio Dead Letter है, चार सौ चार किलोहर्ट्ज़ पर। तीन बज चुके हैं, और डाक आज देर से आई है।',
    'आज रात की पहली चिट्ठी क्वारी रोड के एक घर के नाम है। वह घर अब नहीं रहा। बिल्ली पड़ोसियों के यहाँ चली गई।',
    'जो बेकरी दूसरी जगह चली गई, उसके नाम: आपका खमीर पुराने स्टेशन के ठंडे कमरे में रखा है। वह अभी भी ज़िंदा है।',
    'उन बंदरगाहों के लिए समुद्री मौसम का हाल जो अब नक़्शे पर नहीं हैं: शांत, शांत, और फिर कुछ नहीं।',
    "बिना टिकट की एक चिट्ठी, जिस पर सिर्फ़ लिखा था 'जो भी बत्तियाँ जलाए रखता है, उसके नाम'। वह हम थे। शुक्रिया।",
    'चाँद का मौसम: सी ऑफ़ ट्रैंक्विलिटी पर आसमान साफ़ है, और वहाँ देखने वाला कोई नहीं।',
    'अगर आपने पहाड़ी वाले स्कूल को चिट्ठी लिखी थी, तो अब वह एक लाइब्रेरी है। उन्होंने घंटी वहीं रहने दी है।',
    'इंजीनियर कहता है कि ट्रांसमीटर में बस एक घंटे की जान और है। मैंने कहा, इतना काफ़ी है।',
    'फ़ॉरवर्डिंग बुलेटिन: जो कुछ आपको नहीं मिला, वह बस कहीं और रख दिया गया है। कुछ भी फेंका नहीं गया।',
    'उस श्रोता के नाम जो हर हफ़्ते एक नए पते से लिखता है: हमने तुम्हें हमेशा ढूँढ लिया।',
    'मैं डायल का लैंप जलता छोड़ रही हूँ। अगर रास्ता भटक जाओ, तो धीरे-धीरे घुमाना। कोई न कोई अब भी ऑन एयर होगा।',
    'मैं नीला, नाइट ऑपरेटर, चार बजकर चार मिनट पर साइन ऑफ़ कर रही हूँ। सलामत घर जाना।'
  ],
  te: [
    'ఇది నాలుగు వందల నాలుగు కిలోహెర్ట్జ్‌పై Radio Dead Letter. మూడు దాటింది, ఈరోజు తపాలా ఆలస్యమైంది.',
    'ఈ రాత్రి మొదటి ఉత్తరం క్వారీ రోడ్‌లోని ఒక ఇంటికి. ఆ ఇల్లు ఇప్పుడు లేదు. పిల్లి పక్కింటికి వెళ్లిపోయింది.',
    'వేరే చోటికి మారిన బేకరీకి: మీ సోర్‌డో స్టార్టర్ పాత స్టేషన్ చల్లని గదిలో ఉంది. అది ఇంకా సజీవంగానే ఉంది.',
    'ఇప్పుడు పటంలో లేని ఓడరేవులకు సముద్ర వాతావరణ సమాచారం: ప్రశాంతం, ప్రశాంతం, ఆపై ఏమీ లేదు.',
    "స్టాంపు లేని ఓ ఉత్తరం, 'దీపాలు వెలిగించి ఉంచే వారెవరికైనా' అని మాత్రమే రాసి ఉంది. అది మేమే. ధన్యవాదాలు.",
    'చంద్రుని వాతావరణం: సీ ఆఫ్ ట్రాంక్విలిటీపై ఆకాశం నిర్మలంగా ఉంది, కానీ చూడటానికి అక్కడ ఎవరూ లేరు.',
    'మీరు కొండపై ఉన్న బడికి ఉత్తరం రాసి ఉంటే, అది ఇప్పుడు గ్రంథాలయంగా మారింది. వాళ్లు ఆ గంటను అలాగే ఉంచారు.',
    'ట్రాన్స్‌మిటర్‌లో ఇంకో గంట శక్తి మాత్రమే ఉందని ఇంజనీర్ అన్నాడు. అంతే చాలు అన్నాను.',
    'ఫార్వర్డింగ్ బులెటిన్: మీకు దొరకనివన్నీ వేరే ఎక్కడికో మార్చబడ్డాయి. ఏదీ పారేయలేదు.',
    'ప్రతి వారం వేరే చిరునామా నుండి రాసే శ్రోతకు: మేము నిన్ను ఎప్పుడూ కనిపెట్టాము.',
    'నేను డయల్ దీపాన్ని వెలిగించే ఉంచుతున్నాను. మీరు దారి తప్పితే, మెల్లగా తిప్పండి. ఎవరో ఒకరు ఇంకా ప్రసారంలోనే ఉంటారు.',
    'నేను నీలా, నైట్ ఆపరేటర్, నాలుగు గంటల నాలుగు నిమిషాలకు సైన్ ఆఫ్ చేస్తున్నాను. క్షేమంగా ఇంటికి వెళ్ళండి.'
  ]
};

export const SECRET_FRAGMENT = {
  en: 'The carrier stayed on after I signed off. If you found this, you tuned past the end of the band, like I used to. The station is not gone. It moved to wherever people are kind to lost things. — N.',
  hi: 'मेरे साइन ऑफ़ करने के बाद भी सिग्नल चलता रहा। अगर तुम्हें यह मिला है, तो तुमने बैंड के छोर से आगे ट्यून किया है, जैसे मैं किया करती थी। स्टेशन गया नहीं है। वह वहाँ चला गया है जहाँ लोग खोई हुई चीज़ों के साथ नरमी से पेश आते हैं। — नी.',
  te: 'నేను సైన్ ఆఫ్ చేసిన తర్వాత కూడా సిగ్నల్ అలాగే ఉండిపోయింది. ఇది మీకు దొరికిందంటే, ఒకప్పుడు నేను చేసినట్లే మీరు కూడా బ్యాండ్ చివరి అంచు దాటి ట్యూన్ చేశారు. స్టేషన్ ఎక్కడికీ పోలేదు. పోయిన వాటి పట్ల మనుషులు దయ చూపే చోటికి అది మారింది. — నీ.'
};

function detectInitialLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q && VALID_LANGS.has(q)) {
      window.localStorage.setItem(STORAGE_KEY, q);
      return q;
    }
  } catch {
    // Ignore URL or storage errors
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && VALID_LANGS.has(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const navLang = (typeof navigator !== 'undefined' && navigator.language)
      ? String(navigator.language).toLowerCase()
      : '';
    if (navLang.startsWith('hi')) return 'hi';
    if (navLang.startsWith('te')) return 'te';
  } catch {
    // Ignore navigator errors
  }

  return 'en';
}

let currentLang = detectInitialLang();

function syncLangButtons(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const buttons = root.querySelectorAll('#rdl-lang button[data-lang]');
  for (const btn of buttons) {
    const isCurrent = btn.getAttribute('data-lang') === currentLang;
    btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
  }
}

export function t(key, vars = {}) {
  const dict = STRINGS[currentLang] || STRINGS.en;
  let value;
  if (Object.prototype.hasOwnProperty.call(dict, key)) {
    value = dict[key];
  } else if (Object.prototype.hasOwnProperty.call(STRINGS.en, key)) {
    value = STRINGS.en[key];
  } else {
    return String(key);
  }

  if (!vars || typeof vars !== 'object') {
    return value;
  }

  return value.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => {
    if (Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined) {
      return String(vars[name]);
    }
    return match;
  });
}

export function getLang() {
  return currentLang;
}

export function applyI18n(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;

  if (root === document && document.documentElement) {
    document.documentElement.lang = currentLang;
  }

  const textNodes = root.querySelectorAll('[data-i18n]');
  for (const el of textNodes) {
    const key = el.getAttribute('data-i18n');
    if (key) {
      el.textContent = t(key);
    }
  }

  if (root.nodeType === 1 && root.hasAttribute('data-i18n')) {
    const key = root.getAttribute('data-i18n');
    if (key) {
      root.textContent = t(key);
    }
  }

  const attrNodes = root.querySelectorAll('[data-i18n-attr]');
  const processAttrs = (el) => {
    const raw = el.getAttribute('data-i18n-attr');
    if (!raw) return;
    const pairs = raw.split(';');
    for (const pair of pairs) {
      const trimmed = pair.trim();
      if (!trimmed) continue;
      const colonIndex = trimmed.indexOf(':');
      if (colonIndex <= 0) continue;
      const attr = trimmed.slice(0, colonIndex).trim();
      const key = trimmed.slice(colonIndex + 1).trim();
      if (attr && key) {
        el.setAttribute(attr, t(key));
      }
    }
  };

  for (const el of attrNodes) {
    processAttrs(el);
  }
  if (root.nodeType === 1 && root.hasAttribute('data-i18n-attr')) {
    processAttrs(root);
  }

  const titleEl = (root.nodeType === 1 && root.hasAttribute('data-i18n-title'))
    ? root
    : root.querySelector('[data-i18n-title]');
  if (titleEl && typeof document !== 'undefined') {
    const titleKey = titleEl.getAttribute('data-i18n-title');
    if (titleKey) {
      document.title = t(titleKey);
    }
  }

  syncLangButtons(root);
}

export function setLang(code) {
  if (!VALID_LANGS.has(code)) return;

  currentLang = code;

  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = code;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Ignore storage errors
  }

  if (typeof document !== 'undefined') {
    applyI18n(document);
    syncLangButtons(document);
    document.dispatchEvent(new CustomEvent('rdl:lang', { detail: { lang: code } }));
  }
}
