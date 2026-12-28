// Offline tests for the bilingual FAQ library, bulk import helpers,
// bilingual keyword automation, and AI FAQ draft safety.
// Run with `npm run test:messaging`.

import test from "node:test";
import assert from "node:assert/strict";
import {
  STARTER_FAQ_LIBRARY,
  FAQ_LIBRARY_MANUAL_ONLY_SOURCE_KEYS,
} from "../../src/domain/faq/library.ts";
import {
  dedupeFaqImports,
  faqMatchKeys,
  validateFaqImportDraft,
} from "../../src/domain/faq/rules.ts";
import {
  chooseAutomatedReply,
  containsMyanmar,
  faqAnswerForText,
  matchFaq,
} from "../lib/messaging/automation.js";
import {
  buildFaqDraftMessages,
  buildSuggestReplyMessages,
  parseFaqDraftResponse,
} from "../lib/messaging/application/aiPrompts.js";
import { redactSecrets } from "../lib/messaging/domain/aiSafety.js";
import { describeFaqWriteError } from "../../src/application/faq/errors.ts";

function enabledFaqs() {
  return STARTER_FAQ_LIBRARY.map((entry) => ({
    id: entry.sourceKey,
    workspaceId: "default",
    enabled: true,
    ...entry,
  }));
}

function faqByKey(key) {
  const entry = STARTER_FAQ_LIBRARY.find((item) => item.sourceKey === key);
  assert.ok(entry, `missing starter FAQ ${key}`);
  return entry;
}

test("starter library contains all 14 bilingual FAQs with confirmed facts", () => {
  assert.equal(STARTER_FAQ_LIBRARY.length, 14);
  const sourceKeys = new Set();
  for (const entry of STARTER_FAQ_LIBRARY) {
    assert.ok(entry.sourceKey);
    assert.ok(!sourceKeys.has(entry.sourceKey), `duplicate sourceKey ${entry.sourceKey}`);
    sourceKeys.add(entry.sourceKey);
    assert.ok(entry.question.trim().length > 0);
    assert.ok(entry.questionMy.trim().length > 0);
    assert.ok(entry.answer.trim().length > 0);
    assert.ok(entry.answerMy.trim().length > 0);
    assert.ok(entry.category.trim().length > 0);
    assert.ok(entry.keywords.trim().length > 0);
    assert.ok(containsMyanmar(entry.questionMy), `${entry.sourceKey} questionMy lacks Myanmar script`);
    assert.ok(containsMyanmar(entry.answerMy), `${entry.sourceKey} answerMy lacks Myanmar script`);
    assert.equal(validateFaqImportDraft(entry), "");
    assert.doesNotMatch(entry.answer, /ss:\/\/|password\s*[:=]/i);
    assert.doesNotMatch(entry.answerMy, /ss:\/\/|password\s*[:=]/i);
  }

  const packages = faqByKey("vpn-starter-02");
  assert.match(packages.answer, /3,500 MMK/);
  assert.match(packages.answer, /50GB/);
  assert.match(packages.answer, /30 days/);
  assert.match(packages.answer, /Server: Singapore/);
  assert.match(packages.answer, /6,000 MMK/);
  assert.match(packages.answer, /100GB/);
  assert.match(packages.answerMy, /6,000 ကျပ်/);

  const special = faqByKey("vpn-starter-04");
  assert.match(special.answer, /6,000 MMK/);
  assert.match(special.answer, /100GB/);
  assert.doesNotMatch(special.answer, /Singapore/i);
  assert.doesNotMatch(special.answerMy, /Singapore/i);

  const payment = faqByKey("vpn-starter-06");
  assert.match(payment.answer, /KBZPay/);
  assert.match(payment.answer, /WavePay/);
  assert.doesNotMatch(payment.answer, /paypal|binance|bank transfer/i);

  const setup = faqByKey("vpn-starter-10");
  assert.match(setup.answer, /depends on your account configuration/i);
  assert.match(setup.answer, /contact our support team/i);
  assert.doesNotMatch(setup.answer, /openvpn|wireguard|v2ray|clash|shadowrocket|outline/i);
});

