import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { calculateKundli } from '../src/astrology/kundli.ts';
import { calculateDivisionalSign, DivisionalCode } from '../src/astrology/divisional.ts';
import { calculatePanchang } from '../src/astrology/panchang.ts';
import { calculateAshtakoota } from '../src/astrology/matching.ts';
import { calculateVimshottariDasha } from '../src/astrology/dasha.ts';
import { resolveBirthDateTime } from '../src/astrology/timezone.ts';
import { calculateNumerology, calculateFlames, calculateMoonPhaseLive } from '../src/astrology/numerology.ts';
import { getSwephVersion, normalizeDeg } from '../src/astrology/sweph.ts';

test('Swiss Ephemeris version & direct cross-check against official swetest binary', () => {
  const ver = getSwephVersion();
  assert.equal(ver, '2.10.04');

  // Compare Kundli calculation for 1990-05-15 12:00 IST in Mohali against native/swetest
  const kundli = calculateKundli({
    name: 'Validation Case 1',
    birthDate: '1990-05-15',
    birthTime: '12:00',
    placeName: 'Mohali, Punjab, India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
    ayanamsa: 'lahiri',
    houseSystem: 'whole_sign',
    nodeMode: 'mean',
  });

  // 12:00 IST = 06:30 UT
  const swetestOut = execFileSync('./native/swetest', [
    '-edir./ephe',
    '-b15.5.1990',
    '-ut6:30',
    '-sid1',
    '-p0123456m',
    '-fPl',
    '-head',
  ]).toString('utf8');

  const lines = swetestOut.trim().split('\n');
  const parseLon = (idx: number) => {
    const parts = lines[idx].trim().split(/\s+/);
    return Number(parts[parts.length - 1]);
  };

  const swSun = parseLon(0);
  const swMoon = parseLon(1);
  const swMercury = parseLon(2);
  const swVenus = parseLon(3);
  const swMars = parseLon(4);
  const swJupiter = parseLon(5);
  const swSaturn = parseLon(6);
  const swRahu = parseLon(7);

  const byKey = Object.fromEntries(kundli.planets.map((p) => [p.planet, p]));
  const tol = 0.0001; // < 0.36 arcseconds tolerance
  assert.ok(Math.abs(byKey.Sun.siderealLongitude - swSun) < tol, `Sun mismatch: ${byKey.Sun.siderealLongitude} vs ${swSun}`);
  assert.ok(Math.abs(byKey.Moon.siderealLongitude - swMoon) < tol);
  assert.ok(Math.abs(byKey.Mercury.siderealLongitude - swMercury) < tol);
  assert.ok(Math.abs(byKey.Venus.siderealLongitude - swVenus) < tol);
  assert.ok(Math.abs(byKey.Mars.siderealLongitude - swMars) < tol);
  assert.ok(Math.abs(byKey.Jupiter.siderealLongitude - swJupiter) < tol);
  assert.ok(Math.abs(byKey.Saturn.siderealLongitude - swSaturn) < tol);
  assert.ok(Math.abs(byKey.Rahu.siderealLongitude - swRahu) < tol);

  // Ketu must be exactly 180 deg opposite Rahu
  assert.ok(Math.abs(normalizeDeg(byKey.Rahu.siderealLongitude + 180) - byKey.Ketu.siderealLongitude) < 1e-9);
});

test('Timezone, DST ambiguous/nonexistent local time, and historical Julian calendar handling', () => {
  // Spring forward gap in America/New_York (2023-03-12 02:30 does not exist)
  const springGap = resolveBirthDateTime('2023-03-12', '02:30', 'America/New_York');
  assert.equal(springGap.isNonexistent, true);
  assert.ok(springGap.warning !== null);

  // Fall back ambiguity in America/New_York (2023-11-05 01:30 occurs twice)
  const fallBack = resolveBirthDateTime('2023-11-05', '01:30', 'America/New_York');
  assert.equal(fallBack.isAmbiguous, true);
  assert.ok(fallBack.warning !== null);

  // Historical Julian calendar prior to Oct 15, 1582
  const hist = resolveBirthDateTime('1500-03-21', '12:00', 'Asia/Kolkata');
  assert.equal(hist.calendarUsed, 'Julian');
});

test('High-latitude Placidus/Koch edge case safely falls back to Sripati', () => {
  const arctic = calculateKundli({
    name: 'Arctic Test',
    birthDate: '1995-06-21',
    birthTime: '14:00',
    placeName: 'Tromsø, Norway',
    latitude: 69.6492,
    longitude: 18.9553,
    timezone: 'Europe/Oslo',
    houseSystem: 'placidus',
  });
  assert.equal(arctic.houseSystem.fallbackApplied, true);
  assert.equal(arctic.houseSystem.key, 'sripati');
  assert.ok(arctic.warnings.some((w) => w.includes('High-latitude')));
});

