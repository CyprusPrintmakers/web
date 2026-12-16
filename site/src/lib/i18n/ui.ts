import type { Locale } from './locales'

const en = {
  'nav.members': 'MEMBERS',
  'nav.projects': 'PROJECTS',
  'nav.news': 'NEWS',
  'nav.about': 'ABOUT',
  'nav.contact': 'CONTACT',
  'nav.menu': 'Menu',

  current: 'CURRENT',
  'home.newsLabel': 'NEWS',

  'home.skip': 'Skip intro',
  'home.description':
    'Cyprus Printmakers Association in Nicosia — member artists, workshops, exhibitions and a projects archive.',
  'about.description':
    'The Cyprus Printmakers Association and its Model Printmaking Workshop in Nicosia: history, partners and committee.',
  'contact.description':
    'Find the Cyprus Printmakers Association in Pallouriotissa, Nicosia — address, opening hours, phone and email.',

  'language.en': 'EN',
  'language.el': 'ΕΛ',
  'language.label': 'Language',
  'theme.toggle': 'Dark mode',

  'a11y.skipToContent': 'Skip to content',
  'footer.privacy': 'Privacy policy',
  'footer.designCredit': 'Visual design by',
  'footer.codeCredit': 'Code & web by',

  'contact.visit': 'Visit',
  'contact.hours': 'Hours',
  'contact.write': 'Write',


  'members.heading': 'Members',
  'members.committee': 'Committee',
  'members.committeeLong': 'Executive Committee Members',
  'members.search': 'Search members',
  'members.countOne': '{n} member',
  'members.countMany': '{n} members',
  'members.directory': 'All members',
  'members.description':
    'Explore the Cyprus Printmakers Association directory of printmakers based across Cyprus.',
  'members.featured': 'Featured members',
  'members.website': 'Website',

  'projects.heading': 'Projects',
  'projects.description':
    'Explore Printmaking Days and other Cyprus Printmakers Association projects, workshops and exhibitions.',
  'projects.indexLabel': 'Index',
  'projects.nameLabel': 'Name',
  'projects.yearLabel': 'Year',
  'projects.profile': 'Full project',
  'projects.allYears': 'All years',
  'projects.years': 'Filter by year',
  'projects.gallery': 'Gallery',
  'projects.participants': 'Participants',
  'projects.venue': 'Venue',
  'projects.dates': 'Dates',
  'projects.links': 'Links',

  'news.heading': 'News',
  'news.description':
    'Association announcements, workshop news and event updates from the Cyprus Printmakers Association.',
  'news.related': 'Related project',
  'news.empty': 'There is no news yet.',
  'lightbox.label': 'Image preview',
  'lightbox.close': 'Close',

  'membership.heading': 'Membership',
  'membership.description':
    'Become a Cyprus Printmakers Association member: individual, group and corporate membership supporting exhibitions and workshops.',
  'membership.support': 'Support us',
  'membership.annualFee': 'Annual membership',
  'membership.perYear': 'per year',
  'membership.bankDetails': 'Bank transfer details',
  'membership.bankAccountName': 'Account name',
  'membership.bankBank': 'Bank',
  'membership.bankIban': 'IBAN',
  'membership.bankSwift': 'SWIFT/BIC',
  'membership.bankCurrency': 'Currency',
  'membership.donationCta': 'Email us about a donation',
  'membership.back': 'Become a member',
  'membership.form': 'Apply for membership',
  'membership.formSoon': 'The application form will be available here soon.',

  'form.name': 'Name',
  'form.fullName': 'Full name',
  'form.mobile': 'Mobile number',
  'form.why': 'Why do you want to become a member?',
  'form.cvAction': 'Send us your CV',
  'form.requiredNote': 'Fields marked * are required',
  'form.email': 'Email',
  'form.phone': 'Phone',
  'form.tier': 'Membership tier',
  'form.tierUnsure': 'Not sure yet',
  'form.practice': 'Practice',
  'form.message': 'Message',
  'form.cv': 'CV',
  'form.cvNote': 'PDF, DOC or DOCX, up to 4 MB.',
  'form.consent': 'I agree to the privacy notice',
  'form.privacyHeading': 'Privacy notice',
  'form.submit': 'Submit',
  'form.sendMessage': 'Send message',
  'form.success': 'Thank you — your application has been sent.',
  'form.contactSuccess': 'Thank you — your message has been sent.',
  'form.error': 'Something went wrong. Please try again.',

  'form.errors.required': 'This field is required',
  'form.errors.invalid': 'Enter a valid value',
  'form.errors.name': 'Enter your name',
  'form.errors.email': 'Enter a valid email address',
  'form.errors.phone': 'Enter a valid phone number',
  'form.errors.tier': 'Choose a membership tier',
  'form.errors.message': 'Enter a message',
  'form.errors.why': 'Tell us why you want to join',
  'form.errors.cvRequired': 'Attach your CV',
  'form.errors.consent': 'Please accept the privacy notice',
  'form.errors.cvTooLarge': 'Your CV must not be larger than 4 MB. Please email it to us instead.',
  'form.errors.cvUnsupported': 'Your CV must be a PDF, DOC or DOCX file.',

  'notFound.heading': '404 — Page not found',
  'privacy.description':
    'How the Cyprus Printmakers Association handles personal data collected through its website, including membership enquiries.',
  'notFound.body': 'The page you are looking for does not exist or has moved.',
  'notFound.home': 'Back to the home page',
} as const

