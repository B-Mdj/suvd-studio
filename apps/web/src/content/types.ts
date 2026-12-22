import type { ManagedAppointment, ServiceCategory } from "@suvd/shared";

/** A heading with one italic phrase. Spaces around it belong to `before` and `after`. */
export interface Emphasised {
  before: string;
  em: string;
  after: string;
}

export interface CommonText {
  /** {price} */
  priceFrom: string;
  /** {count} */
  minutes: string;
  categories: Record<ServiceCategory, string>;
  /** Sunday first, as Date#getUTCDay. */
  weekdays: readonly string[];
}

/** Each `photo` is alt text. */
export interface HomeText {
  nav: { label: string; services: string; team: string; book: string };
  language: string;
  bookShort: string;
  bookLong: string;
  hero: { eyebrow: string; heading: Emphasised; body: string; photo: string; caption: string };
  /** {percent} in `note` */
  services: { heading: Emphasised; note: string; photo: string; book: string };
  team: { heading: Emphasised; body: string };
  visit: {
    heading: Emphasised;
    photo: string;
    demoAddress: string;
    closed: string;
    call: string;
  };
  footer: { manage: string; demo: string; madeBy: string };
}

export interface BookingText {
  title: string;
  close: string;
  stepsLabel: string;
  /** {current} {total} {name} */
  stepCount: string;
  stepDone: string;
  stepCurrent: string;
  steps: { service: string; stylist: string; time: string; details: string; deposit: string };
  actions: { next: string; back: string; retry: string; pay: string; paying: string };
  service: { heading: Emphasised };
  /** {service} in `body` */
  stylist: { heading: Emphasised; body: string; any: string; anyRole: string };
  time: {
    heading: Emphasised;
    dayGroup: string;
    timeGroup: string;
    chooseDay: string;
    today: string;
    closed: string;
    free: string;
    selected: string;
    taken: string;
    loading: string;
    none: string;
    failed: string;
    weekdaysShort: readonly string[];
    months: readonly string[];
    /** {month} {day} {weekday} */
    longDate: string;
  };
  details: {
    heading: Emphasised;
    body: string;
    held: string;
    name: string;
    phone: string;
    phonePlaceholder: string;
    note: string;
    optional: string;
    notePlaceholder: string;
    errors: {
      nameRequired: string;
      nameLength: string;
      phoneRequired: string;
      phoneInvalid: string;
    };
  };
  /** {percent} in `body` and `deposit` */
  deposit: {
    heading: Emphasised;
    body: string;
    service: string;
    stylist: string;
    when: string;
    duration: string;
    total: string;
    deposit: string;
    balance: string;
    /** {hours} */
    refund: string;
  };
  qpay: {
    subtitle: string;
    cancel: string;
    qrLabel: string;
    scan: string;
    waiting: string;
    trouble: string;
    demo: string;
    /** {amount} {reference} in `body` */
    results: Record<"paid" | "late" | "cancelled", { heading: Emphasised; body: string }>;
    view: string;
    newTime: string;
  };
  confirmed: {
    heading: Emphasised;
    /** {name} */
    thanks: string;
    paidDeposit: string;
    reference: string;
    manage: string;
    home: string;
    again: string;
  };
  notices: Record<"slotTaken" | "timeInvalid" | "rateLimited" | "network" | "server", string>;
}

/** The page where customers look up and cancel a booking. */
export interface ManageText {
  title: string;
  heading: Emphasised;
  body: string;
  reference: string;
  referencePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  errors: { reference: string; phone: string };
  find: string;
  finding: string;
  details: Emphasised;
  status: string;
  statuses: Record<ManagedAppointment["status"], string>;
  /** What happened, or would happen on cancelling. {amount} {hours} */
  messages: Record<
    "refundable" | "kept" | "unpaid" | "started" | "expired" | "refunded" | "refundDue",
    string
  > & { cancelledKept: string; cancelledUnpaid: string };
  cancel: string;
  confirm: string;
  confirmYes: string;
  confirmNo: string;
  cancelling: string;
  another: string;
  failures: Record<"notFound" | "cannotCancel" | "rateLimited" | "network" | "server", string>;
}

export interface Dictionary {
  meta: { title: string; description: string };
  common: CommonText;
  home: HomeText;
  booking: BookingText;
  manage: ManageText;
}
