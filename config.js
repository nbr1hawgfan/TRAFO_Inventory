/* The only file that changes per customer app.
   Labels, the 4x6 tag layout and which tabs show live in Supabase (cust_app_customers.v3 for TRAFO). See README. */
window.APP_CONFIG = {
  customer: "TRAFO",                         // WMS customer code (must exist in cust_app_customers)
  title: "Trane Technologies Inventory",     // header + browser tab
  shortTitle: "Trane Inventory",             // home-screen icon label
  account: "Trane Technologies",             // shown under the title
  fileBase: "Trane",                         // Excel / PDF file names start with this
  api: "https://tjivcqxnkftujceumdtx.supabase.co/functions/v1/customer-app-v3",
  syncLateMin: 30,                           // "sync is late" after this many minutes (inventory syncs every 15)
  weather: { lat: 35.3859, lon: -94.3985, place: "Fort Smith" },
  hints: {
    find: "LWH ID, item #, Customer ID, INV receipt, lot, Bill-To Ref, bay...",
    tips: 'Paste a list of LWH IDs, INV receipts or item #s to look them all up at once. Try <code>item:</code>, <code>lot:</code>, <code>ref:</code> or <code>bay:E0*</code>.',
    filters: '<strong>Field filters:</strong> <code>item:</code> <code>desc:</code> <code>lot:</code> <code>ref:</code> (Bill-To Ref) <code>bay:</code> <code>ctrl:</code> (LWH ID) <code>rcv:</code> (INV receipt) <code>cust:</code> (Customer ID)'
  }
};
