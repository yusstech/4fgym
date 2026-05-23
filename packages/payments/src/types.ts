export type PaystackInitResponse = {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
};

export type PaystackEvent = {
  event: string;
  data: {
    reference?: string;
    status?: string;
    amount?: number;
    customer?: { email?: string };
    plan?: { plan_code?: string };
    subscription_code?: string;
    [key: string]: unknown;
  };
};
