/* ============================================================
   JetLag Planner — Country / City / Timezone Data
   ============================================================ */

const COUNTRIES_DATA = {
  // === 아시아 ===
  asia: {
    label: '아시아',
    countries: [
      {
        id: 'kr', name: '한국', flag: '🇰🇷', utc: 9,
        cities: [
          { id: 'seoul', name: '서울', utc: 9 },
          { id: 'busan', name: '부산', utc: 9 },
          { id: 'jeju', name: '제주', utc: 9 },
          { id: 'incheon', name: '인천', utc: 9 },
        ]
      },
      {
        id: 'jp', name: '일본', flag: '🇯🇵', utc: 9,
        cities: [
          { id: 'tokyo', name: '도쿄', utc: 9 },
          { id: 'osaka', name: '오사카', utc: 9 },
          { id: 'fukuoka', name: '후쿠오카', utc: 9 },
          { id: 'sapporo', name: '삿포로', utc: 9 },
          { id: 'okinawa', name: '오키나와', utc: 9 },
        ]
      },
      {
        id: 'cn', name: '중국', flag: '🇨🇳', utc: 8,
        cities: [
          { id: 'beijing', name: '베이징', utc: 8 },
          { id: 'shanghai', name: '상하이', utc: 8 },
          { id: 'guangzhou', name: '광저우', utc: 8 },
          { id: 'chengdu', name: '청두', utc: 8 },
          { id: 'xian', name: '시안', utc: 8 },
        ]
      },
      {
        id: 'tw', name: '대만', flag: '🇹🇼', utc: 8,
        cities: [
          { id: 'taipei', name: '타이베이', utc: 8 },
          { id: 'kaohsiung', name: '가오슝', utc: 8 },
          { id: 'taichung', name: '타이중', utc: 8 },
        ]
      },
      {
        id: 'hk', name: '홍콩', flag: '🇭🇰', utc: 8,
        cities: [
          { id: 'hongkong', name: '홍콩', utc: 8 },
        ]
      },
      {
        id: 'sg', name: '싱가포르', flag: '🇸🇬', utc: 8,
        cities: [
          { id: 'singapore', name: '싱가포르', utc: 8 },
        ]
      },
      {
        id: 'th', name: '태국', flag: '🇹🇭', utc: 7,
        cities: [
          { id: 'bangkok', name: '방콕', utc: 7 },
          { id: 'chiangmai', name: '치앙마이', utc: 7 },
          { id: 'phuket', name: '푸켓', utc: 7 },
          { id: 'pattaya', name: '파타야', utc: 7 },
        ]
      },
      {
        id: 'vn', name: '베트남', flag: '🇻🇳', utc: 7,
        cities: [
          { id: 'hanoi', name: '하노이', utc: 7 },
          { id: 'hochiminh', name: '호치민', utc: 7 },
          { id: 'danang', name: '다낭', utc: 7 },
          { id: 'nhatrang', name: '나트랑', utc: 7 },
        ]
      },
      {
        id: 'ph', name: '필리핀', flag: '🇵🇭', utc: 8,
        cities: [
          { id: 'manila', name: '마닐라', utc: 8 },
          { id: 'cebu', name: '세부', utc: 8 },
          { id: 'boracay', name: '보라카이', utc: 8 },
        ]
      },
      {
        id: 'my', name: '말레이시아', flag: '🇲🇾', utc: 8,
        cities: [
          { id: 'kualalumpur', name: '쿠알라룸푸르', utc: 8 },
          { id: 'penang', name: '페낭', utc: 8 },
          { id: 'kotakinabalu', name: '코타키나발루', utc: 8 },
        ]
      },
      {
        id: 'id', name: '인도네시아', flag: '🇮🇩', utc: 7,
        cities: [
          { id: 'jakarta', name: '자카르타', utc: 7 },
          { id: 'bali', name: '발리', utc: 8 },
          { id: 'yogyakarta', name: '족자카르타', utc: 7 },
        ]
      },
      {
        id: 'kh', name: '캄보디아', flag: '🇰🇭', utc: 7,
        cities: [
          { id: 'phnompenh', name: '프놈펜', utc: 7 },
          { id: 'siemreap', name: '시엠립', utc: 7 },
        ]
      },
      {
        id: 'in', name: '인도', flag: '🇮🇳', utc: 5.5,
        cities: [
          { id: 'newdelhi', name: '뉴델리', utc: 5.5 },
          { id: 'mumbai', name: '뭄바이', utc: 5.5 },
          { id: 'bangalore', name: '벵갈루루', utc: 5.5 },
          { id: 'goa', name: '고아', utc: 5.5 },
        ]
      },
      {
        id: 'np', name: '네팔', flag: '🇳🇵', utc: 5.75,
        cities: [
          { id: 'kathmandu', name: '카트만두', utc: 5.75 },
        ]
      },
      {
        id: 'mn', name: '몽골', flag: '🇲🇳', utc: 8,
        cities: [
          { id: 'ulaanbaatar', name: '울란바토르', utc: 8 },
        ]
      },
      {
        id: 'uz', name: '우즈베키스탄', flag: '🇺🇿', utc: 5,
        cities: [
          { id: 'tashkent', name: '타슈켄트', utc: 5 },
          { id: 'samarkand', name: '사마르칸트', utc: 5 },
        ]
      },
    ]
  },

  // === 유럽 ===
  europe: {
    label: '유럽',
    countries: [
      {
        id: 'gb', name: '영국', flag: '🇬🇧', utc: 0,
        cities: [
          { id: 'london', name: '런던', utc: 0 },
          { id: 'edinburgh', name: '에든버러', utc: 0 },
          { id: 'manchester', name: '맨체스터', utc: 0 },
        ]
      },
      {
        id: 'fr', name: '프랑스', flag: '🇫🇷', utc: 1,
        cities: [
          { id: 'paris', name: '파리', utc: 1 },
          { id: 'nice', name: '니스', utc: 1 },
          { id: 'lyon', name: '리옹', utc: 1 },
          { id: 'marseille', name: '마르세유', utc: 1 },
        ]
      },
      {
        id: 'de', name: '독일', flag: '🇩🇪', utc: 1,
        cities: [
          { id: 'berlin', name: '베를린', utc: 1 },
          { id: 'munich', name: '뮌헨', utc: 1 },
          { id: 'frankfurt', name: '프랑크푸르트', utc: 1 },
          { id: 'hamburg', name: '함부르크', utc: 1 },
        ]
      },
      {
        id: 'it', name: '이탈리아', flag: '🇮🇹', utc: 1,
        cities: [
          { id: 'rome', name: '로마', utc: 1 },
          { id: 'milan', name: '밀라노', utc: 1 },
          { id: 'venice', name: '베네치아', utc: 1 },
          { id: 'florence', name: '피렌체', utc: 1 },
        ]
      },
      {
        id: 'es', name: '스페인', flag: '🇪🇸', utc: 1,
        cities: [
          { id: 'madrid', name: '마드리드', utc: 1 },
          { id: 'barcelona', name: '바르셀로나', utc: 1 },
          { id: 'seville', name: '세비야', utc: 1 },
        ]
      },
      {
        id: 'pt', name: '포르투갈', flag: '🇵🇹', utc: 0,
        cities: [
          { id: 'lisbon', name: '리스본', utc: 0 },
          { id: 'porto', name: '포르투', utc: 0 },
        ]
      },
      {
        id: 'nl', name: '네덜란드', flag: '🇳🇱', utc: 1,
        cities: [
          { id: 'amsterdam', name: '암스테르담', utc: 1 },
          { id: 'rotterdam', name: '로테르담', utc: 1 },
        ]
      },
      {
        id: 'ch', name: '스위스', flag: '🇨🇭', utc: 1,
        cities: [
          { id: 'zurich', name: '취리히', utc: 1 },
          { id: 'geneva', name: '제네바', utc: 1 },
          { id: 'bern', name: '베른', utc: 1 },
          { id: 'interlaken', name: '인터라켄', utc: 1 },
        ]
      },
      {
        id: 'at', name: '오스트리아', flag: '🇦🇹', utc: 1,
        cities: [
          { id: 'vienna', name: '비엔나', utc: 1 },
          { id: 'salzburg', name: '잘츠부르크', utc: 1 },
        ]
      },
      {
        id: 'cz', name: '체코', flag: '🇨🇿', utc: 1,
        cities: [
          { id: 'prague', name: '프라하', utc: 1 },
        ]
      },
      {
        id: 'hr', name: '크로아티아', flag: '🇭🇷', utc: 1,
        cities: [
          { id: 'zagreb', name: '자그레브', utc: 1 },
          { id: 'dubrovnik', name: '두브로브니크', utc: 1 },
        ]
      },
      {
        id: 'gr', name: '그리스', flag: '🇬🇷', utc: 2,
        cities: [
          { id: 'athens', name: '아테네', utc: 2 },
          { id: 'santorini', name: '산토리니', utc: 2 },
        ]
      },
      {
        id: 'tr', name: '튀르키예', flag: '🇹🇷', utc: 3,
        cities: [
          { id: 'istanbul', name: '이스탄불', utc: 3 },
          { id: 'cappadocia', name: '카파도키아', utc: 3 },
          { id: 'antalya', name: '안탈리아', utc: 3 },
        ]
      },
      {
        id: 'hu', name: '헝가리', flag: '🇭🇺', utc: 1,
        cities: [
          { id: 'budapest', name: '부다페스트', utc: 1 },
        ]
      },
      {
        id: 'pl', name: '폴란드', flag: '🇵🇱', utc: 1,
        cities: [
          { id: 'warsaw', name: '바르샤바', utc: 1 },
          { id: 'krakow', name: '크라쿠프', utc: 1 },
        ]
      },
      {
        id: 'fi', name: '핀란드', flag: '🇫🇮', utc: 2,
        cities: [
          { id: 'helsinki', name: '헬싱키', utc: 2 },
          { id: 'rovaniemi', name: '로바니에미', utc: 2 },
        ]
      },
      {
        id: 'se', name: '스웨덴', flag: '🇸🇪', utc: 1,
        cities: [
          { id: 'stockholm', name: '스톡홀름', utc: 1 },
        ]
      },
      {
        id: 'no', name: '노르웨이', flag: '🇳🇴', utc: 1,
        cities: [
          { id: 'oslo', name: '오슬로', utc: 1 },
          { id: 'bergen', name: '베르겐', utc: 1 },
        ]
      },
      {
        id: 'dk', name: '덴마크', flag: '🇩🇰', utc: 1,
        cities: [
          { id: 'copenhagen', name: '코펜하겐', utc: 1 },
        ]
      },
      {
        id: 'is', name: '아이슬란드', flag: '🇮🇸', utc: 0,
        cities: [
          { id: 'reykjavik', name: '레이캬비크', utc: 0 },
        ]
      },
    ]
  },

  // === 북미 ===
  northAmerica: {
    label: '북미',
    countries: [
      {
        id: 'us', name: '미국', flag: '🇺🇸', utc: -5,
        cities: [
          { id: 'newyork', name: '뉴욕', utc: -5 },
          { id: 'losangeles', name: '로스앤젤레스', utc: -8 },
          { id: 'chicago', name: '시카고', utc: -6 },
          { id: 'sanfrancisco', name: '샌프란시스코', utc: -8 },
          { id: 'lasvegas', name: '라스베이거스', utc: -8 },
          { id: 'hawaii', name: '하와이', utc: -10 },
        ]
      },
      {
        id: 'ca', name: '캐나다', flag: '🇨🇦', utc: -5,
        cities: [
          { id: 'toronto', name: '토론토', utc: -5 },
          { id: 'vancouver', name: '밴쿠버', utc: -8 },
          { id: 'montreal', name: '몬트리올', utc: -5 },
        ]
      },
      {
        id: 'mx', name: '멕시코', flag: '🇲🇽', utc: -6,
        cities: [
          { id: 'mexicocity', name: '멕시코시티', utc: -6 },
          { id: 'cancun', name: '칸쿤', utc: -5 },
        ]
      },
    ]
  },

  // === 남미 ===
  southAmerica: {
    label: '남미',
    countries: [
      {
        id: 'br', name: '브라질', flag: '🇧🇷', utc: -3,
        cities: [
          { id: 'saopaulo', name: '상파울루', utc: -3 },
          { id: 'riodejaneiro', name: '리우데자네이루', utc: -3 },
        ]
      },
      {
        id: 'ar', name: '아르헨티나', flag: '🇦🇷', utc: -3,
        cities: [
          { id: 'buenosaires', name: '부에노스아이레스', utc: -3 },
        ]
      },
      {
        id: 'pe', name: '페루', flag: '🇵🇪', utc: -5,
        cities: [
          { id: 'lima', name: '리마', utc: -5 },
          { id: 'cusco', name: '쿠스코', utc: -5 },
        ]
      },
      {
        id: 'cl', name: '칠레', flag: '🇨🇱', utc: -4,
        cities: [
          { id: 'santiago', name: '산티아고', utc: -4 },
        ]
      },
    ]
  },

  // === 오세아니아 ===
  oceania: {
    label: '오세아니아',
    countries: [
      {
        id: 'au', name: '호주', flag: '🇦🇺', utc: 10,
        cities: [
          { id: 'sydney', name: '시드니', utc: 10 },
          { id: 'melbourne', name: '멜버른', utc: 10 },
          { id: 'brisbane', name: '브리즈번', utc: 10 },
          { id: 'perth', name: '퍼스', utc: 8 },
        ]
      },
      {
        id: 'nz', name: '뉴질랜드', flag: '🇳🇿', utc: 12,
        cities: [
          { id: 'auckland', name: '오클랜드', utc: 12 },
          { id: 'queenstown', name: '퀸스타운', utc: 12 },
        ]
      },
      {
        id: 'fj', name: '피지', flag: '🇫🇯', utc: 12,
        cities: [
          { id: 'suva', name: '수바', utc: 12 },
        ]
      },
      {
        id: 'gu', name: '괌', flag: '🇬🇺', utc: 10,
        cities: [
          { id: 'guam', name: '괌', utc: 10 },
        ]
      },
    ]
  },

  // === 중동·아프리카 ===
  middleEastAfrica: {
    label: '중동 · 아프리카',
    countries: [
      {
        id: 'ae', name: 'UAE', flag: '🇦🇪', utc: 4,
        cities: [
          { id: 'dubai', name: '두바이', utc: 4 },
          { id: 'abudhabi', name: '아부다비', utc: 4 },
        ]
      },
      {
        id: 'il', name: '이스라엘', flag: '🇮🇱', utc: 2,
        cities: [
          { id: 'telaviv', name: '텔아비브', utc: 2 },
          { id: 'jerusalem', name: '예루살렘', utc: 2 },
        ]
      },
      {
        id: 'eg', name: '이집트', flag: '🇪🇬', utc: 2,
        cities: [
          { id: 'cairo', name: '카이로', utc: 2 },
        ]
      },
      {
        id: 'za', name: '남아프리카공화국', flag: '🇿🇦', utc: 2,
        cities: [
          { id: 'capetown', name: '케이프타운', utc: 2 },
          { id: 'johannesburg', name: '요하네스버그', utc: 2 },
        ]
      },
      {
        id: 'ma', name: '모로코', flag: '🇲🇦', utc: 1,
        cities: [
          { id: 'marrakech', name: '마라케시', utc: 1 },
          { id: 'casablanca', name: '카사블랑카', utc: 1 },
        ]
      },
      {
        id: 'ke', name: '케냐', flag: '🇰🇪', utc: 3,
        cities: [
          { id: 'nairobi', name: '나이로비', utc: 3 },
        ]
      },
    ]
  }
};

