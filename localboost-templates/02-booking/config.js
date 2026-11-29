// START HERE: edit the text inside quotes. Save and refresh index.html to preview.
// Make a copy of this folder for each client. No installation or build step.
window.CLIENT = {
  // 1. Salon details. Leave whatsappNumber blank for a demo.
  name: 'Sena Curl Room',
  locationLine: 'Natural hair studio · Accra',
  whatsappNumber: '', // Use the stylist’s international business number.
  bookingUrl: '',     // Optional: full https:// link to an existing calendar.
  logo: '',           // Optional: e.g. assets/logo.png. Blank uses the colour mark.

  // 2. Front-page wording and photo. Copy a replacement photo into assets/.
  headline: 'Time for your curls.',
  introduction: 'Pick your treatment and preferred day for a one-to-one natural hair appointment.',
  heroButton: 'Choose my treatment',
  photo: 'assets/studio.webp',
  photoAlt: 'Side profile of a woman with defined natural curls',
  photoCaption: 'Texture in focus · The curl studio',

  // 3. Treatment menu. Copy a whole entry to add a service, or remove one.
  // Order here = order on the page. Keep each service name distinct.
  menuHeading: 'The treatment menu',
  services: [
    { name: 'Wash & define', duration: '60 minutes', price: 'GH₵180',
      description: 'A cleanse, conditioning treatment and curl definition.' },
    { name: 'Twist session', duration: '90 minutes', price: 'GH₵240',
      description: 'A twist set with a finish suited to your texture.' },
    { name: 'Curl consultation', duration: '30 minutes', price: 'GH₵80',
      description: 'Talk through your routine and leave with a care plan.' }
  ],

  // 4. Booking preferences and common question. First time option is preselected.
  bookingHeading: 'Request an appointment',
  bookingIntro: 'Choose a treatment and tell us when you’d like to come.',
  timeOptions: ['Any time', 'Morning', 'Afternoon'],
  faqQuestion: 'Is my preferred time guaranteed?',
  faqAnswer: 'The stylist confirms the exact time after checking the diary.',
  footerNote: 'LocalBoost template · Fictional business preview',

  // 5. Brand colours. Use a dark button colour for readable white text.
  colours: { background: '#fff4f2', text: '#35212e', button: '#772c4f', panel: '#f2c4ca' }
};
