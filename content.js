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

// Six worlds: six sides of the cube, then six doors. `img` names the still in assets/img and the recording in assets/clips.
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

// Songs from the YouTube channel. `id` is the part of the video address after v=, and names the cover in assets/songs.
export const songs = [
  { id: 'hn9DSp3eXAs', name: 'Bus Mohabbat Tujhse Ki', kind: 'Ghazal' },
  { id: 't_F-eDueui8', name: 'Shiv Ki Ratri Aayi Hai', kind: 'Bhajan' },
  { id: 'o6dvrqapwiA', name: 'Tu Agar Meri', kind: 'Music video, with Arpit Sagar' },
  { id: 'nk7f3WN59LE', name: 'Chidanandarupah', kind: 'Mantra' },
  { id: 'TG6p7C11Wv0', name: 'Meri Jaana', kind: 'Love song' },
  { id: 'wBYZ4c-0npc', name: 'Hey Shiv Shambhu', kind: 'DJ mix' },
  { id: 'TNB4SC3F8jI', name: 'Aawaj', kind: 'Sufi love song' },
  { id: 'cfxr1MdElSA', name: 'Mere Naath', kind: 'Deep bass mix' },
  { id: 'h0oSSIrmFPg', name: 'Subah Subah', kind: 'Piano melody' },
  { id: '26JAy7hdiQ8', name: 'Mahadev, Mere Mahadev', kind: 'Morning bhajan' },
  { id: 'roRw39-kOAk', name: 'Juda Hoke Bhi', kind: 'Sad song' },
  { id: '8dNOC6qEZB8', name: 'Man Bole O Shambhu', kind: 'Shivratri mix' },
]

// The four skill panels. `proof` is the line at the foot of a panel; `big` is an optional figure in front of it.
export const skills = [
  { name: 'Design', tools: ['Figma', 'Sketch', 'Adobe XD', 'Illustrator', 'Photoshop', 'After Effects'], proof: 'One design system behind every ParkEngage app and device.' },
  { name: 'Front end', tools: ['React', 'Angular', 'Tailwind CSS', 'DaisyUI', 'SCSS', 'JavaScript', 'Node.js'], proof: 'Now leading the ParkEngage rebuild on React 19.' },
  { name: 'Research', tools: ['Usability tests', 'A/B tests', 'Hotjar', 'UXCam', 'Google Analytics'], big: '+300%', proof: 'clicks on the buy button, after the TechSaga purchase flow was redesigned.' },
  { name: 'Film', tools: ['Final Cut Pro', 'Logic Pro', 'Motion graphics', 'Video editing'], big: '300+', proof: 'videos on my own YouTube channel.' },
]
export const studies = [
  ['BA Fine Arts', 'CSJM University, Kanpur'],
  ['Master Diploma in 2D and 3D Animation and VFX', 'Animation Academy, Kanpur'],
]

// Earlier work. The cover is assets/early/<img>.webp. `shots` is how many pictures are in the folder assets/early/<img>,
// named 01.webp, 02.webp and so on. `film` links to a YouTube video. `big` makes the card four times the size.
export const early = [
  { img: 'kiosk', name: 'Valet kiosk app', kind: 'Garage desk screens for Icon Parking', shots: 8, big: true },
  { img: 'chotu', name: 'Chotu Khana La', kind: 'Food search and ordering', shots: 5 },
  { img: 'coupon', name: 'Parking coupon app', kind: 'Mobile app', shots: 8 },
  { img: 'cardxchanger', name: 'CardXchanger', kind: 'App and landing page', shots: 5 },
  { img: 'news', name: 'News app', kind: 'Mobile app', shots: 11 },
  { img: 'beaver', name: 'Beaver News', kind: 'iOS and Android app, mascot', shots: 13 },
  { img: 'spacebox', name: 'SpaceBox', kind: 'Storage booking app', shots: 11, big: true },
  { img: 'dictionary', name: 'Dictionary and mirror', kind: 'App interfaces', shots: 9 },
  { img: 'traveloore', name: 'Traveloore', kind: 'Travel network', film: 'PFpT_7XAeq0' },
  { img: 'callerpay', name: 'CallerPay', kind: 'Logo animation and product films', film: '7ek-RuUcZFs' },
  { img: 'sroi', name: 'Stock ROI', kind: 'Product film', film: '5GZQLeiVwc4' },
  { img: 'child', name: 'Child photography', kind: 'Portraits outdoors and at home', shots: 11, big: true },
  { img: 'flower', name: 'Flowers', kind: 'Photography', shots: 5 },
  { img: 'portraits', name: 'Portraits', kind: 'Photography', shots: 5 },
  { img: 'brochure', name: 'Brochures and posters', kind: 'Print', shots: 9 },
  { img: 'elite', name: 'Elite Weddings', kind: 'Event site', shots: 2 },
  { img: 'astha', name: 'Astha City', kind: 'Township billboards', shots: 2 },
  { img: 'techsaga', name: 'TechSaga', kind: 'Promotional design', shots: 2 },
  { img: 'share', name: 'Share Bhaiya', kind: 'Promo film', film: 'sdxUbMJJZTY' },
  { img: 'tie', name: 'Sports conference', kind: 'Event design' },
  { img: 'iframe', name: 'Image Flair', kind: 'Logo animation and films', film: 'tpF-N2CTp3o' },
]

// Profiles in the last scene. Leave an address empty to hide it.
export const profiles = [
  ['LinkedIn', 'https://www.linkedin.com/in/rishig-uiexpert/'],
  ['GitHub', 'https://github.com/Rishi-G'],
  ['YouTube', 'https://www.youtube.com/@hrishiiofficial'],
  ['Facebook', 'https://www.facebook.com/RishiGDesign'],
  ['Spotify', 'https://open.spotify.com/artist/4HShGCBiSujD71vvBd944c'],
  ['Naukri', ''],
]
