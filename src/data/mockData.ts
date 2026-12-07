
export const customers = [
  {
    id: 1,
    name: "John Smith",
    phone: "09123456789",
    email: "john@example.com",
    status: "Active",
  },
  {
    id: 2,
    name: "Alice Johnson",
    phone: "09234567890",
    email: "alice@example.com",
    status: "Active",
  },
  {
    id: 3,
    name: "David Wilson",
    phone: "09345678901",
    email: "david@example.com",
    status: "Inactive",
  },
];

export const plans = [
  {
    id: 1,
    name: "Basic",
    duration: 30,
    price: 5000,
    dataLimit: 50,
  },
  {
    id: 2,
    name: "Standard",
    duration: 30,
    price: 10000,
    dataLimit: 100,
  },
  {
    id: 3,
    name: "Premium",
    duration: 90,
    price: 25000,
    dataLimit: 300,
  },
];

export const subscriptions = [
  {
    id: "SUB001",
    customer: "John Smith",
    plan: "Premium",
    startDate: "2026-11-01",
    expiryDate: "2027-01-30",
    status: "Active",
  },
  {
    id: "SUB002",
    customer: "Alice Johnson",
    plan: "Standard",
    startDate: "2026-10-25",
    expiryDate: "2026-11-24",
    status: "Expiring Soon",
  },
  {
    id: "SUB003",
    customer: "David Wilson",
    plan: "Basic",
    startDate: "2026-09-01",
    expiryDate: "2026-10-01",
    status: "Expired",
  },
];

export const payments = [
  {
    id: "PAY001",
    customer: "John Smith",
    amount: 25000,
    method: "KPay",
    date: "2026-11-20",
    status: "Confirmed",
  },
  {
    id: "PAY002",
    customer: "Alice Johnson",
    amount: 10000,
    method: "WavePay",
    date: "2026-11-21",
    status: "Pending",
  },
  {
    id: "PAY003",
    customer: "David Wilson",
    amount: 5000,
    method: "Cash",
    date: "2026-11-18",
    status: "Confirmed",
  },
];

export const accessKeys = [
  {
    id: "KEY001",
    customer: "John Smith",
    outlineId: "1",
    status: "Active",
  },
  {
    id: "KEY002",
    customer: "Alice Johnson",
    outlineId: "2",
    status: "Active",
  },
  {
    id: "KEY003",
    customer: "David Wilson",
    outlineId: "3",
    status: "Revoked",
  },
];