// Helper to format UTC offset
function formatUTC(utc) {
  const sign = utc >= 0 ? '+' : '';
  if (utc % 1 === 0) {
    return `UTC${sign}${utc}`;
  }
  const hours = Math.floor(Math.abs(utc));
  const minutes = (Math.abs(utc) % 1) * 60;
  return `UTC${sign}${utc < 0 ? '-' : ''}${hours}:${minutes.toString().padStart(2, '0')}`;
}

// Get all countries as flat array
function getAllCountries() {
  const countries = [];
  for (const region of Object.values(COUNTRIES_DATA)) {
    for (const country of region.countries) {
      countries.push({ ...country, region: region.label });
    }
  }
  return countries;
}

// Search countries by name
function searchCountries(query) {
  if (!query) return getAllCountries();
  const q = query.toLowerCase();
  return getAllCountries().filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.id.toLowerCase().includes(q)
  );
}

// Get cities for a country
function getCities(countryId) {
  for (const region of Object.values(COUNTRIES_DATA)) {
    for (const country of region.countries) {
      if (country.id === countryId) {
        return country.cities;
      }
    }
  }
  return [];
}

// Export for modules
if (typeof window !== 'undefined') {
  window.JetLagData = {
    COUNTRIES_DATA,
    formatUTC,
    getAllCountries,
    searchCountries,
    getCities
  };
}
