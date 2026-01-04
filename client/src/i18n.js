import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      // Sidebar
      "dashboard": "Dashboard",
      "inventory": "Inventory",
      "pos": "POS Terminal",
      "history": "Sales History",
      "expenses": "Expenses",
      "stickers": "Barcodes",
      "sign_out": "Sign Out",
      "store_owner": "Store Owner / Admin",

      // Dashboard
      "business_intelligence": "Business Intelligence",
      "real_time_analytics": "Real-time performance analytics for JU Book Shop",
      "daily": "Daily",
      "monthly": "Monthly",
      "total_revenue": "Total Revenue",
      "net_profit": "Net Profit",
      "total_sales": "Total Sales",
      "critical_stock": "Critical Stock",
      "sales_velocity": "Sales Velocity",
      "inventory_status": "Inventory Status",
      "catalog_size": "Catalog Size",
      "titles": "Titles",
      "health_metrics": "Health Metrics",
      "all_stocks_healthy": "All stocks healthy",
      "export_ledger": "Export Ledger (PDF)",
      "market_volume": "Market Volume",
      "top_performers": "Top 5 Performers",
      "sold": "Sold",

      // Inventory
      "active_titles": "Active Titles",
      "add_book": "Add Book",
      "search_catalog": "Search catalog...",
      "filter": "Filter",
      "book_title": "Book Title",
      "current_stock": "Current Stock",
      "selling_price": "Selling Price",
      "actions": "Actions",
      "units": "Units",
      "buying_price": "Buying Price",
      "edit_book": "Edit Book",
      "author": "Author",
      "category": "Category",
      "publisher": "Publisher",
      "supplier": "Supplier",

      // POS
      "checkout_terminal": "Checkout Terminal",
      "basket": "Basket",
      "search_placeholder": "Scan barcode or type title...",
      "clear_all": "Clear All",
      "empty_basket": "Basket is empty",
      "print_receipt": "Print Receipt",
      "items": "Items",
      "grand_total": "Grand Total",
      "complete_sale": "Complete Sale",
      "processing": "Processing...",

      // History
      "complete_transaction_logs": "Complete transaction logs for the shop",
      "transaction_date": "Transaction Date",
      "quantity": "Quantity",
      "sold_by": "Sold By",

      // Expenses
      "total_expenditure": "Total Expenditure",
      "log_expense": "Log Expense",
      "expenditure_trend": "Expenditure Trend",
      "quick_stats": "Quick Stats",
      "logs": "Logs",
      "entries": "Entries",
      "avg_cost": "Avg Cost",
      "recent_logs": "Recent Logs",
      "no_logs": "No expenses recorded yet",
      "expense_title": "Expense Title",
      "amount": "Amount",
      "cancel": "Cancel",

      // Stickers
      "stickers_desc": "Add multiple books to a batch and print all labels at once",
      "print_stickers": "Print {{count}} Stickers",
      "step_1_pick_book": "Step 1: Pick Book",
      "no_books_found": "No books found",
      "selected": "Selected",
      "add_to_batch": "Add to Print Batch",
      "current_batch": "Current Print Batch",
      "empty_batch": "Batch is empty",
      "stickers_lowercase": "Stickers",
      "print_preview": "Print Management Preview",
      "ready_on_sheet": "Labels ready on sheet",
      "empty_batch_hint": "Pick books from the left to start building your sheet",

      // Login
      "welcome_back": "Welcome Back",
      "secure_access": "Secure access to JU Terminal",
      "work_email": "Work Email",
      "master_password": "Master Password",
      "verifying": "Verifying...",
      "initialize_session": "Initialize Session",
      "restricted_access": "Restricted Access • Authorized Personnel Only",
      "login_failed": "Login failed. Please try again.",

      // Ledger (PDF)
      "financial_report_title": "Financial Performance Report",
      "official_voucher": "OFFICIAL VOUCHER",
      "issue_date": "Issue Date",
      "gross_income": "Gross Income",
      "operational_expenses": "Operational Expenses",
      "total_revenue_from_sales": "1. Total Revenue from Sales",
      "cost_of_books": "2. Cost of Books (Calculated from Margin)",
      "shop_operating_expenses": "3. Shop Operating Expenses",
      "final_net_surplus": "Final Net Surplus (Profit)",
      "recent_sales_audit": "Recent Sales Audit (Last 50 Records)",
      "expense_audit_records": "Expense Audit Records",
      "date": "Date",
      "item_description": "Item Description",
      "qty": "Qty",
      "inventory_manager": "Inventory Manager",
      "chief_executive": "Chief Executive / Owner",
      "verified_report_footer": "Electronically Verified Finance Report • JU Book Shop System"
    }
  },
  bn: {
    translation: {
      // Sidebar
      "dashboard": "ড্যাশবোর্ড",
      "inventory": "ইনভেন্টরি",
      "pos": "পিওএস টার্মিনাল",
      "history": "বিক্রয় ইতিহাস",
      "expenses": "খরচসমূহ",
      "stickers": "বারকোড",
      "sign_out": "লগ আউট",
      "store_owner": "দোকান মালিক / এডমিন",

      // Dashboard
      "business_intelligence": "ব্যবসা বিশ্লেষণ",
      "real_time_analytics": "জেইউ বুক শপের রিয়েল-টাইম পারফরম্যান্স বিশ্লেষণ",
      "daily": "দৈনিক",
      "monthly": "মাসিক",
      "total_revenue": "মোট আয়",
      "net_profit": "নিট লাভ",
      "total_sales": "মোট বিক্রয়",
      "critical_stock": "সংকটপূর্ণ স্টক",
      "sales_velocity": "বিক্রয় গতি",
      "inventory_status": "ইনভেন্টরি অবস্থা",
      "catalog_size": "ক্যাটালগ আকার",
      "titles": "বই",
      "health_metrics": "স্বাস্থ্য পরিমাপ",
      "all_stocks_healthy": "সব স্টক ঠিক আছে",
      "export_ledger": "লেজার এক্সপোর্ট (PDF)",
      "market_volume": "বাজার আয়তন",
      "top_performers": "সেরা ৫ পারফর্মার",
      "sold": "বিক্রিত",

      // Inventory
      "active_titles": "সক্রিয় বই",
      "add_book": "নতুন বই যোগ করুন",
      "search_catalog": "ক্যাটালগ খুঁজুন...",
      "filter": "ফিল্টার",
      "book_title": "বইয়ের শিরোনাম",
      "current_stock": "বর্তমান স্টক",
      "selling_price": "বিক্রয় মূল্য",
      "actions": "অ্যাকশন",
      "units": "টি",
      "buying_price": "ক্রয় মূল্য",
      "edit_book": "বই সম্পাদনা করুন",
      "author": "লেখক",
      "category": "বিভাগ",
      "publisher": "প্রকাশক",
      "supplier": "সরবরাহকারী",

      // POS
      "checkout_terminal": "চেকআউট টার্মিনাল",
      "basket": "ঝুড়ি",
      "search_placeholder": "বারকোড স্ক্যান করুন বা শিরোনাম লিখুন...",
      "clear_all": "সব মুছুন",
      "empty_basket": "ঝুড়ি খালি",
      "print_receipt": "রশিদ প্রিন্ট করুন",
      "items": "আইটেম",
      "grand_total": "মোট টাকা",
      "complete_sale": "বিক্রয় সম্পন্ন করুন",
      "processing": "প্রক্রিয়াকরণ হচ্ছে...",

      // History
      "complete_transaction_logs": "দোকানের সম্পূর্ণ লেনদেন লগ",
      "transaction_date": "লেনদেনের তারিখ",
      "quantity": "পরিমাণ",
      "sold_by": "বিক্রেতা",

      // Expenses
      "total_expenditure": "মোট খরচ",
      "log_expense": "খরচ নথিভুক্ত করুন",
      "expenditure_trend": "ব্যয়ের প্রবণতা",
      "quick_stats": "সংক্ষিপ্ত তথ্য",
      "logs": "লগ",
      "entries": "এন্ট্রি",
      "avg_cost": "গড় খরচ",
      "recent_logs": "সাম্প্রতিক লগ",
      "no_logs": "এখনও কোনো খরচ নথিভুক্ত করা হয়নি",
      "expense_title": "খরচের নাম",
      "amount": "পরিমাণ",
      "cancel": "বাতিল",

      // Stickers
      "stickers_desc": "একই সাথে ব্যাচে একাধিক বই যোগ করুন এবং সব লেবেল প্রিন্ট করুন",
      "print_stickers": "{{count}} টি স্টিকার প্রিন্ট করুন",
      "step_1_pick_book": "ধাপ ১: বই নির্বাচন করুন",
      "no_books_found": "কোনো বই পাওয়া যায়নি",
      "selected": "নির্বাচিত",
      "add_to_batch": "প্রিন্ট ব্যাচে যোগ করুন",
      "current_batch": "বর্তমান প্রিন্ট ব্যাচ",
      "empty_batch": "ব্যাচ খালি",
      "stickers_lowercase": "স্টিকার",
      "print_preview": "প্রিন্ট ম্যানেজমেন্ট প্রিভিউ",
      "ready_on_sheet": "লেবেল শীটে প্রস্তুত",
      "empty_batch_hint": "আপনার শীট তৈরি শুরু করতে বাম দিক থেকে বই বেছে নিন",

      // Login
      "welcome_back": "স্বাগত",
      "secure_access": "জেইউ টার্মিনাল নিরাপদে অ্যাক্সেস করুন",
      "work_email": "কাজের ইমেইল",
      "master_password": "মাস্টার পাসওয়ার্ড",
      "verifying": "যাচাই করা হচ্ছে...",
      "initialize_session": "সেশন শুরু করুন",
      "restricted_access": "সীমিত অ্যাক্সেস • শুধুমাত্র অনুমোদিত কর্মী",
      "login_failed": "লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",

      // Ledger (PDF)
      "financial_report_title": "আর্থিক পারফরম্যান্স রিপোর্ট",
      "official_voucher": "অফিসিয়াল ভাউচার",
      "issue_date": "ইস্যু তারিখ",
      "gross_income": "মোট আয়",
      "operational_expenses": "অপারেশনাল খরচ",
      "total_revenue_from_sales": "১. বিক্রয় থেকে মোট আয়",
      "cost_of_books": "২. বইয়ের খরচ (মার্জিন থেকে গণনা করা)",
      "shop_operating_expenses": "৩. দোকান পরিচালনা খরচ",
      "final_net_surplus": "চূড়ান্ত নিট উদ্বৃত্ত (লাভ)",
      "recent_sales_audit": "সাম্প্রতিক বিক্রয় নিরীক্ষা (শেষ ৫০টি রেকর্ড)",
      "expense_audit_records": "খরচ নিরীক্ষা রেকর্ড",
      "date": "তারিখ",
      "item_description": "আইটেমের বিবরণ",
      "qty": "পরিমাণ",
      "inventory_manager": "ইনভেন্টরি ম্যানেজার",
      "chief_executive": "প্রধান নির্বাহী / মালিক",
      "verified_report_footer": "ইলেকট্রনিকভাবে যাচাইকৃত অর্থ রিপোর্ট • জেইউ বুক শপ সিস্টেম"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
