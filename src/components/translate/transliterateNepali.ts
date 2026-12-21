const digitMap: Record<string, string> = {
  "0": "०",
  "1": "१",
  "2": "२",
  "3": "३",
  "4": "४",
  "5": "५",
  "6": "६",
  "7": "७",
  "8": "८",
  "9": "९",
};

const commonWords: Record<string, string> = {
  laxmi: "लक्ष्मी",
  secondary: "सेकेन्डरी",
  school: "स्कूल",
  kerabari: "केराबारी",
  kerarabari: "केराबारी",
  bhaluwa: "भालुवा",
};

const consonants: Record<string, string> = {
  ksh: "क्ष",
  chh: "छ",
  kh: "ख",
  gh: "घ",
  ch: "च",
  jh: "झ",
  th: "थ",
  dh: "ध",
  ph: "फ",
  bh: "भ",
  sh: "श",
  ng: "ङ",
  ny: "ञ",
  tr: "त्र",
  gy: "ज्ञ",
  k: "क",
  g: "ग",
  c: "च",
  j: "ज",
  t: "त",
  d: "द",
  n: "न",
  p: "प",
  b: "ब",
  m: "म",
  y: "य",
  r: "र",
  l: "ल",
  v: "व",
  w: "व",
  s: "स",
  h: "ह",
  f: "फ",
  q: "क",
  x: "क्ष",
  z: "ज",
};

const vowels: Record<string, { independent: string; matra: string }> = {
  aa: { independent: "आ", matra: "ा" },
  ai: { independent: "ऐ", matra: "ै" },
  au: { independent: "औ", matra: "ौ" },
  ee: { independent: "ई", matra: "ी" },
  ii: { independent: "ई", matra: "ी" },
  oo: { independent: "ऊ", matra: "ू" },
  uu: { independent: "ऊ", matra: "ू" },
  ri: { independent: "ऋ", matra: "ृ" },
  a: { independent: "अ", matra: "" },
  i: { independent: "इ", matra: "ि" },
  u: { independent: "उ", matra: "ु" },
  e: { independent: "ए", matra: "े" },
  o: { independent: "ओ", matra: "ो" },
};

const consonantKeys = Object.keys(consonants).sort(
  (left, right) => right.length - left.length,
);
const vowelKeys = Object.keys(vowels).sort(
  (left, right) => right.length - left.length,
);

const transliterateWord = (word: string): string => {
  const lowerWord = word.toLowerCase();
  const commonWord = commonWords[lowerWord];
  if (commonWord) return commonWord;

  let output = "";
  let index = 0;
  while (index < lowerWord.length) {
    const consonantKey = consonantKeys.find((key) =>
      lowerWord.startsWith(key, index),
    );

    if (consonantKey) {
      output += consonants[consonantKey];
      index += consonantKey.length;

      const vowelKey = vowelKeys.find((key) =>
        lowerWord.startsWith(key, index),
      );
      if (vowelKey) {
        output += vowels[vowelKey].matra;
        index += vowelKey.length;
      } else if (index < lowerWord.length) {
        output += "्";
      }
      continue;
    }

    const vowelKey = vowelKeys.find((key) =>
      lowerWord.startsWith(key, index),
    );
    if (vowelKey) {
      output += vowels[vowelKey].independent;
      index += vowelKey.length;
      continue;
    }

    output += lowerWord[index];
    index += 1;
  }

  return output;
};

export const transliterateNepali = (value: string): string =>
  value.replace(/[A-Za-z]+|\d+/g, (token) =>
    /^\d+$/.test(token)
      ? token.replace(/\d/g, (digit) => digitMap[digit])
      : transliterateWord(token),
  );

export const localizeSchoolText = (
  value: string | null | undefined,
  language: string,
): string => {
  if (!value) return "";
  return language.startsWith("ne") ? transliterateNepali(value) : value;
};
