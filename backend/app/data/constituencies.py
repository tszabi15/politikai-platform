"""
Seed data for Hungarian electoral constituencies.

Counts per type:
  PARLIAMENTARY: 106 OEVKs (single-member districts)
  EU:            1  (Hungary as a single national constituency)
  MUNICIPAL:     36 (23 county seats + 13 Budapest districts for large-city elections)

Sources: 2011. évi CCIII. törvény az országgyűlési képviselők választásáról
Distribution: Budapest 18, Pest 13, Bács-Kiskun 6, Baranya 4, Békés 4,
              Borsod-Abaúj-Zemplén 8, Csongrád-Csanád 4, Fejér 4,
              Győr-Moson-Sopron 5, Hajdú-Bihar 6, Heves 3, Jász-Nagykun-Szolnok 4,
              Komárom-Esztergom 3, Nógrád 2, Somogy 3, Szabolcs-Szatmár-Bereg 7,
              Tolna 2, Vas 3, Veszprém 4, Zala 3  → Total: 106
"""

PARLIAMENTARY_CONSTITUENCIES = [
    # ── Budapest (18) ─────────────────────────────────────────────────────────
    {"code": "OEVK-001", "name_hu": "Budapest 1. sz. OEVK", "name_en": "Budapest Constituency No. 1",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 1},
    {"code": "OEVK-002", "name_hu": "Budapest 2. sz. OEVK", "name_en": "Budapest Constituency No. 2",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 2},
    {"code": "OEVK-003", "name_hu": "Budapest 3. sz. OEVK", "name_en": "Budapest Constituency No. 3",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 3},
    {"code": "OEVK-004", "name_hu": "Budapest 4. sz. OEVK", "name_en": "Budapest Constituency No. 4",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 4},
    {"code": "OEVK-005", "name_hu": "Budapest 5. sz. OEVK", "name_en": "Budapest Constituency No. 5",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 5},
    {"code": "OEVK-006", "name_hu": "Budapest 6. sz. OEVK", "name_en": "Budapest Constituency No. 6",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 6},
    {"code": "OEVK-007", "name_hu": "Budapest 7. sz. OEVK", "name_en": "Budapest Constituency No. 7",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 7},
    {"code": "OEVK-008", "name_hu": "Budapest 8. sz. OEVK", "name_en": "Budapest Constituency No. 8",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 8},
    {"code": "OEVK-009", "name_hu": "Budapest 9. sz. OEVK", "name_en": "Budapest Constituency No. 9",  "county": "Budapest", "region": "Közép-Magyarország", "order_index": 9},
    {"code": "OEVK-010", "name_hu": "Budapest 10. sz. OEVK", "name_en": "Budapest Constituency No. 10", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 10},
    {"code": "OEVK-011", "name_hu": "Budapest 11. sz. OEVK", "name_en": "Budapest Constituency No. 11", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 11},
    {"code": "OEVK-012", "name_hu": "Budapest 12. sz. OEVK", "name_en": "Budapest Constituency No. 12", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 12},
    {"code": "OEVK-013", "name_hu": "Budapest 13. sz. OEVK", "name_en": "Budapest Constituency No. 13", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 13},
    {"code": "OEVK-014", "name_hu": "Budapest 14. sz. OEVK", "name_en": "Budapest Constituency No. 14", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 14},
    {"code": "OEVK-015", "name_hu": "Budapest 15. sz. OEVK", "name_en": "Budapest Constituency No. 15", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 15},
    {"code": "OEVK-016", "name_hu": "Budapest 16. sz. OEVK", "name_en": "Budapest Constituency No. 16", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 16},
    {"code": "OEVK-017", "name_hu": "Budapest 17. sz. OEVK", "name_en": "Budapest Constituency No. 17", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 17},
    {"code": "OEVK-018", "name_hu": "Budapest 18. sz. OEVK", "name_en": "Budapest Constituency No. 18", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 18},
    # ── Pest megye (13) ───────────────────────────────────────────────────────
    {"code": "OEVK-019", "name_hu": "Pest 1. sz. OEVK (Érd, Százhalombatta)", "name_en": "Pest Constituency No. 1", "county": "Pest", "region": "Közép-Magyarország", "order_index": 19},
    {"code": "OEVK-020", "name_hu": "Pest 2. sz. OEVK (Budakeszi, Budaörs)", "name_en": "Pest Constituency No. 2", "county": "Pest", "region": "Közép-Magyarország", "order_index": 20},
    {"code": "OEVK-021", "name_hu": "Pest 3. sz. OEVK (Szentendre, Pomáz)", "name_en": "Pest Constituency No. 3", "county": "Pest", "region": "Közép-Magyarország", "order_index": 21},
    {"code": "OEVK-022", "name_hu": "Pest 4. sz. OEVK (Vác, Göd)", "name_en": "Pest Constituency No. 4", "county": "Pest", "region": "Közép-Magyarország", "order_index": 22},
    {"code": "OEVK-023", "name_hu": "Pest 5. sz. OEVK (Dunakeszi, Fót)", "name_en": "Pest Constituency No. 5", "county": "Pest", "region": "Közép-Magyarország", "order_index": 23},
    {"code": "OEVK-024", "name_hu": "Pest 6. sz. OEVK (Gödöllő, Veresegyház)", "name_en": "Pest Constituency No. 6", "county": "Pest", "region": "Közép-Magyarország", "order_index": 24},
    {"code": "OEVK-025", "name_hu": "Pest 7. sz. OEVK (Monor, Gyömrő)", "name_en": "Pest Constituency No. 7", "county": "Pest", "region": "Közép-Magyarország", "order_index": 25},
    {"code": "OEVK-026", "name_hu": "Pest 8. sz. OEVK (Ráckeve, Szigetszentmiklós)", "name_en": "Pest Constituency No. 8", "county": "Pest", "region": "Közép-Magyarország", "order_index": 26},
    {"code": "OEVK-027", "name_hu": "Pest 9. sz. OEVK (Nagykáta, Cegléd)", "name_en": "Pest Constituency No. 9", "county": "Pest", "region": "Közép-Magyarország", "order_index": 27},
    {"code": "OEVK-028", "name_hu": "Pest 10. sz. OEVK (Dabas, Albertirsa)", "name_en": "Pest Constituency No. 10", "county": "Pest", "region": "Közép-Magyarország", "order_index": 28},
    {"code": "OEVK-029", "name_hu": "Pest 11. sz. OEVK (Nagykőrös, Kecskemét határán)", "name_en": "Pest Constituency No. 11", "county": "Pest", "region": "Közép-Magyarország", "order_index": 29},
    {"code": "OEVK-030", "name_hu": "Pest 12. sz. OEVK (Tura, Aszód)", "name_en": "Pest Constituency No. 12", "county": "Pest", "region": "Közép-Magyarország", "order_index": 30},
    {"code": "OEVK-031", "name_hu": "Pest 13. sz. OEVK (Szigethalom, Taksony)", "name_en": "Pest Constituency No. 13", "county": "Pest", "region": "Közép-Magyarország", "order_index": 31},
    # ── Bács-Kiskun (6) ───────────────────────────────────────────────────────
    {"code": "OEVK-032", "name_hu": "Bács-Kiskun 1. sz. OEVK (Kecskemét 1.)", "name_en": "Bács-Kiskun Constituency No. 1", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 32},
    {"code": "OEVK-033", "name_hu": "Bács-Kiskun 2. sz. OEVK (Kecskemét 2.)", "name_en": "Bács-Kiskun Constituency No. 2", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 33},
    {"code": "OEVK-034", "name_hu": "Bács-Kiskun 3. sz. OEVK (Kiskunfélegyháza)", "name_en": "Bács-Kiskun Constituency No. 3", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 34},
    {"code": "OEVK-035", "name_hu": "Bács-Kiskun 4. sz. OEVK (Baja)", "name_en": "Bács-Kiskun Constituency No. 4", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 35},
    {"code": "OEVK-036", "name_hu": "Bács-Kiskun 5. sz. OEVK (Kiskunhalas)", "name_en": "Bács-Kiskun Constituency No. 5", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 36},
    {"code": "OEVK-037", "name_hu": "Bács-Kiskun 6. sz. OEVK (Kalocsa, Kiskőrös)", "name_en": "Bács-Kiskun Constituency No. 6", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 37},
    # ── Baranya (4) ───────────────────────────────────────────────────────────
    {"code": "OEVK-038", "name_hu": "Baranya 1. sz. OEVK (Pécs 1.)", "name_en": "Baranya Constituency No. 1", "county": "Baranya", "region": "Dél-Dunántúl", "order_index": 38},
    {"code": "OEVK-039", "name_hu": "Baranya 2. sz. OEVK (Pécs 2.)", "name_en": "Baranya Constituency No. 2", "county": "Baranya", "region": "Dél-Dunántúl", "order_index": 39},
    {"code": "OEVK-040", "name_hu": "Baranya 3. sz. OEVK (Pécsvárad, Mohács)", "name_en": "Baranya Constituency No. 3", "county": "Baranya", "region": "Dél-Dunántúl", "order_index": 40},
    {"code": "OEVK-041", "name_hu": "Baranya 4. sz. OEVK (Szigetvár, Sellye)", "name_en": "Baranya Constituency No. 4", "county": "Baranya", "region": "Dél-Dunántúl", "order_index": 41},
    # ── Békés (4) ─────────────────────────────────────────────────────────────
    {"code": "OEVK-042", "name_hu": "Békés 1. sz. OEVK (Békéscsaba 1.)", "name_en": "Békés Constituency No. 1", "county": "Békés", "region": "Dél-Alföld", "order_index": 42},
    {"code": "OEVK-043", "name_hu": "Békés 2. sz. OEVK (Békéscsaba 2., Gyula)", "name_en": "Békés Constituency No. 2", "county": "Békés", "region": "Dél-Alföld", "order_index": 43},
    {"code": "OEVK-044", "name_hu": "Békés 3. sz. OEVK (Orosháza, Szarvas)", "name_en": "Békés Constituency No. 3", "county": "Békés", "region": "Dél-Alföld", "order_index": 44},
    {"code": "OEVK-045", "name_hu": "Békés 4. sz. OEVK (Mezőkovácsháza, Battonya)", "name_en": "Békés Constituency No. 4", "county": "Békés", "region": "Dél-Alföld", "order_index": 45},
    # ── Borsod-Abaúj-Zemplén (8) ──────────────────────────────────────────────
    {"code": "OEVK-046", "name_hu": "Borsod 1. sz. OEVK (Miskolc 1.)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 1", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 46},
    {"code": "OEVK-047", "name_hu": "Borsod 2. sz. OEVK (Miskolc 2.)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 2", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 47},
    {"code": "OEVK-048", "name_hu": "Borsod 3. sz. OEVK (Miskolc 3., Eger felé)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 3", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 48},
    {"code": "OEVK-049", "name_hu": "Borsod 4. sz. OEVK (Ózd, Putnok)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 4", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 49},
    {"code": "OEVK-050", "name_hu": "Borsod 5. sz. OEVK (Kazincbarcika, Sajószentpéter)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 5", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 50},
    {"code": "OEVK-051", "name_hu": "Borsod 6. sz. OEVK (Sárospatak, Szerencs)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 6", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 51},
    {"code": "OEVK-052", "name_hu": "Borsod 7. sz. OEVK (Sátoraljaújhely, Tokaj)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 7", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 52},
    {"code": "OEVK-053", "name_hu": "Borsod 8. sz. OEVK (Encsi, Gönc)", "name_en": "Borsod-Abaúj-Zemplén Constituency No. 8", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 53},
    # ── Csongrád-Csanád (4) ───────────────────────────────────────────────────
    {"code": "OEVK-054", "name_hu": "Csongrád 1. sz. OEVK (Szeged 1.)", "name_en": "Csongrád-Csanád Constituency No. 1", "county": "Csongrád-Csanád", "region": "Dél-Alföld", "order_index": 54},
    {"code": "OEVK-055", "name_hu": "Csongrád 2. sz. OEVK (Szeged 2.)", "name_en": "Csongrád-Csanád Constituency No. 2", "county": "Csongrád-Csanád", "region": "Dél-Alföld", "order_index": 55},
    {"code": "OEVK-056", "name_hu": "Csongrád 3. sz. OEVK (Hódmezővásárhely, Makó)", "name_en": "Csongrád-Csanád Constituency No. 3", "county": "Csongrád-Csanád", "region": "Dél-Alföld", "order_index": 56},
    {"code": "OEVK-057", "name_hu": "Csongrád 4. sz. OEVK (Szentes, Csongrád)", "name_en": "Csongrád-Csanád Constituency No. 4", "county": "Csongrád-Csanád", "region": "Dél-Alföld", "order_index": 57},
    # ── Fejér (4) ─────────────────────────────────────────────────────────────
    {"code": "OEVK-058", "name_hu": "Fejér 1. sz. OEVK (Székesfehérvár 1.)", "name_en": "Fejér Constituency No. 1", "county": "Fejér", "region": "Közép-Dunántúl", "order_index": 58},
    {"code": "OEVK-059", "name_hu": "Fejér 2. sz. OEVK (Székesfehérvár 2.)", "name_en": "Fejér Constituency No. 2", "county": "Fejér", "region": "Közép-Dunántúl", "order_index": 59},
    {"code": "OEVK-060", "name_hu": "Fejér 3. sz. OEVK (Dunaújváros, Adony)", "name_en": "Fejér Constituency No. 3", "county": "Fejér", "region": "Közép-Dunántúl", "order_index": 60},
    {"code": "OEVK-061", "name_hu": "Fejér 4. sz. OEVK (Mór, Bicske)", "name_en": "Fejér Constituency No. 4", "county": "Fejér", "region": "Közép-Dunántúl", "order_index": 61},
    # ── Győr-Moson-Sopron (5) ─────────────────────────────────────────────────
    {"code": "OEVK-062", "name_hu": "Győr-Moson-Sopron 1. sz. OEVK (Győr 1.)", "name_en": "Győr-Moson-Sopron Constituency No. 1", "county": "Győr-Moson-Sopron", "region": "Nyugat-Dunántúl", "order_index": 62},
    {"code": "OEVK-063", "name_hu": "Győr-Moson-Sopron 2. sz. OEVK (Győr 2.)", "name_en": "Győr-Moson-Sopron Constituency No. 2", "county": "Győr-Moson-Sopron", "region": "Nyugat-Dunántúl", "order_index": 63},
    {"code": "OEVK-064", "name_hu": "Győr-Moson-Sopron 3. sz. OEVK (Sopron, Fertőd)", "name_en": "Győr-Moson-Sopron Constituency No. 3", "county": "Győr-Moson-Sopron", "region": "Nyugat-Dunántúl", "order_index": 64},
    {"code": "OEVK-065", "name_hu": "Győr-Moson-Sopron 4. sz. OEVK (Mosonmagyaróvár, Kapuvár)", "name_en": "Győr-Moson-Sopron Constituency No. 4", "county": "Győr-Moson-Sopron", "region": "Nyugat-Dunántúl", "order_index": 65},
    {"code": "OEVK-066", "name_hu": "Győr-Moson-Sopron 5. sz. OEVK (Csorna, Győr agglomeráció)", "name_en": "Győr-Moson-Sopron Constituency No. 5", "county": "Győr-Moson-Sopron", "region": "Nyugat-Dunántúl", "order_index": 66},
    # ── Hajdú-Bihar (6) ───────────────────────────────────────────────────────
    {"code": "OEVK-067", "name_hu": "Hajdú-Bihar 1. sz. OEVK (Debrecen 1.)", "name_en": "Hajdú-Bihar Constituency No. 1", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 67},
    {"code": "OEVK-068", "name_hu": "Hajdú-Bihar 2. sz. OEVK (Debrecen 2.)", "name_en": "Hajdú-Bihar Constituency No. 2", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 68},
    {"code": "OEVK-069", "name_hu": "Hajdú-Bihar 3. sz. OEVK (Debrecen 3.)", "name_en": "Hajdú-Bihar Constituency No. 3", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 69},
    {"code": "OEVK-070", "name_hu": "Hajdú-Bihar 4. sz. OEVK (Hajdúszoboszló, Püspökladány)", "name_en": "Hajdú-Bihar Constituency No. 4", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 70},
    {"code": "OEVK-071", "name_hu": "Hajdú-Bihar 5. sz. OEVK (Nyírbátor, Hajdúnánás vidéke)", "name_en": "Hajdú-Bihar Constituency No. 5", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 71},
    {"code": "OEVK-072", "name_hu": "Hajdú-Bihar 6. sz. OEVK (Berettyóújfalu, Biharkeresztes)", "name_en": "Hajdú-Bihar Constituency No. 6", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 72},
    # ── Heves (3) ─────────────────────────────────────────────────────────────
    {"code": "OEVK-073", "name_hu": "Heves 1. sz. OEVK (Eger 1.)", "name_en": "Heves Constituency No. 1", "county": "Heves", "region": "Észak-Magyarország", "order_index": 73},
    {"code": "OEVK-074", "name_hu": "Heves 2. sz. OEVK (Eger 2., Gyöngyös)", "name_en": "Heves Constituency No. 2", "county": "Heves", "region": "Észak-Magyarország", "order_index": 74},
    {"code": "OEVK-075", "name_hu": "Heves 3. sz. OEVK (Hatvan, Füzesabony)", "name_en": "Heves Constituency No. 3", "county": "Heves", "region": "Észak-Magyarország", "order_index": 75},
    # ── Jász-Nagykun-Szolnok (4) ──────────────────────────────────────────────
    {"code": "OEVK-076", "name_hu": "Jász-Nagykun-Szolnok 1. sz. OEVK (Szolnok 1.)", "name_en": "Jász-Nagykun-Szolnok Constituency No. 1", "county": "Jász-Nagykun-Szolnok", "region": "Észak-Alföld", "order_index": 76},
    {"code": "OEVK-077", "name_hu": "Jász-Nagykun-Szolnok 2. sz. OEVK (Szolnok 2., Jászberény)", "name_en": "Jász-Nagykun-Szolnok Constituency No. 2", "county": "Jász-Nagykun-Szolnok", "region": "Észak-Alföld", "order_index": 77},
    {"code": "OEVK-078", "name_hu": "Jász-Nagykun-Szolnok 3. sz. OEVK (Karcag, Kunhegyes)", "name_en": "Jász-Nagykun-Szolnok Constituency No. 3", "county": "Jász-Nagykun-Szolnok", "region": "Észak-Alföld", "order_index": 78},
    {"code": "OEVK-079", "name_hu": "Jász-Nagykun-Szolnok 4. sz. OEVK (Mezőtúr, Törökszentmiklós)", "name_en": "Jász-Nagykun-Szolnok Constituency No. 4", "county": "Jász-Nagykun-Szolnok", "region": "Észak-Alföld", "order_index": 79},
    # ── Komárom-Esztergom (3) ─────────────────────────────────────────────────
    {"code": "OEVK-080", "name_hu": "Komárom-Esztergom 1. sz. OEVK (Tatabánya, Oroszlány)", "name_en": "Komárom-Esztergom Constituency No. 1", "county": "Komárom-Esztergom", "region": "Közép-Dunántúl", "order_index": 80},
    {"code": "OEVK-081", "name_hu": "Komárom-Esztergom 2. sz. OEVK (Esztergom, Dorog)", "name_en": "Komárom-Esztergom Constituency No. 2", "county": "Komárom-Esztergom", "region": "Közép-Dunántúl", "order_index": 81},
    {"code": "OEVK-082", "name_hu": "Komárom-Esztergom 3. sz. OEVK (Komárom, Tata)", "name_en": "Komárom-Esztergom Constituency No. 3", "county": "Komárom-Esztergom", "region": "Közép-Dunántúl", "order_index": 82},
    # ── Nógrád (2) ────────────────────────────────────────────────────────────
    {"code": "OEVK-083", "name_hu": "Nógrád 1. sz. OEVK (Salgótarján, Pásztó)", "name_en": "Nógrád Constituency No. 1", "county": "Nógrád", "region": "Észak-Magyarország", "order_index": 83},
    {"code": "OEVK-084", "name_hu": "Nógrád 2. sz. OEVK (Balassagyarmat, Rétság)", "name_en": "Nógrád Constituency No. 2", "county": "Nógrád", "region": "Észak-Magyarország", "order_index": 84},
    # ── Somogy (3) ────────────────────────────────────────────────────────────
    {"code": "OEVK-085", "name_hu": "Somogy 1. sz. OEVK (Kaposvár 1.)", "name_en": "Somogy Constituency No. 1", "county": "Somogy", "region": "Dél-Dunántúl", "order_index": 85},
    {"code": "OEVK-086", "name_hu": "Somogy 2. sz. OEVK (Kaposvár 2., Marcali)", "name_en": "Somogy Constituency No. 2", "county": "Somogy", "region": "Dél-Dunántúl", "order_index": 86},
    {"code": "OEVK-087", "name_hu": "Somogy 3. sz. OEVK (Fonyód, Siófok, Balatonboglár)", "name_en": "Somogy Constituency No. 3", "county": "Somogy", "region": "Dél-Dunántúl", "order_index": 87},
    # ── Szabolcs-Szatmár-Bereg (7) ────────────────────────────────────────────
    {"code": "OEVK-088", "name_hu": "Szabolcs 1. sz. OEVK (Nyíregyháza 1.)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 1", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 88},
    {"code": "OEVK-089", "name_hu": "Szabolcs 2. sz. OEVK (Nyíregyháza 2.)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 2", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 89},
    {"code": "OEVK-090", "name_hu": "Szabolcs 3. sz. OEVK (Kisvárda, Fehérgyarmat)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 3", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 90},
    {"code": "OEVK-091", "name_hu": "Szabolcs 4. sz. OEVK (Nyírbátor, Mátészalka)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 4", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 91},
    {"code": "OEVK-092", "name_hu": "Szabolcs 5. sz. OEVK (Vásárosnamény, Záhony)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 5", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 92},
    {"code": "OEVK-093", "name_hu": "Szabolcs 6. sz. OEVK (Tiszavasvári, Kemecse)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 6", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 93},
    {"code": "OEVK-094", "name_hu": "Szabolcs 7. sz. OEVK (Nyíregyháza agglomeráció)", "name_en": "Szabolcs-Szatmár-Bereg Constituency No. 7", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 94},
    # ── Tolna (2) ─────────────────────────────────────────────────────────────
    {"code": "OEVK-095", "name_hu": "Tolna 1. sz. OEVK (Szekszárd, Dombóvár)", "name_en": "Tolna Constituency No. 1", "county": "Tolna", "region": "Dél-Dunántúl", "order_index": 95},
    {"code": "OEVK-096", "name_hu": "Tolna 2. sz. OEVK (Bonyhád, Paks)", "name_en": "Tolna Constituency No. 2", "county": "Tolna", "region": "Dél-Dunántúl", "order_index": 96},
    # ── Vas (3) ───────────────────────────────────────────────────────────────
    {"code": "OEVK-097", "name_hu": "Vas 1. sz. OEVK (Szombathely 1.)", "name_en": "Vas Constituency No. 1", "county": "Vas", "region": "Nyugat-Dunántúl", "order_index": 97},
    {"code": "OEVK-098", "name_hu": "Vas 2. sz. OEVK (Szombathely 2., Körmend)", "name_en": "Vas Constituency No. 2", "county": "Vas", "region": "Nyugat-Dunántúl", "order_index": 98},
    {"code": "OEVK-099", "name_hu": "Vas 3. sz. OEVK (Sárvár, Celldömölk)", "name_en": "Vas Constituency No. 3", "county": "Vas", "region": "Nyugat-Dunántúl", "order_index": 99},
    # ── Veszprém (4) ──────────────────────────────────────────────────────────
    {"code": "OEVK-100", "name_hu": "Veszprém 1. sz. OEVK (Veszprém, Ajka)", "name_en": "Veszprém Constituency No. 1", "county": "Veszprém", "region": "Közép-Dunántúl", "order_index": 100},
    {"code": "OEVK-101", "name_hu": "Veszprém 2. sz. OEVK (Pápa, Zirc)", "name_en": "Veszprém Constituency No. 2", "county": "Veszprém", "region": "Közép-Dunántúl", "order_index": 101},
    {"code": "OEVK-102", "name_hu": "Veszprém 3. sz. OEVK (Balatonalmádi, Balatonfüred)", "name_en": "Veszprém Constituency No. 3", "county": "Veszprém", "region": "Közép-Dunántúl", "order_index": 102},
    {"code": "OEVK-103", "name_hu": "Veszprém 4. sz. OEVK (Tapolca, Sümeg)", "name_en": "Veszprém Constituency No. 4", "county": "Veszprém", "region": "Közép-Dunántúl", "order_index": 103},
    # ── Zala (3) ──────────────────────────────────────────────────────────────
    {"code": "OEVK-104", "name_hu": "Zala 1. sz. OEVK (Zalaegerszeg)", "name_en": "Zala Constituency No. 1", "county": "Zala", "region": "Nyugat-Dunántúl", "order_index": 104},
    {"code": "OEVK-105", "name_hu": "Zala 2. sz. OEVK (Nagykanizsa, Letenye)", "name_en": "Zala Constituency No. 2", "county": "Zala", "region": "Nyugat-Dunántúl", "order_index": 105},
    {"code": "OEVK-106", "name_hu": "Zala 3. sz. OEVK (Keszthely, Hévíz, Zalaszentgrót)", "name_en": "Zala Constituency No. 3", "county": "Zala", "region": "Nyugat-Dunántúl", "order_index": 106},
]

