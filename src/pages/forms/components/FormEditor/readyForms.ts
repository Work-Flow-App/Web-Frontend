import { FormFieldDtoRoleTargetEnum as Who, FormFieldDtoTypeEnum as Kind } from '../../../../services/api';
import { checkedByQuestion, customerQuestions, newQuestion, type Question } from './questions';

export interface ReadyForm {
  id: string;
  name: string;
  about: string;
  questions: () => Question[];
}

// Yes / No questions are worded so that "Yes" is the good answer: a "No" turns the form red
const yes = (text: string, needed = true) => newQuestion({ text, kind: Kind.Boolean, needed });
const short = (text: string, needed = false) => newQuestion({ text, kind: Kind.Text, needed });
const long = (text: string, needed = false) => newQuestion({ text, kind: Kind.TextArea, needed });
const date = (text: string) => newQuestion({ text, kind: Kind.Date, needed: true });
const file = (text: string, needed = false) => newQuestion({ text, kind: Kind.File, needed });
const office = (text: string) => newQuestion({ text, kind: Kind.TextArea, who: Who.Company });

export const READY_FORMS: ReadyForm[] = [
  {
    id: 'risk',
    name: 'Risk assessment',
    about: 'Before work starts',
    questions: () => [...customerQuestions(), office('Work to be done'), date('Date checked'), yes('Is the work area clear?'), yes('Are power, water and gas safe to work near?'), yes('Do you have the right safety gear?'), yes('Are the ladders and tools in good condition?'), yes('Is it safe to start?'), long('What dangers did you find, and what did you do about them?'), file('Photo of the area'), file('Signature', true), checkedByQuestion()],
  },
  {
    id: 'sign-off',
    name: 'Customer sign-off',
    about: 'When the job is done',
    questions: () => [...customerQuestions(), office('Work we did'), date('Date finished'), yes('Is the customer happy with the work?'), yes('Is the area clean and tidy?'), long('Anything left to do?'), file('Photo of the finished work'), short('Name of the person signing', true), file('Customer signature', true), checkedByQuestion()],
  },
  {
    id: 'van',
    name: 'Van check',
    about: 'Once a week',
    questions: () => [date('Date checked'), short('Registration number', true), short('Miles or km on the clock', true), yes('Are the tyres in good condition?'), yes('Do all the lights work?'), yes('Do the brakes feel right?'), yes('Are oil, water and screen wash topped up?'), yes('Is the first aid kit full?'), long('Any damage or problems?'), file('Photo of any damage'), checkedByQuestion()],
  },
  {
    id: 'damage',
    name: 'Damage report',
    about: 'For the insurer',
    questions: () => [...customerQuestions(), date('When did it happen?'), long('What was damaged?', true), long('What caused it?'), yes('Is the area safe now?'), yes('Has the cause been stopped?'), short('Which rooms or areas?'), file('Photo of the damage', true), file('Second photo'), checkedByQuestion()],
  },
  {
    id: 'accident',
    name: 'Accident report',
    about: 'When someone is hurt',
    questions: () => [date('When did it happen?'), short('Where did it happen?', true), short('Who was hurt?', true), long('What happened?', true), long('What was the injury?', true), yes('Was first aid given?'), yes('Is the area safe now?'), short('Who saw it?'), long('How can we stop it happening again?'), file('Photo of the place'), file('Signature', true), checkedByQuestion()],
  },
  {
    id: 'visit',
    name: 'First visit',
    about: 'Before you give a price',
    questions: () => [...customerQuestions(), date('Date of the visit'), long('What does the customer want?', true), long('Sizes and measurements'), long('Materials needed'), short('How long will it take?'), yes('Can you get to the work area easily?'), short('Where can the van park?'), long('Anything to watch out for?'), file('Photo'), file('Second photo'), checkedByQuestion()],
  },
  {
    id: 'tool',
    name: 'Tool check',
    about: 'Before you use a tool',
    questions: () => [date('Date checked'), short('Which tool?', true), short('Tool or serial number'), yes('Is it free of damage?'), yes('Are the cable and plug in good condition?', false), yes('Are the guards in place?', false), yes('Is it safe to use?'), long('Any problems?'), file('Photo of any damage'), checkedByQuestion()],
  },
  {
    id: 'access',
    name: 'Parking and access',
    about: 'Before the first day',
    questions: () => [...customerQuestions(), long('Where can the van park, and is it free?', true), long('How do we get in? Do not write door or alarm codes here.'), short('Who will let us in?'), short('Who do we call on the day?'), long('Pets, children or anything else to know?'), file('Photo of the entrance')],
  },
];
