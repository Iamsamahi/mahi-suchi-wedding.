// All interface copy lives here in both languages.
const T = {
  bn: {
    playMusic: "সুর চালু করুন", pauseMusic: "সুর থামান", invite: "সাদর নিমন্ত্রণ", open: "নিমন্ত্রণপত্র খুলুন", tap: "ভালোবাসা দিয়ে তৈরি এই নিমন্ত্রণটি খুলতে স্পর্শ করুন",
    bism: "বিসমিল্লাহির রাহমানির রাহিম", we: "আমাদের শুভ পরিণয়ের আনন্দঘন মুহূর্তে", fam: "দুই পরিবারের পক্ষ থেকে",
    familyTitle: "পরিবারের পরিচয়", countKicker: "শুভ দিনের অপেক্ষায়", left: "আর মাত্র", u: ["দিন", "ঘণ্টা", "মিনিট", "সেকেন্ড"],
    done: "শুভ দিনটি এসে গেছে!", countNote: "আপনাদের দোয়া ও ভালোবাসায় দিনটি পূর্ণতা পাক।", eventKicker: "দিনক্ষণ", when: "অনুষ্ঠানশুচি",
    tba: "সময় ও স্থান শীঘ্রই জানানো হবে", map: "ম্যাপে দেখুন", cal: "Google Calendar", downloadIcs: "ক্যালেন্ডার ফাইল",
    storyKicker: "আমাদের পথচলা", story: "আমাদের গল্প", galleryKicker: "স্মৃতির অ্যালবাম", moments: "কিছু প্রিয় মুহূর্ত",
    rsvpKicker: "আপনার উপস্থিতি জানাবেন", rsvp: "আপনি কি আসছেন?", rsvpIntro: "আপনার উত্তরটি আমাদের আয়োজন গুছিয়ে নিতে সাহায্য করবে।",
    name: "আপনার নাম", attendance: "আপনি কি অনুষ্ঠানে যোগ দেবেন?", yes: "হ্যাঁ, ইনশাআল্লাহ আসব", no: "দুঃখিত, আসতে পারব না",
    countLabel: "কয়জন আসবেন?", eventsAttending: "কোন কোন অনুষ্ঠানে থাকবেন?", note: "দুজনের জন্য কিছু লিখুন (ঐচ্ছিক)",
    saveRsvp: "উত্তর জমা দিন", whatsappFallback: "WhatsApp-এ পাঠান", copyMessage: "উত্তর কপি করুন", copied: "বার্তাটি কপি হয়েছে।", copyFailed: "কপি করা যায়নি। লেখাটি নির্বাচন করে কপি করুন।", privacy: "আপনার উত্তর ব্যক্তিগতভাবে সংরক্ষিত থাকবে; অন্য অতিথিরা তা দেখতে পারবেন না।",
    needName: "অনুগ্রহ করে আপনার নাম লিখুন।", invalidGuests: "অতিথির সংখ্যা ১ থেকে ১০-এর মধ্যে দিন।", chooseEvent: "অন্তত একটি অনুষ্ঠান নির্বাচন করুন।",
    sheetMissing: "RSVP সংরক্ষণ এখনো চালু করা হয়নি। WhatsApp-এ পাঠাতে পারেন।", popupBlocked: "নতুন উইন্ডো খোলা যায়নি। অনুগ্রহ করে WhatsApp বিকল্পটি ব্যবহার করুন।",
    sheetOpen: "জমা দেওয়ার ফর্মটি নতুন ট্যাবে খোলা হয়েছে। সেখানে নিশ্চিতকরণ দেখুন।",
    closingKicker: "আপনাদের অপেক্ষায়", bye: "দেখা হবে, ইনশাআল্লাহ!", calendarName: "মাহী ও শুচির বিবাহ",
    sample: "নমুনা তথ্য: নাম, তারিখ ও ঠিকানা যাচাই করুন", noEvents: "অনুষ্ঠানের তথ্য পাওয়া যায়নি।", guestPhoto: "স্মৃতির মুহূর্ত"
  },
  en: {
    playMusic: "Play music", pauseMusic: "Pause music", invite: "A heartfelt invitation", open: "Open your invitation", tap: "Tap to open this invitation, made with love",
    bism: "Bismillahir Rahmanir Rahim", we: "With joyful hearts, we invite you to celebrate", fam: "With love from both families",
    familyTitle: "Our families", countKicker: "Counting down to our day", left: "The celebration begins in", u: ["days", "hours", "minutes", "seconds"],
    done: "The happy day is here!", countNote: "Your prayers and presence will make our day complete.", eventKicker: "Save the dates", when: "Wedding celebrations",
    tba: "Time and venue to be announced", map: "View map", cal: "Google Calendar", downloadIcs: "Calendar file",
    storyKicker: "How it began", story: "Our story", galleryKicker: "A few keepsakes", moments: "Moments we cherish",
    rsvpKicker: "Kindly let us know", rsvp: "Will you join us?", rsvpIntro: "Your response will help us make the arrangements with care.",
    name: "Your name", attendance: "Will you be attending?", yes: "Yes, InshaAllah", no: "Sorry, I can't make it",
    countLabel: "Number of guests", eventsAttending: "Which events will you attend?", note: "A note for the couple (optional)",
    saveRsvp: "Submit RSVP", whatsappFallback: "Send via WhatsApp", copyMessage: "Copy response", copied: "Message copied.", copyFailed: "Could not copy. Select and copy the text below.", privacy: "Your response will be stored privately and will not be visible to other guests.",
    needName: "Please enter your name.", invalidGuests: "Please enter a guest count from 1 to 10.", chooseEvent: "Please select at least one event.",
    sheetMissing: "RSVP collection is not configured yet. You can use WhatsApp instead.", popupBlocked: "The confirmation window was blocked. Please use the WhatsApp option.",
    sheetOpen: "The RSVP form opened in a new tab. Please check its confirmation there.",
    closingKicker: "We look forward to celebrating with you", bye: "Until we meet, InshaAllah!", calendarName: "Mahi & Suchi's Wedding",
    sample: "Sample details: please verify names, dates and venues", noEvents: "Event details are not available.", guestPhoto: "A cherished moment"
  }
};
