// All company text lives here, so HR can change it without touching the layout.
// Company facts: www.kipipl.com (home, about and blog pages), read December 2026.
import quarry from './images/quarry.jpg'
import plantYard from './images/plant-yard.jpg'
import excavators from './images/excavators.jpg'
import tipper from './images/tipper.jpg'
import fleet from './images/readymix-fleet.jpg'
import blockMachine from './images/block-machine.jpg'
import conveyor from './images/conveyor.jpg'
import thermal from './images/thermal-plant.jpg'
import farmhouse from './images/farmhouse.jpg'

export const FIGURES = [
  ['1990', 'Year the business began'],
  ['100 acres', 'Mining campus in Chennimalai'],
  ['10 million tons', 'Blue metal reserves'],
  ['150 tons an hour', 'Capacity of our 4-stage sand plant'],
]

export const PLACES = [
  { img: quarry, alt: 'Excavators and tippers working on the floor of the quarry', title: 'The quarry', text: 'Rough stone is cut from our own reserves at Murugantholuvu.' },
  { img: plantYard, alt: 'Aerial view of crushers, conveyors and stockpiles', title: 'Crushing and sand plant', text: 'Four stages turn stone into M-sand, P-sand and aggregates from 6 mm to 53 mm.' },
  { img: fleet, alt: 'A line of Kannan Ready Mix concrete trucks', title: 'Ready mix concrete', text: 'A twin-shaft plant makes grades M10 to M40, with boom pumps for the pour.' },
  { img: blockMachine, alt: 'Control panel and press of the solid block machine', title: 'K Blocks', text: 'An automated line presses 4, 6 and 8 inch solid blocks, tested for strength.' },
  { img: excavators, alt: 'Yellow excavators parked in a row', title: 'Heavy equipment', text: 'Excavators and loaders keep the quarry and yards moving.' },
  { img: tipper, alt: 'Yellow Kannan tipper on the weighbridge', title: 'Weighbridge and delivery', text: 'Loads are weighed on site, then reach Erode within two hours.' },
]

export const LEADERS = [
  ['Chandravathani Govindasamy', 'Managing Director'],
  ['Sowmesh Nithil Govindasamy', 'Executive Director'],
  ['Rohith Nithil Govindasamy', 'Director'],
]

export const ABOUT = [
  'Our Graduate Engineering Trainee (GET) programme turns new graduates into working engineers. You learn inside a running business that quarries stone, makes sand and concrete, and delivers them to building sites.',
  'You get real-world exposure from the start and a strong base in core engineering, with experienced people beside you.',
]
export const LEARN = ['Real-world exposure on a working campus', 'Core engineering knowledge you can use', 'A place to learn, ask questions and grow']

export const WHY = [
  { img: blockMachine, alt: 'Control panel of the solid block machine', title: 'Real-world exposure', text: 'Work with the quarry, crushers, concrete plant and block line, not only with models and slides.' },
  { img: thermal, alt: 'Thermal sand drying and sieving unit', title: 'Core engineering knowledge', text: 'See why machines fail, how concrete gains strength and how heat and sound sieve fine sand.' },
  { img: conveyor, alt: 'Long conveyor carrying sand across the plant', title: 'The right place to learn and grow', text: 'One campus covers mining, materials, machines, logistics, IT and computer vision, so you can find what suits you.' },
]

// DRAFT: HR to confirm the duties and requirements.
export const GET_JOB = {
  summary: 'A GET works with one team at a time, learns how the plant runs and takes on real tasks with guidance.',
  parts: [
    ['What you will do', ['Help run and check plant equipment each day', 'Test sand, concrete and blocks for quality', 'Measure, record and report work on site', 'Help with maintenance, safety and improvement projects']],
    ['What you will learn', ['How stone becomes sand, concrete and blocks', 'How to read site drawings and machine data', 'How to plan work and solve problems on site', 'Safe working habits']],
    ['What you need', ['A diploma or degree in any stream', 'Interest in site work and a willingness to learn', 'Basic computer skills', 'Tamil or English to work with the team']],
  ],
}
export { farmhouse }

// Health insurance and Provident Fund appear in KIPI's own job posts on Indeed. HR to confirm for all roles.
export const BENEFITS = [
  ['Health insurance', 'Listed in our job posts, so a hospital visit is less of a worry.'],
  ['Provident Fund', 'Savings for your future, also listed in our job posts.'],
]

// DRAFT: HR to confirm these steps.
export const HIRING = [
  ['Apply online', 'Fill in the form and keep your Candidate ID.'],
  ['HR review', 'HR checks your profile against the role.'],
  ['Interview', 'If you are shortlisted, HR calls you to fix a time.'],
  ['Offer', 'Selected candidates get the role, pay and joining date in writing.'],
]

export const AREAS = [
  ['Erode district', 'Erode, Perundurai, Gobichettipalayam, Bhavani, Anthiyur, Chennimalai, Modakurichi, Kodumudi, Sivagiri, Arachalur'],
  ['Tiruppur district', 'Tiruppur, Kangeyam, Dharapuram, Uthukuli'],
  ['Namakkal district', 'Tiruchengode, Kumarapalayam'],
]
export const CONTACT = {
  address: ['Kannan Blue Metals', 'Murugantholuvu, Chennimalai', 'Erode District, Tamil Nadu 638051'],
  phones: ['+91 98428 30590', '+91 99425 30590'],
  email: 'info@kipipl.com',
  map: 'https://www.google.com/maps/search/?api=1&query=Kannan+Blue+Metals+Murugantholuvu+Chennimalai+638051',
}