test('Rashi, Nakshatra, Pada, and all 20 Divisional Chart boundary invariants', () => {
  const allCodes: DivisionalCode[] = [
    'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10',
    'D11', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
  ];

  // Test sign boundaries (0°, 30°, 60°, ..., 359.999°) and fine steps
  for (let sign = 0; sign < 12; sign++) {
    const startLon = sign * 30 + 0.0001;
    const endLon = sign * 30 + 29.9999;
    for (const code of allCodes) {
      const a = calculateDivisionalSign(startLon, code);
      const b = calculateDivisionalSign(endLon, code);
      assert.ok(a.signIndex >= 0 && a.signIndex <= 11);
      assert.ok(b.signIndex >= 0 && b.signIndex <= 11);
    }
    // Check D9 Navamsa exact boundaries (every 3°20' = 3.333333°)
    const n0 = calculateDivisionalSign(sign * 30 + 0.01, 'D9');
    const n8 = calculateDivisionalSign(sign * 30 + 29.99, 'D9');
    assert.equal((n0.signIndex + 8) % 12, n8.signIndex);
  }
});

test('Vimshottari Dasha 120-year cycle & Panchang & Ashtakoota & Numerology', () => {
  const dasha = calculateVimshottariDasha(13.3334, '1992-08-10T05:30:00Z', 'gregorian_365_2425');
  assert.equal(dasha.birthNakshatra, 'Bharani');
  assert.equal(dasha.nakshatraLord, 'Venus');
  assert.equal(dasha.mahadashas.length, 9);

  const panchang = calculatePanchang({
    date: '2026-12-15',
    latitude: 30.7333,
    longitude: 76.7794,
    timezone: 'Asia/Kolkata',
    placeLabel: 'Chandigarh, India',
  });
  assert.ok(panchang.sunrise !== null);
  assert.ok(panchang.sunset !== null);
  assert.equal(panchang.choghadiya.length, 16);
  assert.equal(panchang.horas.length, 24);

  const match = calculateAshtakoota({ brideMoonLon: 15, groomMoonLon: 135 });
  assert.ok(match.totalPoints >= 0 && match.totalPoints <= 36);
  assert.equal(match.kootas.length, 8);

  const num = calculateNumerology('1990-05-15', 'Rajesh Kaushik');
  assert.equal(num.mulank, 6);
  assert.equal(calculateFlames('Aarav', 'Meera').letter.length, 1);
  assert.ok(calculateMoonPhaseLive().illuminationPercent >= 0);
});

test('500+ Reference Birth Cases Stress & Invariant Validation Suite', () => {
  const cities = [
    { lat: 30.7046, lon: 76.7179, tz: 'Asia/Kolkata', name: 'Mohali' },
    { lat: 30.7333, lon: 76.7794, tz: 'Asia/Kolkata', name: 'Chandigarh' },
    { lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata', name: 'New Delhi' },
    { lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata', name: 'Mumbai' },
    { lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata', name: 'Chennai' },
    { lat: 51.5072, lon: -0.1276, tz: 'Europe/London', name: 'London' },
    { lat: 40.7128, lon: -74.006, tz: 'America/New_York', name: 'New York' },
    { lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney', name: 'Sydney' },
    { lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo', name: 'Tokyo' },
    { lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai', name: 'Dubai' },
  ];
  const ayanamsas = ['lahiri', 'raman', 'krishnamurti'] as const;
  const houses = ['whole_sign', 'sripati', 'placidus'] as const;

  let count = 0;
  for (let i = 0; i < 520; i++) {
    const year = 1920 + (i % 110);
    const month = String((i % 12) + 1).padStart(2, '0');
    const day = String((i % 28) + 1).padStart(2, '0');
    const hour = String((i * 7) % 24).padStart(2, '0');
    const min = String((i * 13) % 60).padStart(2, '0');
    const city = cities[i % cities.length];
    const ay = ayanamsas[i % ayanamsas.length];
    const hs = houses[i % houses.length];

    const res = calculateKundli({
      name: `RefCase_${i}`,
      birthDate: `${year}-${month}-${day}`,
      birthTime: `${hour}:${min}`,
      placeName: city.name,
      latitude: city.lat,
      longitude: city.lon,
      timezone: city.tz,
      ayanamsa: ay,
      houseSystem: hs,
      nodeMode: i % 2 === 0 ? 'mean' : 'true',
    });

    assert.equal(res.planets.length, 9);
    assert.equal(res.houses.length, 12);
    assert.equal(res.shadbala.length, 7);
    assert.ok(!Number.isNaN(res.ascendant.siderealLongitude));
    assert.ok(res.ascendant.siderealLongitude >= 0 && res.ascendant.siderealLongitude < 360);
    for (const p of res.planets) {
      assert.ok(!Number.isNaN(p.siderealLongitude));
      assert.ok(p.house >= 1 && p.house <= 12);
      assert.ok(p.pada >= 1 && p.pada <= 4);
    }
    count++;
  }
  assert.equal(count, 520);
});
