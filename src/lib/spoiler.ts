// Final Fantasy VII Rebirth spoiler redaction rules.
// Protects late-game Chapter 11–14 twists, alternate-world interludes, secret Ocean &
// Queen's Blood superbosses, Brutal/Legendary VR guest & finale bosses, hidden 3D Brawler
// opponent, and intimate Skywheel date details when spoilerSafe === true, while preserving
// core party companions, open-world regions, Chadley World Intel, Odd Jobs, and Hard Mode rules.
const SPOILER_REPLACEMENTS: readonly [RegExp, string][] = [
  // 3D Brawler & Legendary/Brutal VR secret bouts
  [/\b3D\s+Brawler\s*:\s*Sephiroth\b/gi, '3D Brawler: Hidden Final Opponent'],
  [/\bDefeat\s+Sephiroth\s+in\s+3D\s+Brawler\b/gi, 'Defeat Hidden Final Opponent in 3D Brawler'],
  [/\bSephiroth\s+in\s+3D\s+Brawler\b/gi, 'Hidden Final Opponent in 3D Brawler'],
  [/\bTo\s+Be\s+a\s+Hero\b/gi, 'Legendary VR Bout #9'],
  [/\bBonds\s+of\s+Friendship\b/gi, 'Legendary VR Bout #8'],
  [/\bRulers\s+of\s+the\s+Outer\s+Worlds\b/gi, 'Brutal VR Challenge #6'],
  [/\bVirtual\s+Sephiroth['’]s\b/gi, "Final Brutal VR Boss's"],
  [/\bVirtual\s+Sephiroth\b/gi, 'Final Brutal VR Boss'],
  [/\bOne-Winged\s+Angel\b/gi, 'Final Bonus Sheet Music'],

  // Chapter 14 Finale & Fate Twists
  [/\bSephiroth\s+Reborn['’]s\b/gi, "Chapter 14 Multi-Party Boss's"],
  [/\bSephiroth\s+Reborn\b/gi, 'Chapter 14 Multi-Party Boss'],
  [
    /\bSephiroth\s*\(\s*Forgotten\s+Capital\s*\)/gi,
    'Chapter 14 Final Boss (Final Sanctuary)',
  ],
  [/\bSephiroth['’]s\b/gi, "Final Antagonist's"],
  [/\bSephiroth\b/gi, 'Final Antagonist'],
  [/\bJenova\s+Lifeclinger['’]s\b/gi, "Chapter 14 Phase 1 Boss's"],
  [/\bJenova\s+Lifeclinger\b/gi, 'Chapter 14 Phase 1 Boss'],
  [/\bJenova\s+Emergent['’]s\b/gi, "Chapter 5 Ship Boss's"],
  [/\bJenova\s+Emergent\b/gi, 'Chapter 5 Ship Boss'],
  [/\bBahamut\s+Arisen\s+Whisper['’]s\b/gi, "Chapter 14 Fate Entity's"],
  [/\bBahamut\s+Arisen\s+Whisper\b/gi, 'Chapter 14 Fate Entity'],

  // Secret Ocean & Queen's Blood Superbosses
  [/\bGilgamesh\s+Island\b/gi, 'Secret Ocean Island'],
  [/\bGilgamesh\s+Gardens\b/gi, 'Secret Island Shrine'],
  [/\bGilgamesh['’]s\b/gi, "Secret Ocean Superboss's"],
  [/\bGilgamesh\b/gi, 'Secret Ocean Superboss'],
  [/\bShadowblood\s+Queen['’]s\b/gi, "Final Queen's Blood Challenger's"],
  [/\bShadowblood\s+Queen\b/gi, "Final Queen's Blood Challenger"],

  // Chapter 11–14 Locations, Dungeons & Bosses
  [/\bGalian\s+Beast['’]s\b/gi, "Chapter 11 Manor Boss's"],
  [/\bGalian\s+Beast\b/gi, 'Chapter 11 Manor Boss'],
  [/\bForgotten\s+Specimen\b/gi, 'Ch. 11 Research Facility Boss'],
  [/(?:\bThe\s+)?\bTemple\s+of\s+the\s+Ancients\b/gi, 'Chapter 13 Ancient Dungeon'],
  [/\bAncient\s+Temple\b/gi, 'Ch. 13 Ancient Dungeon'],
  [/\bSleeping\s+Forest\b/gi, 'Ch. 13 Final Forest'],
  [/(?:\bThe\s+)?\bForgotten\s+Capital\b/gi, 'Chapter 14 Final Area'],
  [/(?:\bThe\s+)?\bPlanet['’]s\s+Sanctuary\b/gi, 'Chapter 14 Final Sanctuary'],
  [/(?:\bThe\s+)?\bBlack\s+Materia\b/gi, 'Chapter 13 Ancient Relic'],
  [/\bDemon\s+Gate['’]s\b/gi, "Chapter 13 Finale Boss's"],
  [/\bDemon\s+Gate\b/gi, 'Chapter 13 Finale Boss'],
  [/\bRed\s+Dragon['’]s\b/gi, "Chapter 13 Lava Boss's"],
  [/\bRed\s+Dragon\b/gi, 'Chapter 13 Lava Boss'],
  [/\bElena\s*&\s*Rude\b/gi, 'Ch. 13 Turk Pair'],
  [/\bRude\s*&\s*Reno\b/gi, 'Ch. 13 Turk Pair'],
  [/\bReno\s*&\s*Rude\b/gi, 'Ch. 13 Turk Pair'],
  [/\bTseng\b/gi, 'Senior Turk Commander'],
  [/\bReno\b/gi, 'Senior Turk Operative'],

  // Chapter 12 Gold Saucer Twists & Bosses
  [/\bRufus\s+Shinra\s+Cutout\b/gi, 'Executive Cutout'],
  [/\bRufus\s+Shinra['’]s\b/gi, "Chapter 12 Executive Duelist's"],
  [/\bRufus\s+Shinra\b/gi, 'Chapter 12 Executive Duelist'],
  [/\bRufus['’]s\b/gi, "Chapter 12 Executive Duelist's"],
  [/\bRufus['’](?!\w)/gi, "Chapter 12 Executive Duelist's"],
  [/\bRufus\b/gi, 'Chapter 12 Executive Duelist'],
  [/\bDarkstar['’]s\b/gi, "Executive's Guard Hound's"],
  [/\bDarkstar\b/gi, "Executive's Guard Hound"],
  [/\bDon\s+Corneo\s*(?:&|and)\s*Abzu\b/gi, 'Chapter 12 Arena Ambush'],
  [/\bDon\s+Corneo['’]s\b/gi, "Underworld Boss's"],
  [/\bDon\s+Corneo\b/gi, 'Underworld Boss'],
  [/\bAbzu['’]s\b/gi, "Chapter 12 Arena Beast's"],
  [/\bAbzu\b/gi, 'Chapter 12 Arena Beast'],
  [/\bCait\s+Burglar\b/gi, 'Chapter 12 Keystone Twist'],
  [/\bstolen\s+Keystone\b/gi, 'Chapter 12 Story Relic'],

  // Interludes, Mystery Characters & Fate / Romance Spoilers
  [/\bSkip\s+Zack['’]s\s+Story\b/gi, 'Skip Interlude Segments'],
  [/\bZack\s+Fair['’]s\b/gi, "Interlude Protagonist's"],
  [/\bZack\s+Fair\b/gi, 'Interlude Protagonist'],
  [/\bZack['’]s\b/gi, "Interlude Protagonist's"],
  [/\bZack\b/gi, 'Interlude Protagonist'],
  [/\bBiggs['’]s\b/gi, "Interlude Survivor's"],
  [/\bBiggs['’](?!\w)/gi, "Interlude Survivor's"],
  [/\bBiggs\b/gi, 'Interlude Survivor'],
  [/\bGlenn\s+Lodbrok['’]s\b/gi, "Enigmatic Hooded Envoy's"],
  [/\bGlenn\s+Lodbrok\b/gi, 'Enigmatic Hooded Envoy'],
  [/\bVincent['’]s\b/gi, "Manor Secret Ally's"],
  [/\bVincent\b/gi, 'Manor Secret Ally'],
  [/\bAerith['’]s\s+fate(?:\s+at\s+the\s+Altar)?\b/gi, 'Chapter 14 Altar Climax'],
  [/\bSkywheel\s+Kiss\b/gi, 'Intimate Skywheel Conclusion'],
  [/(?:\bChapter\s+13\s*[:—–-]\s*)?\bWhere\s+Angels\s+Fear\s+to\s+Tread\b/gi, 'Chapter 13: The Northern Voyage'],
  [/(?:\bChapter\s+14\s*[:—–-]\s*)?\bEnd\s+of\s+the\s+World\b/gi, 'Chapter 14: The Finale'],
];

export function redactSpoilers(text: string, spoilerSafe: boolean): string {
  if (!spoilerSafe) return text;
  let out = text;
  for (const [pattern, replacement] of SPOILER_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function cleanSpoilerText(text: string, spoilerSafe: boolean): string {
  return redactSpoilers(text, spoilerSafe);
}

export function safeTitle(
  realTitle: string,
  spoilerSafeTitle: string | undefined,
  spoilerSafe: boolean,
): string {
  if (!spoilerSafe) return realTitle;
  return spoilerSafeTitle ? redactSpoilers(spoilerSafeTitle, true) : redactSpoilers(realTitle, true);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollElementIntoView(el: HTMLElement | null): void {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

export function scrollAndFocusElement(id: string): void {
  if (typeof document === 'undefined' || !id) return;
  scrollElementIntoView(document.getElementById(id));
}