test("FAQ 14 is manual-only and can never be auto-sent by keyword automation", () => {
  const faq14 = faqByKey("vpn-starter-14");
  assert.equal(faq14.manualOnly, true);
  assert.ok(FAQ_LIBRARY_MANUAL_ONLY_SOURCE_KEYS.has("vpn-starter-14"));
  assert.notEqual(FAQ_LIBRARY_MANUAL_ONLY_SOURCE_KEYS.has("vpn-starter-08"), true);

  const forbidden = {
    id: "faq-14",
    workspaceId: "default",
    enabled: true,
    question: faq14.question,
    questionMy: faq14.questionMy,
    answer: faq14.answer,
    answerMy: faq14.answerMy,
    category: faq14.category,
    keywords: faq14.keywords,
    sourceKey: faq14.sourceKey,
    manualOnly: true,
  };
  assert.equal(matchFaq("completed", [forbidden]), null);

  // Even if an admin clears manualOnly, the starter source key stays blocked.
  assert.equal(matchFaq("completed", [{ ...forbidden, manualOnly: false }]), null);

  const reply = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "",
      },
    },
    isNewConversation: false,
    text: "completed",
    faqs: enabledFaqs(),
  });
  assert.equal(reply, null);
});

test("English keyword matching returns the approved English answer", () => {
  const reply = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "",
      },
    },
    isNewConversation: false,
    text: "What payment methods do you accept?",
    faqs: enabledFaqs(),
  });
  assert.ok(reply);
  assert.equal(reply.kind, "faq");
  assert.equal(reply.faqSourceKey, "vpn-starter-06");
  assert.equal(reply.language, "en");
  assert.match(reply.text, /KBZPay/);
  assert.match(reply.text, /WavePay/);
  assert.equal(reply.text, faqByKey("vpn-starter-06").answer);
});

test("Myanmar keyword matching returns the approved Myanmar answer", () => {
  const text = "ဘယ်လိုငွေပေးချေမှုနည်းလမ်းတွေ လက်ခံပါသလဲ။";
  const faq06 = enabledFaqs().find((item) => item.sourceKey === "vpn-starter-06");
  const match = matchFaq(text, enabledFaqs());
  assert.equal(match?.sourceKey, "vpn-starter-06");
  assert.equal(faqAnswerForText(faq06, text), faqByKey("vpn-starter-06").answerMy);

  const reply = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "",
      },
    },
    isNewConversation: false,
    text,
    faqs: enabledFaqs(),
  });
  assert.ok(reply);
  assert.equal(reply.faqSourceKey, "vpn-starter-06");
  assert.equal(reply.language, "my");
  assert.match(reply.text, /KBZPay/);
  assert.equal(reply.text, faqByKey("vpn-starter-06").answerMy);
});

test("payment claims never receive verified/delivered claims from FAQ 14", () => {
  const faq08 = enabledFaqs().find((item) => item.sourceKey === "vpn-starter-08");
  const reply = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "",
      },
    },
    isNewConversation: false,
    text: "I have paid",
    faqs: [faq08],
  });
  assert.ok(reply);
  assert.equal(reply.faqSourceKey, "vpn-starter-08");
  assert.match(reply.text, /will be checked/i);
  assert.doesNotMatch(reply.text, /has been verified|delivered successfully/i);

  // A customer saying a purchase is completed must not trigger FAQ 14.
  const completed = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "",
      },
    },
    isNewConversation: false,
    text: "My VPN purchase is completed. Successful order completed.",
    faqs: enabledFaqs(),
  });
  assert.notEqual(completed?.faqSourceKey, "vpn-starter-14");
});

test("unknown VPN app questions route to the setup answer or human handover", () => {
  const withSetup = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "A support agent will assist you.",
      },
    },
    isNewConversation: false,
    text: "Can I use OpenVPN on my phone?",
    faqs: enabledFaqs(),
  });
  assert.ok(withSetup);
  assert.equal(withSetup.kind, "faq");
  assert.equal(withSetup.faqSourceKey, "vpn-starter-10");
  assert.match(withSetup.text, /contact our support team/i);

  const withoutSetup = enabledFaqs().filter((item) => item.sourceKey !== "vpn-starter-10");
  const handover = chooseAutomatedReply({
    settings: {
      automation: {
        faqAutoReplyEnabled: true,
        handoverMessage: "A support agent will assist you.",
      },
    },
    isNewConversation: false,
    text: "Can I use OpenVPN on my phone?",
    faqs: withoutSetup,
  });
  assert.deepEqual(handover, { kind: "handover", text: "A support agent will assist you." });
});

