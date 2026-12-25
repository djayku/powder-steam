export interface Phrase {
  en: string;
  local: string;
  roman: string;
}

export interface PhraseGroup {
  id: string;
  language: string;
  langTag: 'ja-JP' | 'zh-TW';
  sub: string;
  phrases: Phrase[];
}

export const PHRASEBOOK: PhraseGroup[] = [
  {
    id: 'ja',
    language: 'Japanese',
    langTag: 'ja-JP',
    sub: 'Hokkaido · 北海道',
    phrases: [
      { en: 'Thank you', local: 'ありがとうございます', roman: 'Arigatō gozaimasu' },
      { en: 'Excuse me / sorry', local: 'すみません', roman: 'Sumimasen' },
      { en: 'Where is the parking?', local: '駐車場はどこですか', roman: 'Chūshajō wa doko desu ka' },
      { en: 'Vehicle height is 1.88 m (no roof box)', local: '車高は1.88メートルです。ルーフボックスはありません', roman: 'Shakō wa itten-hachi-hachi mētoru desu' },
      { en: 'Fill up with regular gasoline, please', local: 'レギュラー満タンでお願いします', roman: 'Regyurā mantan de onegaishimasu' },
      { en: 'Is it open now?', local: '今、営業していますか', roman: 'Ima, eigyō shite imasu ka' },
      { en: "We're a party of five (2 adults, 3 kids)", local: '大人2人、子ども3人の合計5人です', roman: 'Otona futari, kodomo sannin no gōkei go-nin desu' },
      { en: 'No shellfish, please', local: '甲殻類は除いてください', roman: 'Kōkakurui wa nozoite kudasai' },
      { en: 'No nuts, please (allergy)', local: 'ナッツアレルギーがあります', roman: 'Nattsu arerugī ga arimasu' },
      { en: 'Does this contain pork?', local: '豚肉は入っていますか', roman: 'Butaniku wa haitte imasu ka' },
      { en: 'Children ski rental & helmets, please', local: '子ども用のスキーとヘルメットを借りたいです', roman: 'Kodomo-yō no sukī to herumetto o karitai desu' },
      { en: 'Can we pay by card?', local: 'カードは使えますか', roman: 'Kādo wa tsukaemasu ka' },
      { en: 'Non-smoking, please', local: '禁煙でお願いします', roman: 'Kin-en de onegaishimasu' },
      { en: 'Please take a photo', local: '写真を撮ってください', roman: 'Shashin o totte kudasai' },
    ],
  },
  {
    id: 'zh',
    language: 'Mandarin',
    langTag: 'zh-TW',
    sub: 'Taipei & Taoyuan · 台灣',
    phrases: [
      { en: 'Thank you', local: '謝謝', roman: 'Xièxie' },
      { en: 'Excuse me', local: '不好意思', roman: 'Bù hǎo yìsi' },
      { en: 'Where is the car park?', local: '停車場在哪裡', roman: 'Tíngchēchǎng zài nǎlǐ' },
      { en: 'Party of five (2 adults, 3 kids)', local: '兩位大人、三位小朋友，總共五位', roman: 'Liǎng wèi dàrén, sān wèi xiǎopéngyǒu, zǒnggòng wǔ wèi' },
      { en: 'No shellfish, please', local: '不要甲殼類', roman: 'Bùyào jiǎké lèi' },
      { en: 'Where is the metro station?', local: '捷運站在哪裡', roman: 'Jiéyùn zhàn zài nǎlǐ' },
    ],
  },
];
