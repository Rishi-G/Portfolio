// Everything you can read on the site lives in this file.
// Change a line, commit, and the page updates. See README.md.

export const mvps = [
  { name: 'LotLedger', field: 'Parking', img: 'mvp-parking', bg: '#2b2718', url: 'https://rishi-g.github.io/Product-mvp/#/parking',
    line: 'Runs a paid lot from one screen: a live map of the bays, plate reads at the gate, tickets and the day\'s money.' },
  { name: 'ClaimReady', field: 'Healthcare', img: 'mvp-health', bg: '#0a3d36', url: 'https://rishi-g.github.io/Product-mvp/#/health',
    line: 'Tells a hospital\'s cashless desk which insurance claim needs attention next, and why the bill changed.' },
  { name: 'DueRight', field: 'Fintech', img: 'mvp-fintech', bg: '#701827', url: 'https://rishi-g.github.io/Product-mvp/#/fintech',
    line: 'Shows a small supplier the day the cash runs low, and which late bill to chase first.' },
  { name: 'ProofHire', field: 'Recruitment', img: 'mvp-hiring', bg: '#16224f', url: 'https://rishi-g.github.io/Product-mvp/#/hiring',
    line: 'Hiring on proof of skill. The candidate who has waited longest is always at the top.' },
  { name: 'AnswerCheck', field: 'Marketing', img: 'mvp-marketing', bg: '#4b0f2e', url: 'https://rishi-g.github.io/Product-mvp/#/marketing',
    line: 'Checks what AI assistants tell customers about a local business, then lists the facts to fix.' },
  { name: 'AgentGate', field: 'Project delivery', img: 'mvp-delivery', bg: '#2a1666', url: 'https://rishi-g.github.io/Product-mvp/#/delivery',
    line: 'Approve, limit and stop the AI agents a company runs, with the spend in view.' },
]

// Six worlds, six sides of the cube. Order: front, right, back, left, top, bottom.
export const worlds = [
  { name: 'Robucraft', field: 'Browser game', img: 'robucraft', url: 'https://rishi-g.github.io/Robucraft/', go: 'Play Robucraft',
    line: 'A toy-box universe with racing, platform worlds, a story quest and an AI builder that makes what you type.' },
  { name: 'Barfili Raah', field: 'Open world driving', img: 'barfili', url: 'https://rishi-g.github.io/Open-games/', go: 'Drive Barfili Raah',
    line: 'A snow valley to cross in 24 cars and 11 bikes. Every maker is invented, every surface is made in code.' },
  { name: 'The sunken tomb', field: 'AR and VR', img: 'tomb', url: 'https://rishi-g.github.io/ar-vr-samples/tomb/', go: 'Enter the tomb',
    line: 'Three floors down by lamplight. On an Android phone the well opens in your own floor.' },
  { name: 'Smart city twin', field: 'AR and VR', img: 'city', url: 'https://rishi-g.github.io/ar-vr-samples/city-twin/', go: 'Enter the city',
    line: 'Walk it, drive it, change the hour, or stand the whole city on your table.' },
  { name: 'Cube scan solver', field: 'Phone app', img: 'cube', url: 'https://rishi-g.github.io/cube-scan-solver/', go: 'Solve a cube',
    line: 'Point the camera at six sides of a scrambled cube and follow the 3D arrows, with Hindi voice guidance.' },
  { name: 'Fire safety trainer', field: 'AR and VR', img: 'fire', url: 'https://rishi-g.github.io/ar-vr-samples/safety-vr/', go: 'Start the drill',
    line: 'Raise the alarm, pick the right extinguisher, aim at the base. It counts your mistakes.' },
]

