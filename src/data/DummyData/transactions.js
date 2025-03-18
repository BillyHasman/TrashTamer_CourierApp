export const transactions = [
  {
    id: '1',
    title: 'Pickup John Doe Waste',
    description: 'There are 5 of waste',
    status: 'onProgress',
    user: {
      fullName: 'John Doe',
      address: '123 Main St, City, Country',
      phoneNumber: '+1234567890',
    },
    details: [
      {
        id: '1-1',
        category: 'Plastic',
        quantity: 2,
        price: 10000,
        description: 'Plastic bottles and containers',
      },
      {
        id: '1-2',
        category: 'Paper',
        quantity: 1,
        price: 5000,
        description: 'Newspapers and magazines',
      },
      {
        id: '1-3',
        category: 'Glass',
        quantity: 1,
        price: 5000,
        description: 'Glass bottles',
      },
      {
        id: '1-4',
        category: 'Metal',
        quantity: 1,
        price: 5000,
        description: 'Aluminum cans',
      },
    ],
  },
  {
    id: '2',
    title: 'Pickup Jane Smith Waste',
    description: 'There are 3 of waste',
    status: 'onProgress',
    user: {
      fullName: 'Jane Smith',
      address: '456 Oak St, City, Country',
      phoneNumber: '+0987654321',
    },
    details: [
      {
        id: '2-1',
        category: 'Plastic',
        quantity: 1,
        price: 5000,
        description: 'Plastic containers',
      },
      {
        id: '2-2',
        category: 'Paper',
        quantity: 1,
        price: 5000,
        description: 'Cardboard boxes',
      },
      {
        id: '2-3',
        category: 'Metal',
        quantity: 1,
        price: 5000,
        description: 'Metal cans',
      },
    ],
  },
  {
    id: '3',
    title: 'Pickup Robert Johnson Waste',
    description: 'There are 2 of waste',
    status: 'onProgress',
    user: {
      fullName: 'Robert Johnson',
      address: '789 Pine St, City, Country',
      phoneNumber: '+1122334455',
    },
    details: [
      {
        id: '3-1',
        category: 'Glass',
        quantity: 1,
        price: 5000,
        description: 'Glass bottles and jars',
      },
      {
        id: '3-2',
        category: 'Paper',
        quantity: 1,
        price: 5000,
        description: 'Office paper',
      },
    ],
  },
]
