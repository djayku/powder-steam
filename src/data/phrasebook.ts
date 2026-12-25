export interface Phrase {
  en: string;
  local: string;
  roman: string;
}

export interface PhraseGroup {
  id: string;
  language: string;
  sub: string;
  phrases: Phrase[];
}

export const PHRASEBOOK: PhraseGroup[] = [
  {
    id: 'ja',
    language: 'Japanese',
    sub: 'Hokkaido · 北海道',
    phrases: [
      { en: 'Thank you', local: 'ありがとうございます', roman: 'Arigatō gozaimasu' },
      { en: 'Excuse me / sorry', local: 'すみません', roman: 'Sumimasen' },
      { en: 'Where is the parking?', local: '駐車場はどこですか', roman: 'Chūshajō wa doko desu ka' },
      { en: 'Is it open now?', local: '今、営業していますか', roman: 'Ima, eigyō shite imasu ka' },
      { en: "We're a party of five", local: '5人です', roman: 'Go-nin desu' },
      { en: 'No shellfish, please', local: '甲殻類は除いてください', roman: 'Kōkakurui wa nozoite kudasai' },
      { en: 'No nuts, please (allergy)', local: 'ナッツアレルギーがあります', roman: 'Nattsu arerugī ga arimasu' },
      { en: 'Does this contain pork?', local: '豚肉は入っていますか', roman: 'Butaniku wa haitte imasu ka' },
      { en: 'Two children, two adults', local: '大人2人、子ども2人', roman: 'Otona futari, kodomo futari' },
      { en: 'Can we pay by card?', local: 'カードは使えますか', roman: 'Kādo wa tsukaemasu ka' },
      { en: 'Non-smoking, please', local: '禁煙でお願いします', roman: 'Kin-en de onegaishimasu' },
      { en: 'Please take a photo', local: '写真を撮ってください', roman: 'Shashin o totte kudasai' },
    ],
  },
  {
    id: 'zh',
    language: 'Mandarin',
    sub: 'Taipei · 台北',
    phrases: [
      { en: 'Thank you', local: '謝謝', roman: 'Xièxie' },
      { en: 'Excuse me', local: '不好意思', roman: 'Bù hǎo yìsi' },
      { en: 'Where is the car park?', local: '停車場在哪裡', roman: 'Tíngchēchǎng zài nǎlǐ' },
      { en: 'Party of five', local: '五位', roman: 'Wǔ wèi' },
      { en: 'No shellfish, please', local: '不要甲殼類', roman: 'Bùyào jiǎké lèi' },
      { en: 'Where is the metro station?', local: '捷運站在哪裡', roman: 'Jiéyùn zhàn zài nǎlǐ' },
    ],
  },
];