export const roles = [
  { from: '2023', to: 'now', name: 'ParkEngage', as: 'Product lead and principal designer, at OutworX Solutions',
    did: 'Product strategy, system flows, apps, device screens and brand for a touchless parking platform. Now leading its rebuild on React 19 and Tailwind, with one design system for every app and device.' },
  { from: '2018', to: '2023', name: 'Icon Parking Systems', as: 'Lead UI engineer and product architect, at OutworX Solutions',
    did: 'Mobile apps, website, admin portal, POS and device interfaces for a New York parking operator. Revenue grew 25%.' },
  { from: '2016', to: '2018', name: 'OutworX Solutions', as: 'UI lead, Noida',
    did: 'Interface design and front end across client products, from storage booking to valet parking.' },
  { from: '2013', to: '2015', name: 'TechSaga Infosystems', as: 'Senior UX designer, Noida',
    did: 'User research and redesigned purchase flows. Clicks on the buy button rose 300% and marketplace conversion 30%.' },
  { from: '2013', to: '2014', name: 'Elite Biz Associates', as: 'VFX artist and web designer',
    did: 'Wedding and hotel event sites, and outdoor billboard campaigns.' },
  { from: '2011', to: '2013', name: 'Bhrammtech, at SIDBI, IIT Kanpur', as: 'Senior visual artist and department lead',
    did: 'Led the web design department. Travel, banking and healthcare products, plus animated films for two national banks.' },
  { from: '2009', to: '2011', name: 'IIT Kanpur, design department', as: 'Project assistant',
    did: 'Interactive work in Flash and Maya, and a film on fifty years of the institute, shown when the President of India visited.' },
]

// Earlier work. Names and links only, no client artwork.
const old = 'https://rishig.myportfolio.com/'
export const archive = [
  { group: 'Apps and interfaces', items: [
    ['Valet parking kiosk app', '2020', old + 'valet-parking-kiosk-app-for-icon-parking'],
    ['Valet parking app', '2018', old + 'valet-parking-app'],
    ['Parking coupon app', '2018', old + 'mobile-app-design-for-parking-coupon-generation'],
    ['SpaceBox, storage booking', '2018', old + 'spacebox'],
    ['CardXchanger, digital business cards', '2018', old + 'cardxchanger'],
    ['News app', '2018', old + 'news-app'],
    ['Dictionary and mirror apps', '2018', old + 'app-interface-design'],
    ['ImageFlair', '2018', old + 'imageflair'],
  ] },
  { group: 'Web and print', items: [
    ['Traveloore', '2018', old + 'traveloore'],
    ['Chotu Khana La', '2018', old + 'chotu-khana-la'],
    ['Elite Weddings', '2018', old + 'elite-weddings'],
    ['Astha City', '2018', old + 'astha-city'],
    ['TiE Delhi-NCR', '2018', old + 'tie-delhi-ncr'],
    ['Beaver News', '2018', old + 'beaver-news'],
    ['Techsaga', '2018', old + 'techsaga'],
    ['Brochure design', '2018', old + 'brochure-design'],
  ] },
  { group: 'Film and motion', items: [
    ['CallerPay, product tour', '2018', 'https://www.youtube.com/watch?v=7ek-RuUcZFs'],
    ['CallerPay, how it works', '2018', 'https://www.youtube.com/watch?v=tf9gq_if8cM'],
    ['Stock ROI', '2018', 'https://www.youtube.com/watch?v=5GZQLeiVwc4'],
    ['Share Bhaiya', '2018', 'https://www.youtube.com/watch?v=sdxUbMJJZTY'],
  ] },
  { group: 'Photography', items: [
    ['Flowers', '2018', old + 'photography'],
    ['Portraits', '2018', old + 'photography-shots'],
    ['Child photography', '2019', old + 'child-photography'],
  ] },
  { group: 'Code', items: [
    ['Liquid glass UI library', '2025', 'https://github.com/Rishi-G/Liquid-Glass-Framework-'],
    ['Six product MVPs, source', '2026', 'https://github.com/Rishi-G/Product-mvp'],
    ['AR and VR samples, source', '2026', 'https://github.com/Rishi-G/ar-vr-samples'],
  ] },
]
