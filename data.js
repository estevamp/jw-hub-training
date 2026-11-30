// Fictional training data. Nothing here is a real person, account or credential.
(() => {
  'use strict';
  const DEMO_CODE = '428193';
  const ORG_DOMAINS = ['@jwpub.org', '@bethel.jw.org'];
  const COMMON_PASSWORDS = ['password1234', '123456789012', 'qwertyuiop12', 'letmein12345'];
  const PERSON_RECORDS = [
    { id: 'p1', name: 'Caleb Test' },
    { id: 'p2', name: 'Daniel Sample' }
  ];
  const EVENTS = [
    { id: 'intl-2026', name: '2026 International Conventions', status: 'Confirmed' },
    { id: 'example', name: 'Example event', status: 'Pending' }
  ];
  const APPLICATIONS = [
    { code: 'A-2', name: 'Application to Expand Your Theocratic Service', section: 'Expand Your Service', approval: ['secretary'] },
    { code: 'A-19', name: 'Application for Volunteer Program', section: 'Expand Your Service', approval: ['secretary'] },
    { code: 'G-8', name: 'Application to Attend the School for Kingdom Evangelizers', section: 'Expand Your Service', approval: ['secretary', 'co'] },
    { code: 'A-8', name: "Application to Become a Member of the Worldwide Order of Special Full-Time Servants of Jehovah's Witnesses", section: 'Expand Your Service', approval: ['secretary', 'co'] },
    { code: 'CO-152', name: 'Application to Attend an International Convention', section: 'Events', approval: ['secretary'], requiresEvent: true },
    { code: 'CO-5a', name: 'Special Rooming Needs Request', section: 'Rooming', approval: ['secretary'] },
    { code: 'CO-4', name: 'Private Accommodations Offer', section: 'Rooming', approval: ['secretary'] }
  ];
  const CHAPTER_TITLES = {
    1: 'Create account and request access',
    2: 'Secretary approves access',
    3: 'Submit an application',
    4: 'Congregation review',
    5: 'Circuit overseer approval',
    6: 'Summary'
  };
  const CREATE_ACCOUNT_GOAL = "Caleb still doesn't have a jw.org account. Walk to Create Account to set one up for him first.";
  const STATUS_TEXT = {
    submitted: 'Submitted (pending review)',
    waiting_co: 'Waiting for circuit overseer',
    active: 'Active (approved)',
    returned: 'Returned to applicant',
    disapproved: 'Disapproved'
  };
  const ROLE_LABEL = {
    publisher: 'Caleb (Publisher)',
    secretary: 'Secretary (Elder)',
    overseer: 'Circuit overseer',
    helpdesk: 'Help Desk'
  };
  const ROLE_COLOR = {
    publisher: '#d94f8c', secretary: '#c9ced6', overseer: '#3a4150', helpdesk: '#8e5bb5'
  };
  const MEDAL_ROLES = ['publisher', 'secretary', 'overseer', 'helpdesk'];
  const MEDAL_LETTER = { publisher: 'C', secretary: 'S', overseer: 'O', helpdesk: 'H' };

  const ITEMS = {
    code:        { label: `Code ${DEMO_CODE}`, long: 'Confirmation code', icon: 'letter' },
    access:      { label: 'JW Hub access', long: 'JW Hub access (linked to a person record)', icon: 'key' },
    application: { label: 'Application', long: 'Submitted application', icon: 'form' },
    approval:    { label: 'Approval', long: 'Application approval', icon: 'stamp' }
  };
  const ITEM_ORDER = ['code', 'access', 'application', 'approval'];

  const TIPS = [
    'Use a personal email address. Addresses ending in @jwpub.org or @bethel.jw.org are not allowed.',
    'Your password needs 12 to 256 characters. A long passphrase is a good idea.',
    'Did the confirmation code not arrive? It can take several minutes. Check the spam or junk folder too.',
    'After 3 failed logins, the account is locked for up to 30 minutes. More attempts extend the lock.',
    'Congregation features such as My Applications appear only after the secretary links your account to a person record.',
    'CO-152 can only be submitted for a confirmed event.',
    'A-8 and G-8 need the secretary\'s approval first, then the circuit overseer\'s approval.',
    'Once you submit an application, you cannot change it. Contact the Congregation Service Committee.'
  ];
  const WANDERER_TIP_VISIBLE_MS = 8000;
  const WANDERER_TIP_PAUSE_MS = 10000;


  window.TRAINING_DATA = { DEMO_CODE, ORG_DOMAINS, COMMON_PASSWORDS, PERSON_RECORDS, EVENTS, APPLICATIONS, CHAPTER_TITLES, CREATE_ACCOUNT_GOAL, STATUS_TEXT, ROLE_LABEL, ROLE_COLOR, MEDAL_ROLES, MEDAL_LETTER, ITEMS, ITEM_ORDER, TIPS, WANDERER_TIP_VISIBLE_MS, WANDERER_TIP_PAUSE_MS };
})();
