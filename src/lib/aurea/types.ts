export type Plan = {
  id: string;
  name: string;
  priceFcfa: number;
  dailyRewardFcfa: number;
  durationDays: number;
  blurb: string;
  sortOrder: number;
  active: boolean;
};

export type Hotel = {
  id: number;
  name: string;
  city: string;
  country: string;
  description: string;
  imageUrl: string;
  active: boolean;
};

export type TodayHotel = Hotel & {
  stars: number | null;
  comment: string | null;
};

export type ActivePlan = {
  planId: string;
  name: string;
  dailyRewardFcfa: number;
  priceFcfa: number;
  startsOn: string;
  endsOn: string;
  daysLeft: number;
  method: string;
};

export type Profile = {
  userId: string;
  displayName: string;
  email: string;
  photoUrl: string | null;
  country: string;
  role: "user" | "admin";
  balanceFcfa: number;
  memberSince: string;
};

export type ReferralSummary = {
  code: string;
  referredCount: number;
  earnedFcfa: number;
};

export type Notif = {
  id: number;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type Badge = {
  id: string;
  name: string;
  detail: string;
  earned: boolean;
};

export type BankTransferDetails = {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  country: string;
};

export type HomeData = {
  profile: Profile;
  plan: ActivePlan | null;
  today: string;
  hotels: TodayHotel[];
  ratedCount: number;
  rewardFcfa: number | null;
  plans: Plan[];
  notifications: Notif[];
  unread: number;
  minWithdrawal: number;
  bankTransferDetails: BankTransferDetails | null;
  badges: Badge[];
  streak: number;
  totals: { ratings: number; earnedFcfa: number };
};

export type LandingData = {
  today: string;
  plans: Plan[];
  hotels: Hotel[];
};

export type HistoryItem = {
  id: number;
  day: string;
  stars: number;
  comment: string | null;
  hotelName: string;
  city: string;
  country: string;
  imageUrl: string;
};

export type WalletData = {
  balanceFcfa: number;
  minWithdrawal: number;
  approvedWithdrawalCount: number;
  referredCount: number;
  rewards: { id: number; day: string; amountFcfa: number }[];
  withdrawals: {
    id: number;
    amountFcfa: number;
    method: string;
    destination: string;
    status: string;
    note: string | null;
    createdAt: string;
  }[];
  subscriptions: {
    id: number;
    planName: string;
    amountFcfa: number;
    method: string;
    status: string;
    startsOn: string;
    endsOn: string;
    createdAt: string;
  }[];
};

export type RateResult = {
  granted: boolean;
  rewardFcfa: number | null;
  ratedCount: number;
};

export type PurchaseResult = {
  planName: string;
  status: "pending";
};

export type AdminOverview = {
  users: number;
  hotels: number;
  ratings: number;
  rewardsPaid: number;
  pendingWithdrawals: number;
  activeSubs: number;
  series: { day: string; ratings: number }[];
  planMix: { name: string; count: number }[];
};

export type AdminUser = {
  userId: string;
  displayName: string;
  email: string;
  country: string;
  role: "user" | "admin";
  banned: boolean;
  balanceFcfa: number;
  planName: string | null;
  planEnds: string | null;
};

export type AdminWithdrawal = {
  id: number;
  userId: string;
  displayName: string;
  email: string;
  amountFcfa: number;
  method: string;
  destination: string;
  status: string;
  note: string | null;
  createdAt: string;
};

export type AdminSubscription = {
  id: number;
  displayName: string;
  email: string;
  planName: string;
  amountFcfa: number;
  method: string;
  status: string;
  startsOn: string;
  endsOn: string;
  paymentProof: string | null;
};

export type AdminFinance = {
  minWithdrawal: number;
  bankTransferDetails: BankTransferDetails | null;
  plans: Plan[];
  withdrawals: AdminWithdrawal[];
  subscriptions: AdminSubscription[];
};

export type AdminRating = {
  id: number;
  day: string;
  stars: number;
  comment: string | null;
  hotelName: string;
  displayName: string;
  email: string;
};

export type LineupData = {
  today: string;
  selectedIds: number[];
  hotels: Hotel[];
};
