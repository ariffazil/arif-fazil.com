// AUTO-GENERATED from canon/navigation.json (generate-nav-canon.cjs)
// DERIVED — never hand-edit. Edit canon, regenerate.
// F2: this file must match canon exactly. Drift = entropy.
// canon version: 8.0.0 · as_of: 2026-12-30 · trinity: DRAFT_FUTURE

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

export const ctaNav: NavItem = {
  "label": "Engage",
  "href": "/engage/",
  "mode": "spa",
  "external": false
};

export const primaryNav: NavItem[] = [
  {
    "label": "Home",
    "href": "/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "Earth",
    "href": "/earth/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "World",
    "href": "/world/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Words",
    "href": "/words/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "Work",
    "href": "/work/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "About",
    "href": "/about",
    "mode": "spa",
    "external": false
  }
];

export const secondaryNav: NavItem[] = [
  {
    "label": "MakcikGPT",
    "href": "/world/makcikgpt/",
    "mode": "spa",
    "external": false
  },
  {
    "label": "Evidence",
    "href": "/999/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Observatory",
    "href": "/arifos/",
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
    "label": "Site Map",
    "href": "/map/",
    "mode": "static",
    "external": false
  },
  {
    "label": "Engage",
    "href": "/engage/",
    "mode": "spa",
    "external": false
  }
];

export const machineNav: NavItem[] = [
  {
    "label": "Agent contract",
    "href": "/human/",
    "mode": "static",
    "external": false
  },
  {
    "label": "AAA Cockpit",
    "href": "https://aaa.arif-fazil.com/",
    "mode": "external",
    "external": true
  },
  {
    "label": "MCP Gateway",
    "href": "https://mcp.arif-fazil.com/",
    "mode": "external",
    "external": true
  }
];

/** Trinity is DRAFT — do not render on public shell until status === LIVE */
export const trinityStatus = "DRAFT_FUTURE" as const;
