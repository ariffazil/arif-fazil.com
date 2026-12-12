// AUTO-GENERATED from /root/web-canon/canon/navigation.json (generate-nav-canon.cjs)
// DERIVED — never hand-edit. Edit canon, regenerate.
// F2: this file must match canon exactly. Drift = entropy.
// canon version: 7.5.0 · as_of: 2026-11-29 · trinity: DRAFT_FUTURE

export interface NavItem {
  label: string;
  href: string;
  mode?: 'spa' | 'static' | 'external';
  external?: boolean;
}

export const brand = {
  "label": "ARIF FAZIL",
  "href": "/",
  "creed": "Forged, not given."
} as const;

export const primaryNav: NavItem[] = [
  {
    "label": "Home",
    "href": "/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "About",
    "href": "/about",
    "mode": "spa",
    "external": false
  },
  {
    "label": "Earth",
    "href": "/earth",
    "mode": "spa",
    "external": false
  },
  {
    "label": "Words",
    "href": "/words",
    "mode": "spa",
    "external": false
  },
  {
    "label": "World",
    "href": "/world",
    "mode": "static",
    "external": false
  },
  {
    "label": "Work",
    "href": "/work",
    "mode": "spa",
    "external": false
  }
];

export const secondaryNav: NavItem[] = [
  {
    "label": "Pilot",
    "href": "/pilot/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Origin",
    "href": "/000/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Map",
    "href": "/map/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Tulisan peribadi",
    "href": "/makcikgpt",
    "mode": "spa",
    "external": false
  },
  {
    "label": "World",
    "href": "/world/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "PETRONAS",
    "href": "/propa/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Malaysia",
    "href": "/malaysia/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Politics",
    "href": "/politics/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Signal",
    "href": "/connect/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Organs",
    "href": "/organs/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Institution",
    "href": "/institution/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Vitals",
    "href": "/vitals/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Proof",
    "href": "/999/",
    "mode": "static",
    "external": false
  }
];

export const machineNav: NavItem[] = [
  {
    "label": "llms.txt",
    "href": "/llms.txt",
    "mode": "spa",
    "external": false
  },
  {
    "label": "missions.json",
    "href": "/missions.json",
    "mode": "spa",
    "external": false
  },
  {
    "label": "surfaces.json",
    "href": "/surfaces.json",
    "mode": "spa",
    "external": false
  },
  {
    "label": "webmcp",
    "href": "/.well-known/webmcp.json",
    "mode": "spa",
    "external": false
  },
  {
    "label": "mcp",
    "href": "https://mcp.arif-fazil.com/mcp",
    "mode": "external",
    "external": true
  },
  {
    "label": "did",
    "href": "/.well-known/did.json",
    "mode": "spa",
    "external": false
  },
  {
    "label": "arifOS",
    "href": "https://arifos.arif-fazil.com/",
    "mode": "external",
    "external": true
  },
  {
    "label": "A-FORGE",
    "href": "https://a-forge.arif-fazil.com/",
    "mode": "external",
    "external": true
  },
  {
    "label": "AAA",
    "href": "https://aaa.arif-fazil.com/",
    "mode": "external",
    "external": true
  },
  {
    "label": "GEOX",
    "href": "https://geox.arif-fazil.com",
    "mode": "external",
    "external": true
  },
  {
    "label": "WEALTH",
    "href": "https://wealth.arif-fazil.com",
    "mode": "external",
    "external": true
  },
  {
    "label": "WELL",
    "href": "https://well.arif-fazil.com",
    "mode": "external",
    "external": true
  },
  {
    "label": "arifFlow",
    "href": "https://arifflow.arif-fazil.com/health",
    "mode": "external",
    "external": true
  },
  {
    "label": "Agent contract",
    "href": "/human",
    "mode": "static",
    "external": false
  }
];

/** Trinity is DRAFT — do not render on public shell until status === LIVE */
export const trinityStatus = "DRAFT_FUTURE" as const;
