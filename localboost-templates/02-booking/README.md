# Salon booking website and staff inbox

Edit **config.js** to change salon branding, treatments, prices, hours and opening days. Each service has a numeric **minutes** value, in multiples of 15. Use 24-hour clock times and weekday numbers (Sunday = 0). The schedule uses Ghana time, with a single stylist. A customer can reserve a start only when the whole treatment fits before closing.

## Customer and staff use

Customers choose a treatment, day and available start time, then enter a name and contact number. A successful submission returns a reference and immediately reserves the full duration. Optional WhatsApp follow-up does not create a second reservation. Staff open **/admin**, sign in with their authorised account, and view upcoming bookings or filter by date. Previous WhatsApp messages and outside bookings are not imported.

## Hosting this client copy

The hosted version uses a Sites Worker, its own D1 database and verified Sites sign-in. For each client, create a **separate Site and database**. In its hosting manifest set the D1 binding to **DB** and omit static mode. Configure the server-side variable **BOOKINGS_ADMIN_EMAIL** with the stylist’s verified ChatGPT account email. Keep customer data and staff configuration out of this folder.

Copy these files to the Site source root, retain its own project identity, run **node server/build.mjs** and publish the resulting Worker with the **drizzle/** migrations. The only dependencies are Node for packaging and the platform bindings for hosting. Keep migrations in version control. When moving to another hosting provider, replace the Sites identity integration with that provider’s verified authentication before enabling the admin route. Never trust identity headers from a public client.

Open index.html directly for an offline visual preview. Live appointments need the hosted backend. For a customer launch, review the Site audience, public booking controls and the client’s schedule. The original demo is private to its owner.
