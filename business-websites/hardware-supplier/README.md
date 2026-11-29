# Yard Supply Co. | LocalBoost hardware supplier template

A standalone four-page website for a Ghanaian hardware shop. Visitors search the catalogue, choose quantities, review a materials list and draft an itemised WhatsApp quote request for delivery or collection. The example supplier, inventory, images and service areas are illustrative.

## Preview
Extract the complete folder and open index.html in a browser. For a local web preview, run `python -m http.server 8000` in this folder and visit `http://localhost:8000`. For hosting, upload the folder contents together to any static web host. No build step or private keys are needed.

## Adapt it for a customer

1. **Business settings** — edit config.js. Set the business name, location, delivery areas and collection details. Enter the supplier’s WhatsApp number in international digits. For a Ghanaian number, replace the domestic initial zero with 233. The blank number enables the copyable demo preview.
2. **Inventory** — edit categories and products in config.js. Give every product a permanent, unique ID and an existing category ID. Specify the exact pack size and quote unit. Add a WebP image in assets for each new category. Keep existing IDs when editing a product to preserve saved lists.
3. **Design and copy** — edit the theme variables at the top of style.css. Update the home hero and department photography, page titles and descriptions, header/footer fallback text, and delivery copy in the four HTML files. Replace the illustrative photographs and preview footer with the client’s approved content.
4. **Quote workflow** — the badge counts distinct materials. The website stores product IDs and quantities on the visitor’s device; local-file previews carry that list in navigation links. Contact details stay in the form until the visitor chooses to open WhatsApp. Prices, stock, delivery fees and order acceptance are confirmed by the supplier.
5. **Before handover** — on a phone, add two products, change a quantity, remove a line and switch between delivery and collection. Check that the generated request names the correct items and reaches the intended WhatsApp account. Use a different storageKey for each customer if several templates are hosted on the same domain.

## Pages

- index.html — shop introduction and department links.
- catalogue.html — searchable, filterable inventory and quantity entry.
- delivery.html — service areas, site access and pickup instructions.
- quote.html — editable material list and a reviewable WhatsApp draft.