test("bulk import deduplicates starter FAQs and repeated imports", () => {
  assert.equal(dedupeFaqImports([], STARTER_FAQ_LIBRARY).unique.length, 14);
  assert.equal(dedupeFaqImports([], STARTER_FAQ_LIBRARY).skipped.length, 0);

  const secondImport = dedupeFaqImports(STARTER_FAQ_LIBRARY, STARTER_FAQ_LIBRARY);
  assert.equal(secondImport.unique.length, 0);
  assert.equal(secondImport.skipped.length, 14);

  // Existing records created before sourceKey existed are still matched by
  // normalized question + category (case/whitespace-insensitive).
  const existingWithoutSourceKey = STARTER_FAQ_LIBRARY.map((entry) => ({
    question: `  ${entry.question.toUpperCase()}  `,
    category: entry.category.toLowerCase(),
  }));
  const reimport = dedupeFaqImports(existingWithoutSourceKey, STARTER_FAQ_LIBRARY);
  assert.equal(reimport.unique.length, 0);
  assert.equal(reimport.skipped.length, 14);

  // Duplicates inside one pending batch are skipped as well.
  const duplicateBatch = dedupeFaqImports([], [STARTER_FAQ_LIBRARY[0], STARTER_FAQ_LIBRARY[0]]);
  assert.equal(duplicateBatch.unique.length, 1);
  assert.equal(duplicateBatch.skipped.length, 1);

  const keys = faqMatchKeys(STARTER_FAQ_LIBRARY[0]);
  assert.ok(keys.includes("source:vpn-starter-01"));
  assert.ok(keys.some((key) => key.startsWith("question:")));
  assert.ok(keys.some((key) => key.startsWith("question-my:")));
});

test("bulk import validation requires both English and Myanmar content", () => {
  assert.equal(validateFaqImportDraft(STARTER_FAQ_LIBRARY[0]), "");
  assert.match(validateFaqImportDraft({ ...STARTER_FAQ_LIBRARY[0], questionMy: "  " }), /Myanmar question/);
  assert.match(validateFaqImportDraft({ ...STARTER_FAQ_LIBRARY[0], answerMy: "" }), /Myanmar answer/);
  assert.match(validateFaqImportDraft({ ...STARTER_FAQ_LIBRARY[0], question: "" }), /English question/);
  assert.match(validateFaqImportDraft({ ...STARTER_FAQ_LIBRARY[0], answer: "" }), /English answer/);
});

test("write errors are reported clearly without claiming success", () => {
  const permission = describeFaqWriteError({ code: "permission-denied", message: "Missing or insufficient permissions." });
  assert.match(permission, /Permission denied/i);
  assert.match(permission, /No FAQs were saved/i);

  const offline = describeFaqWriteError({ code: "unavailable" });
  assert.match(offline, /temporarily unavailable/i);
  assert.match(offline, /No FAQs were saved/i);

  const generic = describeFaqWriteError(new Error("batch failed"));
  assert.match(generic, /batch failed/);
  assert.match(generic, /No FAQs were saved/i);
});

test("AI FAQ draft prompt uses only confirmed facts and safety constraints", () => {
  const messages = buildFaqDraftMessages({
    topic: "Do you support OpenVPN?",
    category: "Installation Instructions",
  });
  assert.equal(messages[0].role, "system");
  const system = messages[0].content;
  assert.match(system, /Normal package: 3,500 MMK, 50GB, 30 days, server Singapore/);
  assert.match(system, /Special package: 6,000 MMK, 100GB, 30 days; server location is NOT confirmed/);
  assert.match(system, /Payment methods: KBZPay and WavePay/);
  assert.match(system, /Supported VPN applications: NOT confirmed/);
  assert.match(system, /Never state or imply Singapore/);
  assert.match(system, /Never include VPN access keys, ss:\/\/ links/);
  assert.match(system, /manualOnly=true/);
  assert.match(messages[1].content, /Do you support OpenVPN\?/);
});

