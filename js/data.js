// LEO-SSC Data Module — Config only
// Data arrays loaded from separate data/*.js files

const MAP_B64 = "assets/map.jpg";

const TYPE_INFO = {
  helipad: {
    name: {
      en: 'Helipad', tr: 'Helipad', ru: 'Вертолетная площадка', ja: 'ヘリパッド',
      de: 'Helipad', es: 'Helipuerto', fr: 'Héliport', ko: '헬리패드', ar: 'مهبط', id: 'Helipad', pt: 'Heliponto', th: 'ลานจอดเฮลิคอปเตอร์'
    },
    pts: '1,500/min',
    note: {
      en: 'Respawn point. Cannot be captured.', tr: 'Diriliş noktası. Ele geçirilemez.', ru: 'Точка возрождения. Не может быть захвачена.',
      ja: '復活ポイント。占領不可。', de: 'Respawn-Punkt. Kann nicht erobert werden.', es: 'Punto de reaparición. No se puede capturar.', fr: 'Point de réapparition. Incapturable.', ko: '부활 포인트. 점령 불가.', ar: 'نقطة العودة. لا يمكن احتلالها.', id: 'Titik respawn. Tidak dapat direbut.', pt: 'Ponto de renascimento. Não pode ser capturado.', th: 'จุดเกิดใหม่ ไม่สามารถยึดได้'
    }
  },
  drilling: {
    name: {
      en: 'Drilling Platform', tr: 'Sondaj Platformu', ru: 'Буровая платформа', ja: '掘削プラットフォーム',
      de: 'Bohrplattform', es: 'Plataforma', fr: 'Plateforme', ko: '시추 플랫폼', ar: 'منصة الحفر', id: 'Platform Pengeboran', pt: 'Plataforma de Perfuração', th: 'แท่นขุดเจาะ'
    },
    pts: '2,000/min · +40,000 bonus',
    note: {
      en: 'PHASE 3 ONLY. The decisive prize.', tr: 'YALNIZCA AŞAMA 3. Belirleyici ödül.', ru: 'ТОЛЬКО ФАЗА 3. Решающий приз.',
      ja: 'フェーズ3のみ。決定的な目標。', de: 'NUR PHASE 3. Der entscheidende Preis.', es: 'SOLO FASE 3. El premio decisivo.', fr: 'PHASE 3 UNIQUEMENT. Le prix décisif.', ko: '3단계 전용. 결정적인 보상.', ar: 'المرحلة 3 فقط. الجائزة الحاسمة.', id: 'HANYA FASE 3. Hadiah penentu.', pt: 'APENAS FASE 3. O prêmio decisivo.', th: 'ระยะที่ 3 เท่านั้น รางวัลตัดสินผล'
    }
  },
  lighthouse: {
    name: {
      en: 'Lighthouse', tr: 'Deniz Feneri', ru: 'Маяк', ja: '灯台',
      de: 'Leuchtturm', es: 'Faro', fr: 'Phare', ko: '등대', ar: 'منارة', id: 'Mercusuar', pt: 'Farol', th: 'ประภาคาร'
    },
    pts: '1,500/min',
    note: {
      en: 'PHASE 2 UNLOCK. Fuel Reserve. Marshal slot.', tr: 'AŞAMA 2 AÇILIŞI. Yakıt Rezervi. Mareşal alır.', ru: 'ОТКРЫВАЕТСЯ В ФАЗЕ 2. Резерв Топлива. Слот Маршала.',
      ja: 'フェーズ2でアンロック。燃料。元帥。', de: 'P2 FREISCHALTUNG. Treibstoff. Marschall-Slot.', es: 'DESBLOQUEO P2. Reserva de Combustible. Espacio Mariscal.', fr: 'DÉBLOCAGE P2. Réserve Carburant. Slot Maréchal.', ko: '2단계 해제. 연료 비축지. 원수 슬롯.', ar: 'مرحلة 2. محمية وقود. مارشال.', id: 'DIBUKA FASE 2. Cadangan Bahan Bakar. Slot Marsekal.', pt: 'DESBLOQUEIO FASE 2. Reserva de Combustível. Vaga de Marechal.', th: 'ปลดล็อกระยะที่ 2 สำรองเชื้อเพลิง มีช่องจอมพล'
    }
  },
  wreckage: {
    name: {
      en: 'Colossal Wreckage', tr: 'Devasa Enkaz', ru: 'Колоссальные обломки', ja: '巨大な残骸',
      de: 'Kolossales Wrack', es: 'Restos Colosales', fr: 'Épave Colossale', ko: '거대 잔해', ar: 'حطام ضخم', id: 'Rongsokan Kolosal', pt: 'Destroços Colossais', th: 'ซากเรือขนาดใหญ่'
    },
    pts: '500/min',
    note: {
      en: 'Fuel Reserve. Marshal slot.', tr: 'Yakıt Rezervi. Mareşal alır.', ru: 'Резерв Топлива. Слот Маршала.',
      ja: '燃料保護区。元帥スロット。', de: 'Treibstoffreserve. Marschall-Slot.', es: 'Reserva de Combustible. Espacio Mariscal.', fr: 'Réserve Carburant. Slot Maréchal.', ko: '연료 비축지. 원수 슬롯.', ar: 'محمية وقود. مارشال.', id: 'Cadangan Bahan Bakar. Slot Marsekal.', pt: 'Reserva de Combustível. Vaga de Marechal.', th: 'สำรองเชื้อเพลิง มีช่องจอมพล'
    }
  },
  stranded: {
    name: {
      en: 'Stranded Ship', tr: 'Karaya Oturmuş Gemi', ru: 'Севший на мель корабль', ja: '座礁船',
      de: 'Gestrandetes Schiff', es: 'Barco Varado', fr: 'Navire Échoué', ko: '좌초 선박', ar: 'سفينة جانحة', id: 'Kapal Terdampar', pt: 'Navio Encalhado', th: 'เรือเกยตื้น'
    },
    pts: '150/min',
    note: {
      en: 'Marshal slot.', tr: 'Mareşal alır.', ru: 'Слот Маршала.',
      ja: '元帥スロット。', de: 'Marschall-Slot.', es: 'Espacio Mariscal.', fr: 'Slot Maréchal.', ko: '원수 슬롯.', ar: 'مارشال.', id: 'Slot Marsekal.', pt: 'Vaga de Marechal.', th: 'มีช่องจอมพล'
    }
  },
  vessel: {
    name: {
      en: 'Vessel Station', tr: 'Gemi İstasyonu', ru: 'Корабельная станция', ja: '船舶ステーション',
      de: 'Schiffsstation', es: 'Estación de Barcos', fr: 'Station Navale', ko: '선박 정거장', ar: 'محطة السفن', id: 'Stasiun Kapal', pt: 'Estação Naval', th: 'สถานีเรือ'
    },
    pts: '50/min',
    note: {
      en: 'Sandrunner access. {gateway}', tr: 'Sandrunner erişimi. {gateway}', ru: 'Доступ к Sandrunner. {gateway}',
      ja: 'サンドランナーアクセス。{gateway}', de: 'Sandrunner-Zugang. {gateway}', es: 'Acceso Sandrunner. {gateway}', fr: 'Accès Sandrunner. {gateway}', ko: '샌드러너 접속. {gateway}', ar: 'دخول Sandrunner. {gateway}', id: 'Akses Sandrunner. {gateway}', pt: 'Acesso ao Sandrunner. {gateway}', th: 'เข้าถึง Sandrunner {gateway}'
    }
  },
  abandoned: {
    name: {
      en: 'Abandoned Ship', tr: 'Terk Edilmiş Gemi', ru: 'Покинутое судно', ja: '放棄された船',
      de: 'Verlassenes Schiff', es: 'Barco Abandonado', fr: 'Navire Abandonné', ko: '버려진 선박', ar: 'سفينة مهجورة', id: 'Kapal Terbengkalai', pt: 'Navio Abandonado', th: 'เรือร้าง'
    },
    pts: '50/min',
    note: {
      en: 'Basic point source.', tr: 'Temel puan kaynağı.', ru: 'Обычный источник очков.',
      ja: '基本ポイント源。', de: 'Basis-Punkte.', es: 'Fuente de puntos base.', fr: 'Source de points basique.', ko: '기본 포인트.', ar: 'مصدر نقاط أساسي.', id: 'Sumber poin dasar.', pt: 'Fonte básica de pontos.', th: 'แหล่งคะแนนพื้นฐาน'
    }
  }
};

const FACTION_INFO = {
  A: { name: 'Imperium',    color: 'var(--imperium)',    crest: '⚓' },
  B: { name: 'Bloodforged', color: 'var(--bloodforged)', crest: '☠' },
  C: { name: 'Honorbound',  color: 'var(--honorbound)',  crest: '★' },
  S: { name: 'Neutral',     color: 'var(--neutral)',     crest: '⚙' },
};