EU_CONSTITUENCIES = [
    {
        "code": "EP-HU",
        "name_hu": "Magyarország (európai parlamenti választókerület)",
        "name_en": "Hungary — European Parliament Constituency",
        "county": "Magyarország",
        "region": "Nemzeti",
        "order_index": 1,
    }
]

MUNICIPAL_CONSTITUENCIES = [
    # Budapest kerületek (large-city system)
    {"code": "MUN-BP-01", "name_hu": "Budapest I. kerület", "name_en": "Budapest District I", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 1},
    {"code": "MUN-BP-02", "name_hu": "Budapest II. kerület", "name_en": "Budapest District II", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 2},
    {"code": "MUN-BP-03", "name_hu": "Budapest III. kerület", "name_en": "Budapest District III", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 3},
    {"code": "MUN-BP-04", "name_hu": "Budapest IV. kerület", "name_en": "Budapest District IV", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 4},
    {"code": "MUN-BP-05", "name_hu": "Budapest V. kerület", "name_en": "Budapest District V", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 5},
    {"code": "MUN-BP-06", "name_hu": "Budapest VI. kerület", "name_en": "Budapest District VI", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 6},
    {"code": "MUN-BP-07", "name_hu": "Budapest VII. kerület", "name_en": "Budapest District VII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 7},
    {"code": "MUN-BP-08", "name_hu": "Budapest VIII. kerület", "name_en": "Budapest District VIII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 8},
    {"code": "MUN-BP-09", "name_hu": "Budapest IX. kerület", "name_en": "Budapest District IX", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 9},
    {"code": "MUN-BP-10", "name_hu": "Budapest X. kerület", "name_en": "Budapest District X", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 10},
    {"code": "MUN-BP-11", "name_hu": "Budapest XI. kerület", "name_en": "Budapest District XI", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 11},
    {"code": "MUN-BP-12", "name_hu": "Budapest XII. kerület", "name_en": "Budapest District XII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 12},
    {"code": "MUN-BP-13", "name_hu": "Budapest XIII. kerület", "name_en": "Budapest District XIII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 13},
    {"code": "MUN-BP-14", "name_hu": "Budapest XIV. kerület", "name_en": "Budapest District XIV", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 14},
    {"code": "MUN-BP-15", "name_hu": "Budapest XV. kerület", "name_en": "Budapest District XV", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 15},
    {"code": "MUN-BP-16", "name_hu": "Budapest XVI. kerület", "name_en": "Budapest District XVI", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 16},
    {"code": "MUN-BP-17", "name_hu": "Budapest XVII. kerület", "name_en": "Budapest District XVII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 17},
    {"code": "MUN-BP-18", "name_hu": "Budapest XVIII. kerület", "name_en": "Budapest District XVIII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 18},
    {"code": "MUN-BP-19", "name_hu": "Budapest XIX. kerület", "name_en": "Budapest District XIX", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 19},
    {"code": "MUN-BP-20", "name_hu": "Budapest XX. kerület", "name_en": "Budapest District XX", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 20},
    {"code": "MUN-BP-21", "name_hu": "Budapest XXI. kerület", "name_en": "Budapest District XXI", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 21},
    {"code": "MUN-BP-22", "name_hu": "Budapest XXII. kerület", "name_en": "Budapest District XXII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 22},
    {"code": "MUN-BP-23", "name_hu": "Budapest XXIII. kerület", "name_en": "Budapest District XXIII", "county": "Budapest", "region": "Közép-Magyarország", "order_index": 23},
    # County seats
    {"code": "MUN-PECS", "name_hu": "Pécs (MJV)", "name_en": "Pécs (City with County Rights)", "county": "Baranya", "region": "Dél-Dunántúl", "order_index": 24},
    {"code": "MUN-MISKOLC", "name_hu": "Miskolc (MJV)", "name_en": "Miskolc (City with County Rights)", "county": "Borsod-Abaúj-Zemplén", "region": "Észak-Magyarország", "order_index": 25},
    {"code": "MUN-DEBRECEN", "name_hu": "Debrecen (MJV)", "name_en": "Debrecen (City with County Rights)", "county": "Hajdú-Bihar", "region": "Észak-Alföld", "order_index": 26},
    {"code": "MUN-GYOR", "name_hu": "Győr (MJV)", "name_en": "Győr (City with County Rights)", "county": "Győr-Moson-Sopron", "region": "Nyugat-Dunántúl", "order_index": 27},
    {"code": "MUN-SZEGED", "name_hu": "Szeged (MJV)", "name_en": "Szeged (City with County Rights)", "county": "Csongrád-Csanád", "region": "Dél-Alföld", "order_index": 28},
    {"code": "MUN-KECSKEMET", "name_hu": "Kecskemét (MJV)", "name_en": "Kecskemét (City with County Rights)", "county": "Bács-Kiskun", "region": "Dél-Alföld", "order_index": 29},
    {"code": "MUN-NYIREGYHAZA", "name_hu": "Nyíregyháza (MJV)", "name_en": "Nyíregyháza (City with County Rights)", "county": "Szabolcs-Szatmár-Bereg", "region": "Észak-Alföld", "order_index": 30},
    {"code": "MUN-SZFVAR", "name_hu": "Székesfehérvár (MJV)", "name_en": "Székesfehérvár (City with County Rights)", "county": "Fejér", "region": "Közép-Dunántúl", "order_index": 31},
    {"code": "MUN-SZOMBATHELY", "name_hu": "Szombathely (MJV)", "name_en": "Szombathely (City with County Rights)", "county": "Vas", "region": "Nyugat-Dunántúl", "order_index": 32},
    {"code": "MUN-SZOLNOK", "name_hu": "Szolnok (MJV)", "name_en": "Szolnok (City with County Rights)", "county": "Jász-Nagykun-Szolnok", "region": "Észak-Alföld", "order_index": 33},
    {"code": "MUN-KAPOSVAR", "name_hu": "Kaposvár (MJV)", "name_en": "Kaposvár (City with County Rights)", "county": "Somogy", "region": "Dél-Dunántúl", "order_index": 34},
    {"code": "MUN-EGER", "name_hu": "Eger (MJV)", "name_en": "Eger (City with County Rights)", "county": "Heves", "region": "Észak-Magyarország", "order_index": 35},
    {"code": "MUN-TATABANYA", "name_hu": "Tatabánya (MJV)", "name_en": "Tatabánya (City with County Rights)", "county": "Komárom-Esztergom", "region": "Közép-Dunántúl", "order_index": 36},
    {"code": "MUN-VESZPREM", "name_hu": "Veszprém (MJV)", "name_en": "Veszprém (City with County Rights)", "county": "Veszprém", "region": "Közép-Dunántúl", "order_index": 37},
    {"code": "MUN-ZALAEGERSZEG", "name_hu": "Zalaegerszeg (MJV)", "name_en": "Zalaegerszeg (City with County Rights)", "county": "Zala", "region": "Nyugat-Dunántúl", "order_index": 38},
    {"code": "MUN-SALG", "name_hu": "Salgótarján (MJV)", "name_en": "Salgótarján (City with County Rights)", "county": "Nógrád", "region": "Észak-Magyarország", "order_index": 39},
    {"code": "MUN-SZEKSZARD", "name_hu": "Szekszárd (MJV)", "name_en": "Szekszárd (City with County Rights)", "county": "Tolna", "region": "Dél-Dunántúl", "order_index": 40},
    {"code": "MUN-BEKESCSABA", "name_hu": "Békéscsaba (MJV)", "name_en": "Békéscsaba (City with County Rights)", "county": "Békés", "region": "Dél-Alföld", "order_index": 41},
]

ALL_CONSTITUENCIES = {
    "PARLIAMENTARY": PARLIAMENTARY_CONSTITUENCIES,
    "EU": EU_CONSTITUENCIES,
    "MUNICIPAL": MUNICIPAL_CONSTITUENCIES,
}
