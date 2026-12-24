import type { NewBox } from './boxes';

export interface Trade {
  name: string;
  /** Drawn on 24 by 24 */
  icon: string;
  color: string;
  boxes: NewBox[];
}

const words = (label: string): NewBox => ({ label, kind: 'words' });
const yesno = (label: string): NewBox => ({ label, kind: 'yesno' });
const date = (label: string): NewBox => ({ label, kind: 'date' });
const phone = (label: string): NewBox => ({ label, kind: 'phone' });
const number = (label: string): NewBox => ({ label, kind: 'number' });
const list = (label: string, ...choices: string[]): NewBox => ({ label, kind: 'list', choices });
const kindOfJob = (...choices: string[]) => list('Kind of job', ...choices);
const PROPERTY = list('Property type', 'House', 'Flat', 'Shop', 'Office');
const ACCESS = words('Access notes');

/** The same trades, in the same order, as workfloow.app/industries */
export const TRADES: Trade[] = [
  {
    name: 'Fire & flood restoration',
    icon: 'M12 3.5c4 5 6 7.5 6 10.500a6 6 0 01-12 0c0-3 2-5.500 6-10.500zM9.500 14.500a2.600 2.600 0 002.500 2.600',
    color: '#86E3C4',
    boxes: [kindOfJob('Escape of water', 'Flood', 'Fire and smoke', 'Drying only'), date('Date of damage'), words('Insurance claim number'), words('Insurer or loss adjuster'), phone('Insurer phone'), words('Rooms affected'), number('Drying machines on site')],
  },
  {
    name: 'HVAC',
    icon: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',
    color: '#93C8FF',
    boxes: [kindOfJob('Boiler service', 'Air conditioning', 'Heat pump', 'Breakdown', 'New install'), words('Make and model'), words('Serial number'), date('Last service'), date('Warranty ends'), ACCESS],
  },
  {
    name: 'Electrical',
    icon: 'M13 3.500L5.500 13.500H11L10 20.500l8-10.500h-5.500z',
    color: '#FFC24B',
    boxes: [kindOfJob('EICR inspection', 'Consumer unit', 'PAT testing', 'Fault', 'New work'), PROPERTY, date('Last inspection'), yesno('Certificate needed'), yesno('Power can be turned off'), ACCESS],
  },
  {
    name: 'Plumbing & heating',
    icon: 'M12 3.500c.5 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 01-11 0c0-2 1-3.500 2.200-4.700.3 1.400 1 2.200 1.800 2.500-.3-3 .3-6 1.500-8.300z',
    color: '#A3E635',
    boxes: [kindOfJob('Boiler repair', 'Leak or burst', 'Bathroom', 'Heating install', 'Landlord safety check'), words('Boiler make and model'), date('Last service'), yesno('Water turned off'), phone('Tenant phone'), ACCESS],
  },
  {
    name: 'Property maintenance',
    icon: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
    color: '#CDBBFF',
    boxes: [kindOfJob('Repair', 'Planned work', 'Empty property', 'Damp and mould', 'Lock change'), words('Order number'), words('Tenant name'), phone('Tenant phone'), yesno('We have the keys'), ACCESS],
  },
  {
    name: 'Cleaning',
    icon: 'M12 3.500l1.900 5.600 5.600 1.900-5.600 1.900L12 18.500l-1.900-5.600-5.600-1.900 5.600-1.900zM19 16.500v4M17 18.500h4M5 3.500v3M3.500 5h3',
    color: '#FFB3D1',
    boxes: [kindOfJob('Office', 'Home', 'End of tenancy', 'Deep clean'), list('How often', 'Once', 'Weekly', 'Every 2 weeks', 'Monthly'), number('Number of rooms'), yesno('We bring the supplies'), yesno('We have the keys'), ACCESS],
  },
  {
    name: 'Damp, mould & leak detection',
    icon: 'M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.300 15.300L20.500 20.500M10.500 7.200c1.400 1.700 2.200 2.800 2.200 4a2.200 2.200 0 01-4.400 0c0-1.200.8-2.300 2.200-4z',
    color: '#8FE0F0',
    boxes: [kindOfJob('Damp survey', 'Mould treatment', 'Leak detection'), list('Who reported it', 'Tenant', 'Landlord', 'Agent', 'Owner'), words('Rooms affected'), list('Likely cause', 'Not known yet', 'Condensation', 'Penetrating damp', 'Rising damp', 'Leak'), PROPERTY, phone('Tenant phone')],
  },
  {
    name: 'Roofing',
    icon: 'M3 13L12 5l9 8M6.500 10.500V19h11v-8.500M9.500 7.200V5H7v4.400',
    color: '#FF9F85',
    boxes: [kindOfJob('Repair', 'New roof', 'Flat roof', 'Gutters', 'Chimney', 'Storm damage'), list('Roof type', 'Tiles', 'Slate', 'Flat', 'Metal'), number('Number of floors'), yesno('Leaking now'), yesno('Scaffolding needed'), ACCESS],
  },
  {
    name: 'Pest control',
    icon: 'M12 8c2.800 0 4.500 2.200 4.500 6S14.800 20 12 20s-4.500-2.200-4.500-6S9.200 8 12 8zM9.500 8.500a2.500 2.500 0 015 0M9 4l1.500 2M15 4l-1.500 2M7.500 12L4 10.500M7.500 15H3.800M8.300 17.800L5.500 20M16.500 12l3.500-1.500M16.500 15h3.700M15.700 17.800l2.800 2.200M12 11v9',
    color: '#D9D36B',
    boxes: [kindOfJob('Contract visit', 'Callout', 'Proofing'), list('Pest', 'Rats or mice', 'Wasps', 'Bed bugs', 'Cockroaches', 'Birds', 'Other'), words('Where it was seen'), number('Bait points'), yesno('Children or pets there'), phone('Site contact phone')],
  },
  {
    name: 'Fire & security systems',
    icon: 'M12 3.500l7.500 2.800v5.500c0 4.700-3.200 7.500-7.500 8.700-4.300-1.200-7.500-4-7.500-8.700V6.300zM8.800 12l2.300 2.300 4.200-4.500',
    color: '#FF9385',
    boxes: [kindOfJob('Install', 'Yearly service', 'Fault', 'Survey'), list('System', 'Fire alarm', 'CCTV', 'Intruder alarm', 'Access control', 'Door entry', 'Emergency lighting'), words('Make of the system'), date('Last service'), phone('Site contact phone'), ACCESS],
  },
  {
    name: 'Drainage',
    icon: 'M4 5v5a4 4 0 004 4h5V9H9.500V5zM3 5h7.500M13 7.800v7.400M17 17c1.200 1.500 1.700 2.200 1.700 2.900a1.700 1.700 0 01-3.400 0c0-.700.5-1.400 1.700-2.900zM13 9.500h1.500a3 3 0 013 3V14',
    color: '#B9C7A4',
    boxes: [kindOfJob('Blocked drain', 'Drain jetting', 'CCTV survey', 'Repair'), words('Where the problem is'), yesno('It happened before'), yesno('Room for our van'), yesno('Shared with neighbours'), ACCESS],
  },
  {
    name: 'Something else',
    icon: 'M12 4.500l2.300 4.700 5.200.7-3.800 3.600.9 5.200L12 16.200l-4.600 2.500.9-5.200L4.500 9.900l5.200-.7z',
    color: '#E4E8DF',
    boxes: [words('Order number'), phone('Site contact phone'), PROPERTY, yesno('We have the keys'), words('Parking'), ACCESS],
  },
];
