export const objectConfig = {
  Account: {
    label: 'Accounts',
    fields: [
      { name: 'Name', label: 'Name', type: 'text', required: true },
      { name: 'Industry', label: 'Industry', type: 'text' },
      { name: 'Phone', label: 'Phone', type: 'tel' },
      { name: 'Website', label: 'Website', type: 'url' },
      { name: 'Description', label: 'Description', type: 'textarea' }
    ]
  },
  Opportunity: {
    label: 'Opportunities',
    fields: [
      { name: 'Name', label: 'Name', type: 'text', required: true },
      { name: 'Amount', label: 'Amount', type: 'number' },
      { name: 'StageName', label: 'Stage', type: 'text', required: true },
      { name: 'CloseDate', label: 'Close Date', type: 'date', required: true },
      { name: 'Description', label: 'Description', type: 'textarea' }
    ]
  },
  Lead: {
    label: 'Leads',
    fields: [
      { name: 'FirstName', label: 'First Name', type: 'text' },
      { name: 'LastName', label: 'Last Name', type: 'text', required: true },
      { name: 'Company', label: 'Company', type: 'text', required: true },
      { name: 'Email', label: 'Email', type: 'email' },
      { name: 'Phone', label: 'Phone', type: 'tel' },
      { name: 'Status', label: 'Status', type: 'text' }
    ]
  },
  Contact: {
    label: 'Contacts',
    fields: [
      { name: 'FirstName', label: 'First Name', type: 'text' },
      { name: 'LastName', label: 'Last Name', type: 'text', required: true },
      { name: 'Email', label: 'Email', type: 'email' },
      { name: 'Phone', label: 'Phone', type: 'tel' },
      { name: 'Title', label: 'Title', type: 'text' },
      { name: 'Department', label: 'Department', type: 'text' }
    ]
  },
  Case: {
    label: 'Cases',
    fields: [
      { name: 'Subject', label: 'Subject', type: 'text', required: true },
      { name: 'Status', label: 'Status', type: 'text' },
      { name: 'Priority', label: 'Priority', type: 'text' },
      { name: 'Origin', label: 'Origin', type: 'text' },
      { name: 'Description', label: 'Description', type: 'textarea' }
    ]
  }
};

export const objectNames = Object.keys(objectConfig);