test("AI prompts redact secrets and exclude manual-only FAQs", () => {
  const messages = buildSuggestReplyMessages({
    contact: { displayName: "Customer" },
    conversation: {
      category: "Technical Support",
      notes: "Customer shared ss://hidden-note-key",
    },
    messages: [
      {
        direction: "incoming",
        text: "Here is my key ss://secret-key@server and password: p@ssw0rd token=abc123",
      },
    ],
    faqs: enabledFaqs(),
    plans: [{ name: "Normal", price: 3500, duration: 30, dataLimit: 50 }],
    settings: { policies: "Never share api_key=sk-secret1234567890" },
  });
  const system = messages[0].content;
  const user = messages[1].content;
  const combined = `${system}\n${user}`;

  assert.ok(!combined.includes("ss://secret-key"));
  assert.ok(!combined.includes("ss://hidden-note-key"));
  assert.ok(!combined.includes("p@ssw0rd"));
  assert.ok(!combined.includes("abc123"));
  assert.ok(!combined.includes("sk-secret1234567890"));
  assert.match(combined, /\[REDACTED VPN LINK\]/);

  // Bilingual FAQ content is available to the AI context.
  assert.match(user, /Q \(MY\):/);
  assert.match(user, /A \(MY\):/);

  // FAQ 14 is manual-only and must never be included in AI prompts, even if
  // an admin clears the manualOnly flag on the record.
  const faq14 = faqByKey("vpn-starter-14");
  assert.ok(!user.includes(faq14.question));
  assert.ok(!user.includes(faq14.questionMy));
  const clearedManualFlag = buildSuggestReplyMessages({
    contact: { displayName: "Customer" },
    conversation: {},
    messages: [],
    faqs: enabledFaqs().map((faq) =>
      faq.sourceKey === "vpn-starter-14" ? { ...faq, manualOnly: false } : faq
    ),
    plans: [],
    settings: {},
  });
  assert.ok(!clearedManualFlag[1].content.includes(faq14.question));

  // A disabled FAQ is also excluded.
  const disabledPrompt = buildSuggestReplyMessages({
    contact: { displayName: "Customer" },
    conversation: {},
    messages: [],
    faqs: enabledFaqs().map((faq) => ({ ...faq, enabled: false })),
    plans: [],
    settings: {},
  });
  assert.match(disabledPrompt[1].content, /No approved FAQs are configured/);
});

test("FAQ draft response parsing enforces bilingual fields and safety flags", () => {
  const valid = parseFaqDraftResponse(
    '```json\n{"question":"What payment methods are accepted?","questionMy":"ဘယ်ငွေပေးချေမှုနည်းလမ်းတွေလက်ခံသလဲ။","answer":"We accept KBZPay and WavePay.","answerMy":"KBZPay နှင့် WavePay လက်ခံပါတယ်။","category":"Payment Methods","keywords":"payment, KBZPay, WavePay","manualOnly":false}\n```'
  );
  assert.equal(valid.question, "What payment methods are accepted?");
  assert.equal(valid.category, "Payment Methods");
  assert.equal(valid.manualOnly, false);

  const flagged = parseFaqDraftResponse(
    JSON.stringify({
      question: "Q",
      questionMy: "မေး",
      answer: "Your payment has been verified and the account was delivered.",
      answerMy: "ဖြေ",
      category: "Payment Methods",
      keywords: "paid",
      manualOnly: false,
    })
  );
  assert.equal(flagged.manualOnly, true);

  assert.throws(
    () =>
      parseFaqDraftResponse(
        JSON.stringify({ question: "Q", answer: "A", category: "General", keywords: "q" })
      ),
    (error) => error?.code === "AI_FAQ_DRAFT_INCOMPLETE"
  );
  assert.throws(
    () => parseFaqDraftResponse("not json"),
    (error) => error?.code === "AI_INVALID_FAQ_DRAFT"
  );

  const sanitized = parseFaqDraftResponse(
    JSON.stringify({
      question: "Q",
      questionMy: "မေး",
      answer: "Use ss://secret-key@server to connect.",
      answerMy: "ဖြေ",
      category: "Installation Instructions",
      keywords: "connect",
      manualOnly: false,
    })
  );
  assert.ok(!sanitized.answer.includes("ss://secret-key"));
  assert.match(sanitized.answer, /\[REDACTED VPN LINK\]/);

  assert.ok(!redactSecrets("password: hunter2").includes("hunter2"));
});
