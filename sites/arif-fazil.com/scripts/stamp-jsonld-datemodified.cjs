// stamp-jsonld-datemodified.cjs — every build stamps the day it was built.
//
// Why: ~50% of the content most cited by answer engines is younger than 13 weeks
// (HERMES research, 2026-11-27). A site whose schema says nothing about freshness
// reads as undated, and undated content loses retrieval weight regardless of quality.
//
// The stamp is a measurement, not a decoration: it is the build date, written by the
// build. A page that has not been rebuilt has not been refreshed — that is the truth
// the field is supposed to carry. Never edit this to a date the build did not run.
const fs = require('fs')
const path = require('path')

const file = path.join(__dirname, '..', 'dist', 'index.html')
const iso = new Date().toISOString().slice(0, 10)

let html = fs.readFileSync(file, 'utf8')
const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
let touched = 0

html = html.replace(re, (whole, body) => {
  let data
  try {
    data = JSON.parse(body)
  } catch {
    return whole
  }

  const stamp = (node) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach(stamp)
    const type = node['@type']
    const types = Array.isArray(type) ? type : [type]
    const dateable = ['Person', 'WebSite', 'ProfilePage', 'AboutPage', 'CollectionPage', 'Article']
    if (types.some((t) => dateable.includes(t))) {
      node.dateModified = iso
      touched += 1
    }
    for (const v of Object.values(node)) stamp(v)
  }
  stamp(data)

  return `<script type="application/ld+json">${JSON.stringify(data, null, 2)}</script>`
})

fs.writeFileSync(file, html)
console.log(`jsonld: dateModified=${iso} stamped on ${touched} node(s)`)