export type UIKey = keyof typeof en

const el: Record<UIKey, string> = {
  'nav.members': 'ΜΕΛΗ',
  'nav.projects': 'ΕΡΓΑ',
  'nav.news': 'ΝΕΑ',
  'nav.about': 'ΣΧΕΤΙΚΑ',
  'nav.contact': 'ΕΠΙΚΟΙΝΩΝΙΑ',
  'nav.menu': 'Μενού',

  current: 'ΤΩΡΑ',
  'home.newsLabel': 'ΝΕΑ',

  'home.skip': 'Παράλειψη',
  'home.description':
    'Ο Σύλλογος Χαρακτών Κύπρου στη Λευκωσία — μέλη, εργαστήρια, εκθέσεις και αρχείο έργων.',
  'about.description':
    'Ο Σύλλογος Χαρακτών Κύπρου και το Πρότυπο Εργαστήριο Χαρακτικής στη Λευκωσία: ιστορία, συνεργάτες και εκτελεστική επιτροπή.',
  'contact.description':
    'Βρείτε τον Σύλλογο Χαρακτών Κύπρου στην Παλλουριώτισσα, Λευκωσία — διεύθυνση, ώρες λειτουργίας, τηλέφωνο και email.',

  'language.en': 'EN',
  'language.el': 'ΕΛ',
  'language.label': 'Γλώσσα',
  'theme.toggle': 'Σκοτεινό θέμα',

  'a11y.skipToContent': 'Μετάβαση στο περιεχόμενο',
  'footer.privacy': 'Πολιτική απορρήτου',
  'footer.designCredit': 'Οπτικός σχεδιασμός από',
  'footer.codeCredit': 'Κώδικας & ιστοσελίδα από',

  'contact.visit': 'Επίσκεψη',
  'contact.hours': 'Ώρες',
  'contact.write': 'Επικοινωνία',


  'members.heading': 'Μέλη',
  'members.committee': 'Επιτροπή',
  'members.committeeLong': 'Εκτελεστική Επιτροπή',
  'members.search': 'Αναζήτηση μελών',
  'members.countOne': '{n} μέλος',
  'members.countMany': '{n} μέλη',
  'members.directory': 'Όλα τα μέλη',
  'members.description':
    'Περιηγηθείτε στον κατάλογο μελών του Συλλόγου Χαρακτών Κύπρου και βρείτε καλλιτέχνες της χαρακτικής σε ολόκληρη την Κύπρο.',
  'members.featured': 'Επιλεγμένα μέλη',
  'members.website': 'Ιστοσελίδα',

  'projects.heading': 'Έργα',
  'projects.description':
    'Δείτε τις Ημέρες Χαρακτικής και άλλα έργα, εργαστήρια και εκθέσεις του Συλλόγου Χαρακτών Κύπρου.',
  'projects.indexLabel': 'Αρ.',
  'projects.nameLabel': 'Έργο',
  'projects.yearLabel': 'Έτος',
  'projects.profile': 'Πλήρες έργο',
  'projects.allYears': 'Όλα τα έτη',
  'projects.years': 'Φίλτρο έτους',
  'projects.gallery': 'Συλλογή',
  'projects.participants': 'Συμμετέχοντες',
  'projects.venue': 'Χώρος',
  'projects.dates': 'Ημερομηνίες',
  'projects.links': 'Σύνδεσμοι',

  'news.heading': 'Νέα',
  'news.description':
    'Ανακοινώσεις και νέα για εργαστήρια και εκδηλώσεις από τον Σύλλογο Χαρακτών Κύπρου.',
  'news.related': 'Σχετικό έργο',
  'news.empty': 'Δεν υπάρχουν νέα ακόμη.',
  'lightbox.label': 'Προεπισκόπηση εικόνας',
  'lightbox.close': 'Κλείσιμο',

  'membership.heading': 'Συνδρομή',
  'membership.description':
    'Γίνετε μέλος του Συλλόγου Χαρακτών Κύπρου: ατομική, ομαδική και εταιρική συνδρομή που στηρίζει εκθέσεις και εργαστήρια.',
  'membership.support': 'Υποστηρίξτε μας',
  'membership.annualFee': 'Ετήσια συνδρομή',
  'membership.perYear': 'ετησίως',
  'membership.bankDetails': 'Στοιχεία τραπεζικής μεταφοράς',
  'membership.bankAccountName': 'Όνομα λογαριασμού',
  'membership.bankBank': 'Τράπεζα',
  'membership.bankIban': 'IBAN',
  'membership.bankSwift': 'SWIFT/BIC',
  'membership.bankCurrency': 'Νόμισμα',
  'membership.donationCta': 'Στείλτε μας email για δωρεά',
  'membership.back': 'Γίνετε μέλος',
  'membership.form': 'Αίτηση για μέλος',
  'membership.formSoon': 'Η φόρμα αίτησης θα είναι σύντομα διαθέσιμη εδώ.',

  'form.name': 'Όνομα',
  'form.fullName': 'Ονοματεπώνυμο',
  'form.mobile': 'Κινητό τηλέφωνο',
  'form.why': 'Γιατί θέλετε να γίνετε μέλος;',
  'form.cvAction': 'Στείλτε μας το βιογραφικό σας',
  'form.requiredNote': 'Τα πεδία με * είναι υποχρεωτικά',
  'form.email': 'Ηλεκτρονικό ταχυδρομείο',
  'form.phone': 'Τηλέφωνο',
  'form.tier': 'Κατηγορία μέλους',
  'form.tierUnsure': 'Δεν έχω αποφασίσει ακόμη',
  'form.practice': 'Τομέας πρακτικής',
  'form.message': 'Μήνυμα',
  'form.cv': 'Βιογραφικό σημείωμα',
  'form.cvNote': 'PDF, DOC ή DOCX, έως 4 MB.',
  'form.consent': 'Συμφωνώ με τη δήλωση απορρήτου',
  'form.privacyHeading': 'Δήλωση απορρήτου',
  'form.submit': 'Υποβολή',
  'form.sendMessage': 'Αποστολή μηνύματος',
  'form.success': 'Ευχαριστούμε — η αίτησή σας στάλθηκε.',
  'form.contactSuccess': 'Ευχαριστούμε — το μήνυμά σας στάλθηκε.',
  'form.error': 'Κάτι πήγε στραβά. Παρακαλώ δοκιμάστε ξανά.',

  'form.errors.required': 'Το πεδίο είναι υποχρεωτικό',
  'form.errors.invalid': 'Εισαγάγετε μια έγκυρη τιμή',
  'form.errors.name': 'Εισαγάγετε το όνομά σας',
  'form.errors.email': 'Εισαγάγετε μια έγκυρη διεύθυνση email',
  'form.errors.phone': 'Εισαγάγετε έναν έγκυρο αριθμό τηλεφώνου',
  'form.errors.tier': 'Επιλέξτε κατηγορία μέλους',
  'form.errors.message': 'Εισαγάγετε μήνυμα',
  'form.errors.why': 'Πείτε μας γιατί θέλετε να γίνετε μέλος',
  'form.errors.cvRequired': 'Επισυνάψτε το βιογραφικό σας',
  'form.errors.consent': 'Παρακαλώ αποδεχτείτε τη δήλωση απορρήτου',
  'form.errors.cvTooLarge': 'Το βιογραφικό σας δεν πρέπει να είναι μεγαλύτερο από 4 MB. Παρακαλώ στείλτε το με email.',
  'form.errors.cvUnsupported': 'Το βιογραφικό πρέπει να είναι αρχείο PDF, DOC ή DOCX.',

  'notFound.heading': '404 — Η σελίδα δεν βρέθηκε',
  'privacy.description':
    'Πώς ο Σύλλογος Χαρακτών Κύπρου διαχειρίζεται τα προσωπικά δεδομένα που συλλέγονται μέσω της ιστοσελίδας του.',
  'notFound.body': 'Η σελίδα που αναζητάτε δεν υπάρχει ή έχει μετακινηθεί.',
  'notFound.home': 'Επιστροφή στην αρχική σελίδα',
}

export function t(key: UIKey, lang: Locale): string {
  return lang === 'el' ? el[key] : en[key]
}
