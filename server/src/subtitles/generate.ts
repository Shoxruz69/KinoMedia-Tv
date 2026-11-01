const defaultTitles: Record<'uz' | 'ru' | 'en', string> = {
  uz: 'Kadr: Kino bir zumda. Yoqimli tomosha!',
  ru: 'Kadr: Кино в один миг. Приятного просмотра!',
  en: 'Kadr: Cinema in an instant. Enjoy watching!',
};

const movieTitles: Record<string, Record<'uz' | 'ru' | 'en', string>> = {
  'kadr-1': {
    uz: 'Abdullajon — oʻzga sayyoralik mehmonimiz',
    ru: 'Абдулладжан — наш гость с другой планеты',
    en: 'Abdullajon — our extraterrestrial guest',
  },
};

export function generateWebVTT(movieId: string, lang: 'uz' | 'ru' | 'en', durationSec: number = 3600): string {
  const specific = movieTitles[movieId];
  const sampleTitle = specific ? specific[lang] : defaultTitles[lang];

  let vtt = `WEBVTT - Kadr Subtitles (${lang})\n\n`;

  // Generate timed cues every 15 seconds
  const cueInterval = 15;
  const numCues = Math.min(Math.floor(durationSec / cueInterval), 50);

  const samplePhrases = {
    uz: [
      sampleTitle,
      "Hayot — bu eng buyuk sarguzasht.",
      "Biz doimo orzularimiz tomon intilishimiz kerak.",
      "Har bir lahza — bu yangi bir kadr.",
      "Sadoqat va do'stlik barcha qiyinchiliklarni yengadi.",
      "Bugungi kun — yangi imkoniyatlar kuni.",
      "Qalbingizga quloq soling, u hech qachon aldamaydi.",
      "Birgalikda biz har qanday cho'qqini zabt eta olamiz.",
      "Kadr bilan sevimli kinolaringiz doimo siz bilan.",
      "Tomoshangiz maroqli o'tsin!",
    ],
    ru: [
      sampleTitle,
      "Жизнь — это величайшее приключение.",
      "Мы всегда должны стремиться к своей мечте.",
      "Каждый момент — это новый кадр.",
      "Преданность и дружба преодолевают все трудности.",
      "Сегодняшний день — день новых возможностей.",
      "Слушай свое сердце, оно никогда не обманет.",
      "Вместе мы сможем покорить любые вершины.",
      "С Kadr ваши любимые фильмы всегда с вами.",
      "Приятного просмотра!",
    ],
    en: [
      sampleTitle,
      "Life is the greatest adventure of all.",
      "We must always strive towards our dreams.",
      "Every single moment is a brand new frame.",
      "Loyalty and true friendship conquer all obstacles.",
      "Today is a day filled with new possibilities.",
      "Listen to your heart, it never misleads you.",
      "Together we can conquer any mountain.",
      "With Kadr, your favorite movies are always with you.",
      "Enjoy the show!",
    ],
  };

  const phrases = samplePhrases[lang];

  const formatTimestamp = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.000`;
  };

  for (let i = 0; i < numCues; i++) {
    const start = i * cueInterval + 2;
    const end = start + 8;
    const text = phrases[i % phrases.length];
    if (text) {
      vtt += `${i + 1}\n${formatTimestamp(start)} --> ${formatTimestamp(end)}\n${text}\n\n`;
    }
  }

  return vtt;
}
