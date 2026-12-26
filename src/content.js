// All company text lives here, so HR can change it without touching the layout.
// Company facts: www.kipipl.com (home, about and blog pages), read December 2026.
import quarry from './images/quarry.jpg'
import plantYard from './images/plant-yard.jpg'
import excavators from './images/excavators.jpg'
import tipper from './images/tipper.jpg'
import fleet from './images/readymix-fleet.jpg'
import blockMachine from './images/block-machine.jpg'
import blockTruck from './images/block-truck.jpg'
import thermal from './images/thermal-plant.jpg'
import conveyor from './images/conveyor.jpg'
import crusher from './images/crusher.jpg'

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

export const INNOVATIONS = [
  { img: crusher, alt: 'Stones in the feeder of a jaw crusher', title: 'Computer vision on the jaw crusher', text: 'Cameras and AI watch the feeder in real time, so fewer people have to step in.' },
  { img: conveyor, alt: 'Long conveyor carrying sand across the plant', title: 'Electric M-sand conveyor', text: 'It moves sand across the campus with less diesel and less manual handling.' },
  { img: thermal, alt: 'Thermal sand drying and sieving unit', title: 'Thermal and sonic sieving', text: 'Heat and sound produce very fine, dry sand for tile work.' },
]

export const LEADERS = [
  ['Chandravathani Govindasamy', 'Managing Director'],
  ['Sowmesh Nithil Govindasamy', 'Executive Director'],
  ['Rohith Nithil Govindasamy', 'Director'],
]

// DRAFT: HR to confirm the duties for each department before launch.
export const JOBS = {
  'Civil Engineering': { sum: 'Concrete quality, block testing and site work', do: ['Check concrete grades and block strength before dispatch', 'Coordinate pours with customer sites', 'Measure stock and quantities across the yards'], fit: 'Concrete technology, material testing, AutoCAD' },
  'Mechanical Engineering': { sum: 'Crushers, conveyors and heavy equipment', do: ['Plan maintenance for crushers, screens and conveyors', 'Find the cause of breakdowns and reduce downtime', 'Look after excavators, loaders and mixer trucks'], fit: 'Machine maintenance, hydraulics, reading drawings' },
  ECE: { sum: 'Sensors, cameras and plant monitoring', do: ['Install and test sensors and cameras on plant equipment', 'Keep signals and communication links reliable', 'Support the automation projects'], fit: 'Embedded systems, instrumentation, networking' },
  EEE: { sum: 'Motors, drives and plant power', do: ['Maintain motors, drives and control panels', 'Monitor power use across the campus', 'Support electric conveyors and equipment'], fit: 'Motor drives, PLC basics, electrical safety' },
  'Computer Science': { sum: 'Computer vision, AI and plant software', do: ['Build and improve computer vision for the plant', 'Turn plant data into useful reports', 'Develop tools used by the operations team'], fit: 'Python, computer vision, databases' },
  'Information Technology': { sum: 'Business systems, networks and support', do: ['Run the systems for orders, weighing and stock', 'Keep networks and computers secure and working', 'Help staff use company software'], fit: 'Networking, databases, user support' },
  'Biomedical Engineering': { sum: 'Instruments, measurement and workplace health', do: ['Support calibration of measuring instruments', 'Help with monitoring that keeps people safe at work', 'Apply sensor skills to plant projects'], fit: 'Instrumentation, sensors, data recording' },
  'Other Departments': { sum: 'Accounts, HR, sales, stores and more', do: ['Tell us your field in the form', 'HR will match your profile with the right team'], fit: 'Any background that helps a growing company' },
}

// Health insurance and Provident Fund appear in KIPI's own job posts on Indeed. HR to confirm for all roles.
export const BENEFITS = [
  ['Health insurance', 'Listed in our job posts, so a hospital visit is less of a worry.'],
  ['Provident Fund', 'Savings for your future, also listed in our job posts.'],
  ['Work on real machines', 'The quarry, crushers, concrete plant and block line are all on hand to learn from.'],
  ['A part in new technology', 'Computer vision, automation and electric equipment are already in use here.'],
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
export { blockTruck }
