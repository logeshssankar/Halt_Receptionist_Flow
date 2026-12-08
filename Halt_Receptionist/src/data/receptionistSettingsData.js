export const INITIAL_RECEPTIONIST_SETTINGS = {
   deskProfile: {
      staffName: "Divya K.",
      role: "Front desk",
      staffEmail: "divya@seabreeze.example",
      deskTerminal: "+91 98••• ••412",
      shiftWindow: "Morning Shift (07:00 – 15:30)",
      extensionNumber: "English",
   },
   checkInPreferences: {
      requireGovIdBeforeKey: true,
      autoPromptBalanceAtCheckIn: true,
      defaultIdDocument: "Aadhaar / Passport",
      earlyCheckInGraceMins: "60",
      lateCheckOutGraceMins: "30",
   },
   billingAndReceipts: {
      defaultPaymentMode: "UPI / Card at desk",
      autoPrintRegistrationCard: true,
      sendWhatsappReceipt: true,
      securityDepositDefault: "₹1,000",
      receiptPrinter: "Epson TM-T82III (Front Desk USB)",
   },
   deskAlerts: [
      {
         id: "arrival-due",
         label: "Guest arrival within 30 minutes",
         description: "Highlight upcoming check-ins when room housekeeping is still pending",
         enabled: true,
      },
      {
         id: "balance-due",
         label: "Pay-at-hotel balance reminders",
         description: "Alert at check-in and check-out when room tariff or extras are unpaid",
         enabled: true,
      },
      {
         id: "housekeeping-ready",
         label: "Room cleaned & ready notifications",
         description: "Notify immediately when housekeeping marks a dirty room ready for check-in",
         enabled: true,
      },
      {
         id: "maintenance-block",
         label: "Out-of-service room alerts",
         description: "Show banner when maintenance blocks or reopens a room",
         enabled: false,
      },
      {
         id: "id-pending",
         label: "ID pending reminders",
         description: "Alert when check-in is attempted without a valid government ID document",
         enabled: true,
      },
   ],
};