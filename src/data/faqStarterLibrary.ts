// Approved bilingual VPN FAQ starter library.
// Content mirrors `vpn-bilingual-faq-library-skill.md` (14 entries) with
// message-ready formatting (Markdown bold markers removed, line breaks kept).
// Imported entries are always saved disabled and require admin approval.

export interface StarterFaq {
  sourceKey: string;
  number: string;
  question: string;
  questionMy: string;
  answer: string;
  answerMy: string;
  category: string;
  keywords: string;
  manualOnly?: boolean;
}

export const FAQ_CATEGORY_HINTS = [
  "General",
  "VPN Plans and Pricing",
  "How to Purchase",
  "Supported Devices",
  "Installation Instructions",
  "Payment Methods",
  "Subscription Renewal",
  "Connection Troubleshooting",
];

export const STARTER_FAQ_LIBRARY: StarterFaq[] = [
  {
    sourceKey: "vpn-starter-01",
    number: "01",
    category: "General",
    question: "Hello, welcome to our VPN service!",
    questionMy: "မင်္ဂလာပါ။ ကျွန်ုပ်တို့၏ VPN ဝန်ဆောင်မှုမှ ကြိုဆိုပါတယ်။",
    answer: `Hello! 👋 Welcome to our VPN service.

How can we help you today?

1. View VPN Packages
2. Package Prices
3. How to Purchase
4. Payment Methods
5. Setup & Technical Support

Please type a number or tell us what you need.`,
    answerMy: `မင်္ဂလာပါ။ 👋 ကျွန်ုပ်တို့၏ VPN ဝန်ဆောင်မှုကို အသုံးပြုရန် စိတ်ဝင်စားတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။

ဘယ်အကြောင်းအရာကို သိရှိလိုပါသလဲ။

1. VPN Package များကြည့်ရန်
2. Package ဈေးနှုန်းများ
3. ဝယ်ယူနည်း
4. ငွေပေးချေမှုနည်းလမ်းများ
5. VPN အသုံးပြုနည်းနှင့် အကူအညီ

နံပါတ်တစ်ခု ရိုက်ထည့်နိုင်သလို သိလိုသည့်အကြောင်းအရာကိုလည်း မေးမြန်းနိုင်ပါတယ်။`,
    keywords: "hello, hi, start, welcome, မင်္ဂလာပါ, စတင်",
  },
  {
    sourceKey: "vpn-starter-02",
    number: "02",
    category: "VPN Plans and Pricing",
    question: "What VPN packages are available?",
    questionMy: "ဘယ်လို VPN Package တွေ ရနိုင်ပါသလဲ။",
    answer: `We currently offer two VPN packages:

🇸🇬 Normal Package
- Price: 3,500 MMK
- Data: 50GB
- Validity: 30 days
- Server: Singapore

⭐ Special Package
- Price: 6,000 MMK
- Data: 100GB
- Validity: 30 days

Both packages are valid for 30 days. Please contact our support team if you need more information.`,
    answerMy: `လက်ရှိမှာ VPN Package နှစ်မျိုး ရရှိနိုင်ပါတယ်။

🇸🇬 Normal Package
- ဈေးနှုန်း: 3,500 ကျပ်
- Data: 50GB
- သက်တမ်း: 30 ရက်
- Server: Singapore

⭐ Special Package
- ဈေးနှုန်း: 6,000 ကျပ်
- Data: 100GB
- သက်တမ်း: 30 ရက်

Package နှစ်မျိုးလုံး၏ သက်တမ်းမှာ ရက် ၃၀ ဖြစ်ပါတယ်။ အသေးစိတ်သိရှိလိုပါက Support Team ကို ဆက်သွယ်မေးမြန်းနိုင်ပါတယ်။`,
    keywords: "packages, available, plans, package list, package ဘာတွေရှိ, ပက်ကေ့ချ်",
  },
  {
    sourceKey: "vpn-starter-03",
    number: "03",
    category: "VPN Plans and Pricing",
    question: "Tell me about the Normal Package.",
    questionMy: "Normal Package အကြောင်း အသေးစိတ်သိချင်ပါတယ်။",
    answer: `Our Normal Package includes:

- Price: 3,500 MMK
- Data: 50GB
- Validity: 30 days
- Server: Singapore

Would you like to purchase this package?`,
    answerMy: `Normal Package မှာ အောက်ပါအချက်များ ပါဝင်ပါတယ်။

- ဈေးနှုန်း: 3,500 ကျပ်
- Data: 50GB
- သက်တမ်း: ရက် ၃၀
- Server: Singapore

ဒီ Package ကို ဝယ်ယူချင်ပါသလား။`,
    keywords: "normal, normal package, 3500, 50gb, normal ဈေးနှုန်း",
  },
  {
    sourceKey: "vpn-starter-04",
    number: "04",
    category: "VPN Plans and Pricing",
    question: "Tell me about the Special Package.",
    questionMy: "Special Package အကြောင်း အသေးစိတ်သိချင်ပါတယ်။",
    answer: `Our Special Package includes:

- Price: 6,000 MMK
- Data: 100GB
- Validity: 30 days

Would you like to purchase this package?`,
    answerMy: `Special Package မှာ အောက်ပါအချက်များ ပါဝင်ပါတယ်။

- ဈေးနှုန်း: 6,000 ကျပ်
- Data: 100GB
- သက်တမ်း: ရက် ၃၀

ဒီ Package ကို ဝယ်ယူချင်ပါသလား။`,
    keywords: "special, special package, 6000, 100gb, special ဈေးနှုန်း",
  },
  {
    sourceKey: "vpn-starter-05",
    number: "05",
    category: "How to Purchase",
    question: "How can I purchase a VPN package?",
    questionMy: "VPN Package ကို ဘယ်လိုဝယ်ယူရမလဲ။",
    answer: `Purchasing is simple:

1. Choose your preferred package.
2. Confirm the package and price.
3. Pay using KBZPay or WavePay.
4. Follow the payment instructions.
5. Once your payment is verified, your VPN account will be delivered automatically.

Please make sure you select the correct package before paying.`,
    answerMy: `VPN Package ဝယ်ယူရန် အောက်ပါအဆင့်များအတိုင်း လုပ်ဆောင်နိုင်ပါတယ်။

1. ဝယ်ယူလိုသည့် Package ကို ရွေးချယ်ပါ။
2. Package နှင့် ဈေးနှုန်းကို အတည်ပြုပါ။
3. KBZPay သို့မဟုတ် WavePay ဖြင့် ငွေပေးချေပါ။
4. ငွေပေးချေမှုဆိုင်ရာ ညွှန်ကြားချက်များကို လိုက်နာပါ။
5. ငွေပေးချေမှု အတည်ပြုပြီးပါက VPN Account ကို အလိုအလျောက် ပေးပို့ပေးပါမယ်။

ငွေမလွှဲမီ မှန်ကန်သော Package ကို ရွေးချယ်ထားကြောင်း စစ်ဆေးပေးပါ။`,
    keywords: "buy, purchase, order, how to buy, ဝယ်ယူ, ဘယ်လိုဝယ်",
  },
  {
    sourceKey: "vpn-starter-06",
    number: "06",
    category: "Payment Methods",
    question: "What payment methods do you accept?",
    questionMy: "ဘယ်လိုငွေပေးချေမှုနည်းလမ်းတွေ လက်ခံပါသလဲ။",
    answer: `We currently accept:

- KBZPay
- WavePay

Please follow the payment instructions provided during checkout. Always verify the recipient details before transferring money.`,
    answerMy: `လက်ရှိ လက်ခံထားသော ငွေပေးချေမှုနည်းလမ်းများမှာ -

- KBZPay
- WavePay

Checkout ပြုလုပ်သည့်အချိန်တွင် ဖော်ပြပေးထားသော ငွေပေးချေမှု ညွှန်ကြားချက်များကို လိုက်နာပေးပါ။ ငွေလွှဲမီ လက်ခံသူအချက်အလက်များကို သေချာစစ်ဆေးပေးပါ။`,
    keywords: "payment, KBZPay, WavePay, pay, ငွေလွှဲ, ငွေပေးချေ",
  },
  {
    sourceKey: "vpn-starter-07",
    number: "07",
    category: "Payment Methods",
    question: "Where can I find the payment account details?",
    questionMy: "ငွေလွှဲရန် Account အချက်အလက်တွေ ဘယ်မှာကြည့်ရမလဲ။",
    answer: `You will receive the payment instructions during checkout.

Please use only the official payment details displayed by our system. If you cannot see the payment details, contact our support team before transferring money.`,
    answerMy: `Checkout ပြုလုပ်သည့်အချိန်တွင် ငွေလွှဲရန် လိုအပ်သော အချက်အလက်များကို ဖော်ပြပေးပါမယ်။

ကျွန်ုပ်တို့၏ System မှ ဖော်ပြပေးထားသော တရားဝင်ငွေလက်ခံအချက်အလက်များကိုသာ အသုံးပြုပေးပါ။ ငွေလွှဲရန် အချက်အလက်များ မမြင်ရပါက ငွေမလွှဲမီ Support Team ကို ဆက်သွယ်ပေးပါ။`,
    keywords: "payment account, account number, payment details, ငွေလွှဲအကောင့်, account နံပါတ်",
  },
  {
    sourceKey: "vpn-starter-08",
    number: "08",
    category: "Payment Methods",
    question: "I have completed the payment. What should I do next?",
    questionMy: "ငွေလွှဲပြီးပါပြီ။ နောက်ထပ်ဘာလုပ်ရမလဲ။",
    answer: `Thank you! We have received your payment information.

Your payment will be checked by our system. Once the payment is successfully verified, your VPN account will be delivered automatically.

Please wait for the confirmation message.`,
    answerMy: `ငွေပေးချေမှု အချက်အလက်ပေးပို့ထားသည့်အတွက် ကျေးဇူးတင်ပါတယ်။

သင့်ငွေပေးချေမှုကို ကျွန်ုပ်တို့၏ System မှ စစ်ဆေးပေးပါမယ်။ ငွေပေးချေမှု အောင်မြင်ကြောင်း အတည်ပြုပြီးပါက VPN Account ကို အလိုအလျောက် ပေးပို့ပေးပါမယ်။

အတည်ပြုချက် Message ကို စောင့်ဆိုင်းပေးပါ။`,
    keywords: "paid, payment sent, payment done, transferred, ငွေလွှဲပြီး, ငွေပေးပြီး",
  },
  {
    sourceKey: "vpn-starter-09",
    number: "09",
    category: "How to Purchase",
    question: "When will I receive my VPN account?",
    questionMy: "VPN Account ကို ဘယ်အချိန်ရရှိမလဲ။",
    answer: `Your VPN account will be delivered automatically after your payment has been successfully verified.

Please check this chat for your account delivery message.

If you have completed payment but have not received your account, contact our support team.`,
    answerMy: `ငွေပေးချေမှု အောင်မြင်ကြောင်း အတည်ပြုပြီးပါက VPN Account ကို အလိုအလျောက် ပေးပို့ပေးပါမယ်။

Account ပေးပို့သည့် Message ကို ဒီ Chat ထဲမှာ စစ်ဆေးပေးပါ။

ငွေပေးချေပြီးသော်လည်း Account မရရှိသေးပါက Support Team ကို ဆက်သွယ်ပေးပါ။`,
    keywords: "account delivery, receive account, where is my account, account မရသေး, account ပို့",
  },
  {
    sourceKey: "vpn-starter-10",
    number: "10",
    category: "Installation Instructions",
    question: "How do I connect to the VPN?",
    questionMy: "VPN ကို ဘယ်လိုချိတ်ဆက်အသုံးပြုရမလဲ။",
    answer: `After receiving your VPN account, please follow the setup instructions included with your account.

The supported VPN application depends on your account configuration. If you are unsure which application to install or how to import your configuration, contact our support team.`,
    answerMy: `VPN Account ရရှိပြီးပါက Account နှင့်အတူ ပေးပို့ထားသော အသုံးပြုနည်းလမ်းညွှန်ချက်များကို လိုက်နာပေးပါ။

အသုံးပြုရမည့် VPN Application သည် သင့် Account Configuration ပေါ်မူတည်ပါတယ်။ ဘယ် Application ကို Install လုပ်ရမည်၊ Configuration ကို ဘယ်လိုထည့်သွင်းရမည် မသိပါက Support Team ကို ဆက်သွယ်ပေးပါ။`,
    keywords: "setup, connect, installation, app, VPN အသုံးပြုနည်း, ချိတ်ဆက်နည်း",
  },
  {
    sourceKey: "vpn-starter-11",
    number: "11",
    category: "Connection Troubleshooting",
    question: "My VPN is not connecting. What should I do?",
    questionMy: "VPN ချိတ်ဆက်လို့မရပါ။ ဘာလုပ်ရမလဲ။",
    answer: `Please try these basic steps:

1. Check that your internet connection is working.
2. Close and reopen your VPN application.
3. Check that your VPN account configuration is entered correctly.
4. Try connecting again.

If the problem continues, send us a screenshot of the error message. Our support team will help you.`,
    answerMy: `အောက်ပါအဆင့်များကို စမ်းကြည့်ပေးပါ။

1. Internet Connection အလုပ်လုပ်နေကြောင်း စစ်ဆေးပါ။
2. VPN Application ကို ပိတ်ပြီး ပြန်ဖွင့်ပါ။
3. VPN Account Configuration မှန်ကန်စွာ ထည့်သွင်းထားကြောင်း စစ်ဆေးပါ။
4. VPN ကို ပြန်လည်ချိတ်ဆက်ကြည့်ပါ။

အဆင်မပြေသေးပါက Error Message Screenshot ကို ပေးပို့ပေးပါ။ Support Team မှ ကူညီပေးပါမယ်။`,
    keywords: "not working, connection problem, cannot connect, error, VPN မရ, ချိတ်မရ",
  },
  {
    sourceKey: "vpn-starter-12",
    number: "12",
    category: "General",
    question: "I want to talk to a real person.",
    questionMy: "လူကိုယ်တိုင်နဲ့ ဆက်သွယ်မေးမြန်းချင်ပါတယ်။",
    answer: `Of course! Our support team can help you.

Please describe your issue or send your order information. Our team will review your request and assist you.`,
    answerMy: `ရပါတယ်။ ကျွန်ုပ်တို့၏ Support Team မှ ကူညီပေးပါမယ်။

သင့်ပြဿနာအကြောင်း သို့မဟုတ် Order အချက်အလက်များကို ပေးပို့ပေးပါ။ Support Team မှ စစ်ဆေးပြီး ပြန်လည်ကူညီပေးပါမယ်။`,
    keywords: "human, agent, support, customer service, admin, လူနဲ့ပြောချင်, အကူအညီ",
  },
  {
    sourceKey: "vpn-starter-13",
    number: "13",
    category: "Subscription Renewal",
    question: "How can I renew my VPN subscription?",
    questionMy: "VPN သက်တမ်းကို ဘယ်လိုထပ်တိုးရမလဲ။",
    answer: `You can renew your VPN subscription by purchasing a new package.

Please contact our support team or follow the renewal instructions in your account notification.`,
    answerMy: `VPN သက်တမ်းထပ်တိုးရန် Package အသစ်တစ်ခုကို ဝယ်ယူနိုင်ပါတယ်။

Renewal ပြုလုပ်ရန် Support Team ကို ဆက်သွယ်မေးမြန်းနိုင်သလို Account Notification ထဲရှိ ညွှန်ကြားချက်များကိုလည်း လိုက်နာနိုင်ပါတယ်။`,
    keywords: "renew, renewal, extend, expired, သက်တမ်းတိုး, သက်တမ်းကုန်",
  },
  {
    sourceKey: "vpn-starter-14",
    number: "14",
    category: "How to Purchase",
    question: "My VPN purchase is completed. What happens next?",
    questionMy: "VPN ဝယ်ယူမှု ပြီးဆုံးပါပြီ။ နောက်ထပ်ဘာလုပ်ရမလဲ။",
    answer: `Thank you for your purchase! 🎉

Your payment has been verified and your VPN account has been delivered successfully.

Please check your account details and follow the setup instructions to start using your VPN.

We appreciate your support!`,
    answerMy: `VPN ဝယ်ယူအားပေးသည့်အတွက် ကျေးဇူးအများကြီးတင်ပါတယ်။ 🎉

သင့်ငွေပေးချေမှုကို အတည်ပြုပြီးဖြစ်ကာ VPN Account ကို အောင်မြင်စွာ ပေးပို့ပြီးပါပြီ။

Account အချက်အလက်များကို စစ်ဆေးပြီး VPN အသုံးပြုရန် လမ်းညွှန်ချက်များကို လိုက်နာပေးပါ။

ကျွန်ုပ်တို့၏ ဝန်ဆောင်မှုကို အားပေးသည့်အတွက် ကျေးဇူးတင်ပါတယ်။`,
    keywords: "completed, successful, order completed, checkout complete, ဝယ်ယူပြီး, အောင်မြင်",
    // Only after trusted payment verification + successful provisioning/delivery.
    manualOnly: true,
  },
];

export const FAQ_LIBRARY_MANUAL_ONLY_SOURCE_KEYS = new Set(["vpn-starter-14"]);
