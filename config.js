// Wedding details. Edit this file to change names, dates, venues and photos.
const CONFIG = {
  sample: false,
  whatsapp: "8801784860684", // অতিথিদের উত্তর এই নম্বরে আসবে
  rsvpEndpoint: "", // Apps Script Web App URL বসান; খালি থাকলে WhatsApp fallback থাকবে
  groom: { bn: "মাহী", en: "Mahi" },
  bride: { bn: "শুচি", en: "Suchi" },
  groomFull: { bn: "শেখ সাইফ আব্দুল্লাহ মাহী", en: "Sk Saif Abdullah Mahi" },
  brideFull: { bn: "ফারিয়া কামাল শুচি", en: "Faria Kamal Suchi" },
  groomParents: {
    bn: "মরহুম শেখ ওয়াহিদুজ্জামান ও লায়লা আফরোজ-এর ছেলে",
    en: "Son of the late Sheikh Wahiduzzaman and Laila Afroz",
  },
  brideParents: {
    bn: "ফরিদ উদ্দিন কামাল ও মরহুমা লুৎফা আফরোজ-এর মেয়ে",
    en: "Daughter of Farid Uddin Kamal and the late Lutfa Afroz",
  },
  weddingDate: "2027-03-12T00:00:00+06:00",
  story: { bn: "", en: "" }, // গল্প লিখলে অংশটি দেখা যাবে
  photos: [], // যেমন ["assets/photos/1.jpg","assets/photos/2.jpg"]
  // সময়/স্থান জানা গেলে: start-এ সময় দিন (যেমন "2027-03-12T16:30:00+06:00"), place ও map যোগ করুন
  events: [
    {
      name: { bn: "মেহেদী নাইট", en: "Mehendi Night" },
      line: { bn: "মেহেদীর রঙে রঙিন এক সন্ধ্যা", en: "An evening of mehendi and colour" },
      start: "2027-03-11",
    },
    {
      name: { bn: "আকদ", en: "Akdh" },
      line: { bn: "আপনাদের দোয়া চাই", en: "We ask for your prayers" },
      start: "2027-03-12",
    },
    {
      name: { bn: "ওয়ালীমা", en: "Walima" },
      line: { bn: "একসাথে খাওয়া-দাওয়া আর আনন্দ", en: "Join us for the wedding feast" },
      start: "2027-03-16",
    },
  ],
};
